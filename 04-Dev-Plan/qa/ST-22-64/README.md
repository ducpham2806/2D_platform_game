# ST-22-64 · Runtime Kai: pause, retry và chuyển phòng

**Chẩn đoán runtime hiện có; chưa tích hợp Unit-K review adapter hoặc model Tripo mới.** Nền `a67243e`, nhánh `feat/ohmygame-studio-integration`, PR #18 DRAFT. Three.js r170; OhMyGame beta.5.12 tại `ae465347`.

## Thay đổi đã kiểm

`KaiActor.snapshot` tạo plain-value copies cho clip hiện tại, mixer time, root position/yaw/visibility, action time/weight/flags và flash time/opacity/shot count. `view.kaiSnapshot` nối vào `cv3d().kaiPose` chỉ với `debug=1`; roomlinks giữ opt-in này. Getter không tick mixer, sample pose, cập nhật matrix hay trả object Three; không chạy mỗi frame khi không đọc. `__OHMYGAME_PLAYTEST__` giữ nguyên hợp đồng simulation-only.

| Thao tác runtime hiện tại | Quan sát | Khác ST63 review lifecycle |
| --- | --- | --- |
| Pause | Không gọi mixer.update; action clock/fade giữ nguyên. Flash hết hạn theo dt; root/yaw vẫn có thể cập nhật. | Không cancel episode hoặc hardcut về livebase. |
| Retry | Giữ actor/mixer; dừng action cũ, reset Idle/fade và shot counter/cue. Mixer globaltime tiếp tục. | Không dựng epoch mới/generation hay đưa mixer time về0. |
| Link đổi phòng | Anchor tạo document mới, actor mới với shot counter0/flashOFF. | Không chứng minh dispose/uncache của document cũ. |
| Pagehide/ẩn tab | Nguồn hiện có gọi pause/audio suspend. | Chưa browser-test history/BFcache hoặc cleanup/GPU/GC. Không thêm dispose vào pagehide. |

`action.paused=false`/`running=true` vẫn có thể đúng trong phase paused: runtime ngừng tick mixer thay vì đặt paused flag từng action. Ngay sau `resetShotFlash()`, cue đã ẩn nhưng material.opacity còn giá trị cũ cho tới render tiếp. Không dùng hai chi tiết này để suy ra lỗi hoặc đổi gameplay.

## Bằng chứng

- 5 test mới parse **GLB runtime thật**: copied nested values, read purity, pause/flash và retry giữ clock; toàn bộ895tests/78files đạt.
- [Review độc lập](independent/review.md),16 kiểm Node/Three; 1.000 lượt đọc và raw pose/root/mixer/action đối chiếu. [Repro script](independent/review-runtime.mjs), [report](independent/review-report.json).
- [Browser report](browser/report.json): tám ca PC960×576 và Pixel7landscape, hai phòng × model/gray. Input move/jump/shoot/dash, pause/resume/retry và diagnostic copy isolation; PCstation đi/về hai roomlinks ở cả model/gray. URL thường không có cv3d/bridge; opt-in bridge không đổi. Không lỗi JS/console/network trong các ca.
- [Protected files](protected-files.json):33file GLB/data/logic/input/bridge giữ byte/hash so với nền; không thay asset contract, physics hoặc cadence.
- [Game checks](game-checks.json), [OhMyGame native](studio-check.txt), [public MCP BLOCKED](mcp-check.json), [provider](provider-status.json), [stamp](stamp.txt), [checksums](SHA256SUMS).

Ảnh trong `browser/` là màn tạm dừng sau retry, chứng minh bố cục chạy được và actor/khối xám trong hai phòng; không phải bằng chứng flash đang sáng, model đúng concept hoặc animation liên tục. Orchestrator đã mở bốn ảnh model thật của bản cuối: Kai, sàn trạm và nhà kính/boss Verdant hiển thị cùng overlay tạm dừng; HUD sau retry ở00:00, checkpoint0/2 hoặc Kai100/100–Thorna250/250. Reviewer mở thêm cả bốn ảnh gray. Đây là sampled visual check, không continuous playback/art acceptance. Cả tám browser pause-before snapshot đều có cue đã hết hạn; chỉ các test GLB thật và proof Node/Three độc lập trực tiếp kiểm pause giữa flash đang sáng.

## Chạy lại

```sh
cd game
npm test && npm run lint && npm run format:check && npm run build
npm run docs-check && npm run assets-check
node scripts/smoke-check.mjs all --out /external/scratch
npm run studio:check -- /path/to/ohmygame
cd ..
node 04-Dev-Plan/qa/ST-22-64/independent/review-runtime.mjs /path/to/repo /external/review
```

Parent chạy lại16kiểm từ bản script trong QA ra scratch: PASS, hash nguồn/report/harness khớp review độc lập.

Smoke đã bổ sung chờ frame Idle sau ready khi đổi phòng: boot có thể công bố ready trước lần render đầu; getter trả null trước lần chọn clip là hợp lệ. Đây là sửa race trong bài kiểm, không thay render/game loop. Bản chạy cuối dùng điều kiện chờ mới; bản chạy đầu8/8 giữ ở scratch, không bàn giao trùng ảnh.

**Giới hạn/chặn:** public MCP khởi tạo được danh sách tools nhưng open_project/get_project/canvas_check đều trả isError: "OhMyGame could not be started". Native project/preview/canvas validation đạt; không đồng nhất hai kết quả. Theo [OhMyGame SKILL.md đã ghim](https://github.com/WhiteTowerAI/ohmygame/blob/ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b/integrations/skills/ohmygame-studio/SKILL.md), “Do not retry in a loop.” Cần mở app và bật Settings → MCP Server (Legacy) trước lần kiểm MCP sau. Catalog local `127.0.0.1:43110` không kết nối được (curl7); login/provider/credit/task mới chưa xác minh. Không gửi generation, hỏi balance hoặc mua gói. Model đúng concept, art/contact/motion acceptance, adapter một rig, lịch sử trình duyệt/BFcache, fullroute/performance/máy thật và G1 chưa được nghiệm thu ở Story này. Tiếp theo chuẩn bị adapter một rig trong cảnh thử riêng trước khi quyết định runtime.
