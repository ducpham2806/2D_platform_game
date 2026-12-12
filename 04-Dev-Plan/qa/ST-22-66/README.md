# ST-22-66 · Run + Shoot tay phải trên một rig

**PASS kỹ thuật hữu hạn · DRAFT / REVIEW ONLY.** Nền `15def95`, nhánh `feat/ohmygame-studio-integration`, PR #18 DRAFT. Một character hierarchy/mixer và một fitted-effect mixer, hai tổng. [Helper/recipe](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-overlay-study/README.md).

Ba action tách từ các track nguồn: Run.body loại hai quaternion tay phải có weight1; Run.arm hai quaternion có weight1−beta; Shoot.arm có weightbeta. Hai base action cùng phase/clock. Beta dùng quintic envelope ST56 đã ghim rồi clamp[0,1] trong adapter mới, không sửa sourceclip, GLB, animationtronggame hoặc cadence. TriggerShoot rewinds riêng shot; TriggerBurst độc lập, không fireevent. Đây là cảnh Run in-place, không controller hoặc world contact mới.

Pause giữ character/action/shot clocks và weight; FX vẫn tiến/hết hạn. Retry giữ object/mixer/globalclocks, đưa Run về phase cấu hình và dọn shot/FX. Dispose terminal/idempotent stop/uncache/detach owned refs; không sharedgeometry/material dispose, GPU/GC claim. Source burst~0,20s khác runtime primitive cue0,09s.

**Giới hạn:** retrigger ở giữa clip đưa beta về0 nên có thể nhảy pose/nòng. Không nhận C0/C1/C2, target aim, contact, art, parity retiming/velocity/taper/multi-rig cũ hoặc G1. Chưa thay Kai/model/rig Tripo/runtime VFX.

## Chạy lại

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-overlay-study/verify-study.mjs /path/to/repo /external/core
node 04-Dev-Plan/qa/ST-22-66/render-single-rig-overlay.mjs /path/to/repo /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/single-rig-overlay-study /external/fresh-media
cd game
npm test && npm run lint && npm run format:check && npm run build && npm run docs-check && npm run assets-check
npm run studio:check -- /path/to/ohmygame
```

## Bằng chứng core và giới hạn chính

[Worker21checks](worker-audit.json) và [review độc lập](independent/review.md) kiểm GLB thật. Ba derived clips có đúng37/2/2track deep-clone; phase Run ban đầu0,12s, hai base clocks luôn cùng nhau. 6.216 đỉnh skin không chịu nhánh ArmR giữ nativeRun trong các bước mẫu;616đỉnh chịu tay phải được loại khỏi tuyên bố bảo toàn. Protected local/world transforms, Pelvis/FootL/FootR và skin có gap0 trong mẫu. Hai quaternion masked được đối chiếu riêng với Run/Shoot track samples và trọng số quintic.

Worker fixture retrigger ở characterclock0,42s, shotage0,25s có **Muzzle jump0,7047509862732555m** ngay khi weight1→0. Reviewer dùng fixture khác, jump≈0,618979009m; không gộp hai số thành một max hoặc nhận là phép đo movie. Đây là thiếu continuity đã biết, không lỗi body-preservation hoặc chính sách bắn đã chọn.

[Parent reproduction](parent-verification.json):21checks và numerical samples khớp Worker; toàn JSON không byte-exact vì source fingerprint gồm UUID được sinh theo lượt. Before/after mỗi lượt và fileSHA giữ nguyên. [Protected files](protected-files.json) bao gồm GLB, runtime, ST65 và weighthelper ST56 đã ghim; không sửa nguồn.

## Preview và browser

[Movie](media/single-rig-preview.mp4) H264960×576/30fps,79frames, PTS0..2,60s (encoded duration79/30s). [Render report](media/render-report.json) ghi79PC+2touch receipts với14bone/socket nodes mỗi actor sống, actual local/worldTRS, FX local/world/visibility và visible skinnedvertex/projection bounds. Renderer/helper/recipe/GLB/weighthelper/Three được ghim SHA trước capture.

| Wall time / frame | Lệnh hoặc mẫu | Quan sát |
| --- | --- | --- |
|0 /0|[Base Run](media/pc-base-run.png)|Hai action Run cùng phase, shotweight0|
|0,30 /9|TriggerShoot|Chỉ reset action tay Shoot, base tiếp tục|
|0,48|TriggerBurst|Cue tường minh, không auto fire|
|0,52..0,80|Pause rig|Characterclock0,52, shotage0,22/weight1 giữ; FX tiếp tục|
|0,566667 /17|[Paused burst](media/pc-paused-burst.png)|FXON local0,086667|
|0,733333 /22|[Paused expired](media/pc-paused-expired.png)|Cùng body/arm pose, FXOFF|
|0,90 /27|Early retrigger Shoot|Beta về0, baseclock không reset; không C0claim|
|1,08|TriggerBurst lần hai|Không suy đây là cadence/fireevent|
|1,10 /33|[Shot lần hai](media/pc-retrigger.png)|Shotage0,20; Run thân/chân tiếp tục|
|1,533333 /46|[Returned Run](media/pc-returned-run.png)|Overlay kết thúc, tay về movingRun|
|1,80 /54|[Retry](media/pc-retry.png)|Basephase0,12/shot0/cueOFF; globalclock1,52 giữ|
|2,40 /72|[Dispose](media/pc-disposed.png)|Actor/mount/mixers0; cảnh nền còn|

[Touch pause/burst](media/touch-paused-burst.png) · [touch retry](media/touch-retry.png). UI click/tap thật trên Shoot/Burst/Pause/Step/Retry/Dispose, **explicitStep1/30s**, không chơi controller runtime. Cả PC/Pixel7 landscape quan sát activeburst tiến/hết hạn trong khi character/action/shot giữ nguyên; retry reuse/reset và dispose idempotent. Không lỗi/cảnh báo browser. Parent đã mở pausedburst/expired/retrigger/touchretry; reviewer kiểm raw/encoded và toàn9ảnh riêng. Không nghiệm thu chuyển động liên tục, tạo hình hoặc máy thật.

[Game checks](game-checks.json):895tests/78files, lint/format/build/assets; docs/native project/preview/canvas đạt; [native log](studio-check.txt), ba board/96media. [Stamp](stamp.txt), [scope](review-scope.json), [SHA256SUMS](SHA256SUMS), [provider](provider-status.json).

Catalog local vẫn connection-refused/curl7; login/credits/job Tripo hiện tại chưa xác minh, không generation/balance/purchase. PublicMCP không thử kích hoạt lại sau ST64 app could not start. Theo [OhMyGame SKILL.md đã ghim](https://github.com/WhiteTowerAI/ohmygame/blob/ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b/integrations/skills/ohmygame-studio/SKILL.md), “Do not retry in a loop.” Cần mở app và bật Settings → MCP Server (Legacy) trước lần kiểm MCP sau; native project/preview/canvas là kiểm trực tiếp tách biệt.

Tiếp theo giữ outgoing pose tay khi retrigger trên một rig, đo jump/đánh đổi trước quyết định motion. Runtime/controller/aim/contact/art/performance/G1 và model/rig Tripo mới còn chờ.

**Lỗi range đã sửa:** tại shotage0,6s trước endpoint Float32-source0,60000002384s, helper ST56 có thể trả beta−1,110223e−15 do rounding của quintic. Adapter66 clamp kết quả vào[0,1], giữ oldhelper/age/endpoint/cue. Worker21/Reviewer23kiểm có fixture này; base vẫnRun và shot vẫnactive trướcsourceend. [Ghi nhận capture cũ](superseded-capture-note.json) phân biệt browser-scriptPASS với independent rangeNEEDS_WORK; bộ movie/9stills/raw cuối đã recapture toàn bộ và có guard[0,1] cho mọi receipt/action.

Final independent media audit:5nhómPASS,81rows/1.036bone/socketnodes/508.428visiblevertices; maxnode residual1,998e−15, mount8,882e−16, receipt0. Bảy encoded PC still có SSIM tối thiểu≈0,997793; toàn9ảnh cuối đã mở. [Review core/media](independent/review.md) phân biệt bảo toàn nativeRun/body và giới hạn retrigger/aim/contact/art. Phép đo các bước không là chứng minh C0/C1/C2 hoặc natural motion.
