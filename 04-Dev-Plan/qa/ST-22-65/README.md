# ST-22-65 · Một rig Kai với clip gốc và fitted MuzzleBurst

**PASS kỹ thuật hữu hạn · DRAFT / REVIEW ONLY.** Nền `b029e51`, nhánh `feat/ohmygame-studio-integration`, PR #18 DRAFT. Three.js r170. [Helper/recipe](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-study/README.md) dùng một bản sao hierarchy nhân vật từ Land-Plant, một mixer nhân vật và một mixer VFX: **hai mixer tổng cộng**, không phải một mixer tổng.

## Điều đã làm và giới hạn

Bảy action native phát clip toàn thân từ GLB nguồn; chọn clip, trigger burst, advance/pause, retry và dispose đều là lệnh review tường minh. Không có fire event, shot counter, tự trở về Idle hoặc luật cadence. MuzzleBurst giữ fitted mount transform nguồn, trục +Z hiệu ứng khớp +Y Muzzle và offset xấp xỉ2mm. Thời lượng nguồn **0,20000000298023224s**, khác cue nguyên thủy **0,09s** đang có trong game.

Pause ngừng tick mixer/action/fade nhân vật, effect clock vẫn chạy kể cả lúc ẩn. Retry giữ hai object mixer/globalclock, dừng fade/action cũ, reset Idle0/weight1 và cue/counter. Dispose dừng+uncache hai mixer root, detach mount/character và làm root group rỗng; geometry/material dùng chung không dispose. Action/binding caches về0; native controlInterpolant pool có thể còn allocation nhưng không có control đang dùng. Không claim mọi allocation, GPU hoặc GC đã được giải phóng.

Đây là native full-body control riêng, **không tái hiện** retiming/partial-body overlay/pose-velocity carry/taper của ST55–63. Không nhận đã giảm motion jump hoặc đạt contact, aim, natural movement, art/G1. Không thay GLB, dữ liệu, controller, bridge hoặc hiệu ứng đang chạy trong game; [protected files](protected-files.json).

## Kiểm bằng nguồn thật

- [Worker22checks](worker-audit.json): source/clone identity, clip/fade/loop/clamp, active FX pause, retrigger/retry, copy-read purity,20reuse cycles, invalid/terminal commands và partial-construction cleanup.
- [Review độc lập](independent/review.md):21checks, native Three character+fittedFX oracle, retained actual mixer/cache/root refs và nguồn TRS/tracks/geometry/material. Native control pool sau dispose total2/inUse0, không là mọi allocation đã free.
- [Parent reproduction](parent-verification.json):22checks đạt; kết quả và numerical samples khớp Worker. Whole audit không byte-exact vì signature gồm UUID được GLTFLoader sinh theo lượt; before/after trong từng lượt giữ nguyên và file SHA khớp.
- [Game checks](game-checks.json):895tests/78files, lint/format/build/assets đạt; docs-check/native project/preview/canvas đạt, canvas ba board/94media; [native log](studio-check.txt). Không thêm dependency hoặc dùng credit/provider.

**Lỗi đã sửa:** khi dependency clone trả source/parented object không được nhận ownership, failure cleanup từng có thể detach nguồn. Worker chuyển kiểm clone vào biến local trước khi nhận ownership; Reviewer kiểm cả source parented và mount parented, thêm fault sau khi binding đã tạo. Valid-source playback không đổi.

## Video và ảnh thật

[Movie](media/single-rig-preview.mp4) H264960×576/30fps,79frames, PTS0..2,60s (encoded duration79/30s). [Render report](media/render-report.json) có79PC +2touch receipts, raw node TRS/world matrices, FX local/world/visibility và visible skinned-vertex/projection bounds. Không dùng clock thời gian thật để chốt feel hoặc performance.

| Wall time / frame | Lệnh / mẫu | Quan sát |
| --- | --- | --- |
|0 /0|Idle ban đầu|Một hierarchy nhân vật +1character/+1FX mixer|
|0,20 /6|Run|Native full-body fade0,085s là input review|
|0,60 /18|Shoot|Chọn clip tường minh|
|0,78|Trigger burst|Lịch review, không hookup fire gameplay|
|0,82..1,10|Pause rig|Character globalclock0,82 giữ; FX tiếp tục|
|0,866667 /26|[Pause + burst](media/pc-paused-burst.png)|FXON local0,086667; pose đứng|
|1,033333 /31|[Pause + expired](media/pc-paused-expired.png)|FXOFF; character clock vẫn0,82|
|1,40/1,45|Burst/retrigger khi Run|Cùng rig/mixers; không là repeated-Shoot policy|
|1,50 /45|[Retrigger](media/pc-retrigger.png)|Source burst local0,05; Run toàn thân|
|1,80 /54|[Retry](media/pc-retry.png)|Idle local0; character globalclock1,52 giữ; cueOFF|
|2,40 /72|[Dispose](media/pc-disposed.png)|Actor/mount/mixers0; nền cảnh còn|

[Touch pause/burst](media/touch-paused-burst.png) · [touch retry](media/touch-retry.png). UI dùng click/tap thật trên Run/Shoot/Burst/Pause/Step/Retry/Dispose, **step tường minh1/30s**, không phải chơi controller runtime. Hai mode đều kiểm burst còn sáng khi pause, giữ character clock/actions và FX hết hạn; retry giữ mixer, dispose idempotent. Không lỗi/cảnh báo browser trong capture. Parent đã mở pause-burst/expired, retrigger và touch-retry; reviewer mở toàn8stills và kiểm encoded/raw riêng. Mẫu đang đánh giá layout/anchor/lifecycle, không duyệt tạo hình hoặc chuyển động liên tục.

## Chạy lại

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-study/verify-study.mjs /path/to/repo /external/core
node 04-Dev-Plan/qa/ST-22-65/render-single-rig.mjs /path/to/repo /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/single-rig-study /external/fresh-media
node 04-Dev-Plan/qa/ST-22-65/independent/review-single-rig.mjs /path/to/repo /external/review
cd game
npm test && npm run lint && npm run format:check && npm run build && npm run docs-check && npm run assets-check
npm run studio:check -- /path/to/ohmygame
```

[Stamp](stamp.txt), [scope](review-scope.json), [SHA256SUMS](SHA256SUMS), [provider](provider-status.json). OhMyGame beta.5.12`ae465347`: native project/preview/canvas kiểm trực tiếp; public MCP không thử kích hoạt lại sau ST64 báo app could not start. Catalog local vẫn connection-refused/curl7; login/credits/jobs Tripo hiện tại chưa xác minh. Theo [SKILL.md đã ghim](https://github.com/WhiteTowerAI/ohmygame/blob/ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b/integrations/skills/ohmygame-studio/SKILL.md), “Do not retry in a loop.” MCP cần mở app và bật Settings → MCP Server (Legacy). Không generation, balance query hoặc purchase.

Tiếp theo thử mask Shoot trên một rig và đối chiếu base/body/feet trước lựa chọn controller. Model/rig Tripo mới đúng concept, motion/contact/art acceptance, toàn game-state/projectile/audio policy, runtime integration/performance/máy thật và G1 còn chờ.
