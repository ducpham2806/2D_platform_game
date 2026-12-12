# ST-22-68 · Review độc lập frozen single-rig pose carry

**PASS trong phạm vi review hữu hạn · Unit-K model/motion vẫn DRAFT / REVIEW ONLY.** Nền được audit: `afa36f27017df4fc88b0b66c0b7162180ab53641` ([ST67](../ST-22-67/README.md)); PR #18 vẫn draft. Fresh independent Reviewer audit source/raw/media; parent Orchestrator kiểm reproduction, game và integration. Không có implementation/candidate mới trong lượt này.

## Core độc lập

[18 nhóm kiểm / 136 pose](reviewer/core-report.json) dùng raw glTF samplers và quaternion/FK/skin double độc lập, không dùng expected output của helper hoặc core-audit67 làm oracle. Đối chiếu một character rig/mixer và một fittedFX mixer; mask đúng `ArmR.quaternion` / `ForearmR.quaternion`, ba derived actions 37/2/2 tracks.

- Fixture character clock0,42s / shot age0,25s: frozen66 Muzzle jump **0,7047509862732555m**, carry67 **0m** ngay before/after trigger. Đây là phép đo pose hữu hạn, không chứng minh vận tốc hoặc toàn miền C0.
- Moving native target, 24 recursive interruptions, 50 lần dt0/cache restoration, pause khi bridge đang chạy và FX tiếp tục/hết hạn, reset giữ refs/clocks, read purity/copied arrays, invalid atomicity, constructor faults, terminal disposal và source immutability đều đạt.
- Max local component residual **9,729e−8**, world matrix component residual **5,139e−7**, native quaternion component residual **3,027e−8** so oracle độc lập. Max skin position residual **1,680e−7m** trong mẫu, gồm6.216 protected vertices/feet;616 arm-weighted vertices tách khỏi claim bảo toàn body. Tổng6.832 vertices trên sáu skinned primitives.
- Audit tạm từng giả định sai một skinned primitive và fade linear. Reviewer sửa oracle thành sáu primitive và quintic theo source/contract, rồi chạy lại đủ18nhóm; không thay helper hoặc tăng tolerance để che lỗi.

## Retained media

[6 nhóm media độc lập](reviewer/media-report.json):162 raw rows (81/variant,79 PC+2 touch),148 live rows ×14 bone/socket nodes. Raw source FK/schedule/clocks/actions/bridge, FX mount/visibility/bounds và UI receipts khớp; protected pair và native outside-bridge residual0 trong rows. Movie fixture tại wall0,90s: control **0,5303383643549041m**, candidate **0m**. Đây là fixture khác với core0,704751m.

Reviewer trực tiếp mở đủ9PNG, đối chiếu3H.264MP4 (hai nguồn960×576, comparison1920×576), mỗi video79frames/30fps. Bảy PC stills khớp encoded frames27/29/36/54/72 với RMSE1,84–2,19 trên thang255;10half-frame samples của hstack khớp hai nguồn với RMSE0,61–0,89. Touch cut/retry được xem riêng, không gán chúng vào PC movie. Đây là sampled visual/encoded audit, không full playback hoặc art acceptance.

Max raw local residual8,636e−8, world matrix residual4,402e−7, FX world matrix residual8,045e−8; selected visible world bounds residual4,699e−8m. Hai movie là hai lượt capture riêng, không chứng minh bốn mixer chạy đồng thời. Nhãn pending trong media67 là snapshot lịch sử.

Không render hoặc tạo lại media67. [Reviewer kết luận và phạm vi xem hình](reviewer/review.md); [script core](reviewer/review-core.mjs), [script media](reviewer/review-media.mjs). [Snapshot QA67](../ST-22-67/review-status.json) vẫn ghi blocker credit tại thời điểm bàn giao; ST68 là review bổ sung hiện tại, không sửa lịch sử đó.

## Integration và bảo toàn

[Parent reproduction](parent-reproduction.json) chạy nguyên hai script đã bàn giao, output ngoài repo:18core/6media groups đạt, cả hai report JSON khớp đầy đủ với Reviewer. [Game checks](game-checks.json):895tests/78files, lint/format/build/assets đạt; docs-check và native OhMyGame project/preview/canvas đạt. Vite config-native/bundle warnings là cảnh báo cũ. [Native log](studio-check.txt); native check không xác minh publicMCP/Tripo.

[Protection](protected-files.json) ghim41file source/study/raw/media67/66 và sourceGLB/oldweight, cùng Git object IDs runtime/public/scripts/package/data/canvasassets. Không thay game/model/GLB/recipe67 hoặc cue game0,09s; source FX vẫn~0,20s. Canvas chỉ thêm đường dẫn QA mới, giữ3board/98media, layout và generation state.

## Giới hạn và bước sau

Chỉ sampled pose/cut/source/cache/lifecycle/raw/encoded consistency. Chưa xác minh velocity/C1/C2, natural motion/toàn miền C0, retiming/taper parity, target aim/contact/art, production controller/cadence/fire/damage/audio, BFcache/GPU/GC/performance/máy thật/human/G1. G1 mở, không promote model/runtime hoặc merge PR.

[Provider](provider-status.json): catalog local vẫn connection-refused/curl7; Tripo login/credit/jobs mới **NOT VERIFIED**, không generation/balance/purchase. PublicMCP không activation retry sau app-start error cũ; native validation tách biệt với provider. Để dùng MCP, cần mở OhMyGame và bật Settings → MCP Server (Legacy) theo skill đã ghim; không coi catalog lỗi là bằng chứng hết credit Tripo.

Tiếp theo: đo vận tốc/quỹ đạo tại retrigger trên frozen67 bằng trace riêng trước chọn motion candidate. Không suy kết quả velocity study nhiều rig ST59–61 sang adapter một rig này.

## Chạy lại

```sh
node 04-Dev-Plan/qa/ST-22-68/reviewer/review-core.mjs /path/to/repo /external/core-report.json
node 04-Dev-Plan/qa/ST-22-68/reviewer/review-media.mjs /path/to/repo /path/to/repo/04-Dev-Plan/qa/ST-22-67/media /external/media-report.json
cd game
npm test && npm run lint && npm run format:check && npm run build && npm run docs-check && npm run assets-check
npm run studio:check -- /path/to/ohmygame
```

[Story](../../stories/ST-22-68-unit-k-pose-carry-review.md) · [Stamp](stamp.txt) · [Scope](review-scope.json) · [Checksums](SHA256SUMS).
