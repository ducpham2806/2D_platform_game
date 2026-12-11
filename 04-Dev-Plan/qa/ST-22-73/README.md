# ST-22-73 · Fresh independent review frozen71/72

**PASS trong phạm vi diagnostic đã kiểm; không có lỗi chặn.**20 nhóm đạt:18 kiểm/quan sát riêng của fresh Reviewer +2 nhóm bổ sung dùng CLI gốc;0NEEDS WORK,2phạm vi NOT VERIFIED. Model/motion/preview và PR #18 vẫn DRAFT / REVIEW ONLY; G1 mở. Nền đã kiểm `6e9060fc9be5d43554b0ebcc72e4d54eaa2ae31d`.

## Bàn giao OWR

[Review độc lập](reviewer/review.md) · [Report máy](reviewer/report.json) · [43input pins](reviewer/input-pins.json) · [Reviewer checksums](reviewer/SHA256SUMS).

[Handoff](handoff.json): Orchestrator root giao fresh `aim_frozen_reviewer73` theo Game Studio Agents `studio_qa`/nama-studio-router, context mới và scratch write set riêng; repo read-only. Implementation71/72 do parent trước đó, review mới do agent khác viết/check source/raw/media. Bốn runner và25files bàn giao được copy nguyên bytes, không sửa code/evidence của reviewer. Không dùng parent self-audit làm independent oracle.

Reviewer mới chạy được trong lượt này; không query balance hoặc mua/refill credit. Lỗi credit71 và các caption “NOT VERIFIED / agent credit” trong frozen media là lịch sử lúc capture. Bằng chứng cũ giữ nguyên; **trạng thái review kỹ thuật hiện tại xem hồ sơ73 này**. Tripo/provider là điểm chặn khác với khả năng chạy reviewer.

## Kết quả đã kiểm

| Phần | Bằng chứng / kết quả |
| --- | --- |
| Raw71/ledger/media |6groups riêng;7.688rows/7.586live/22variant-profile groups, toàn bộ summary/witness/subsets tính lại |
| Native71 từ GLB binary |Sampler STEP/LINEAR/CUBICSPLINE và FK riêng; matrix residual≤8,66662e−8, quaternion component≤2,46677e−8 |
| Metric71 từ matrices retained |Angle/socket/tip/direction/endpoints residual≤8,89e−16 |
| Ledger71 |322cues=188reachable annotations/132superseded/2near-equal ties;0exact-double ties; tất cả dispatched=false |
| Observer |9probe groups GLB/helper thật: affine/+Y/purity/deepcopy/FK/cache/externalnonuniform/stale-errors/pause/reset/dispose/sourceimmutability |
| Raw72 |162rows/148live; nativeGLB FK≤8,89e−16, actualFK≤3,34e−16; frozen70 actor/bone/FX/action/clock parity exact |
| Drawn guides72 |Float32buffers exact bằng round(raw); endpoint≤1,064e−7m; marker/style/visibility/NDC/UIbounds và44px touch targets kiểm trên raw |
| Fresh Chromium |2groups: live candidate tại8frames11/13/19/23/34/54/71/72,0errors; click pause/step/FXexpiry/retry/dispose đạt |
| Visual record riêng |Reviewer mở2plot71,keyframesPC/touch/decodedcompare và3capturelive riêng; guide/model/text nhìn thấy trong mẫu |
| CLI bổ sung |2groups dùng mã gốc:3outputs byte-identical +root/repo/child/ancestor/symlink/hardlink guards; không tính thành oracle độc lập |

NativeGLB71 witness `pose67/mid/sample85`,wall `.30000000000000004`,shot-age `5.551115123125783e−17`,weight `7.919302844717607e−45`: đường chuẩn hóa trọng số cực nhỏ khác giữa sampler độc lập và r170. Giữ residual/tolerance và witness ở [raw report](reviewer/raw/raw-report.json), không gọi đây rawGLB exactness hoặc đổi số same-cache residual0 trong lịch sử thành bằng chứng độc lập exact0.

Hai near-equal ties là `.17+.13=.30000000000000004` so với nextShoot`.3`. Thời gian gần nhau không gộp; equal-time Shoot`.55` vẫn giữ hai command before/after riêng. `exact_scheduled_cues` khớp stored double, không là khẳng định current shot age đúng cue hoặc gameplay ordering đã chốt.

`sourceClock` là snapshot global characterMixerTime và shot/carry ages, không absolute wall/source clock. Pause giữ character/ages/guide, FXclock vẫn chạy; reset giữ globalclocks nhưng restart localRun phase/counters. Source AGE annotation không phát Burst; actual manualFX có thể sáng ngoài nguồn flashAGE và trong carry.

Dispose72 ẩn group6debugprimitives và trả aim/guideDTO null, vẫn giữ CPU Float32buffers/mesh/material/toạ độ cũ; liveprobe xác nhận không vẽ model/guide saudispose. Không GPUdisposal/GC/performance claim. Native incoming reference có thể nhảy lúc retrigger; không hứa guide native C1.

## Media và tái lập

11PNG/3H264MP4;79frames/30fps,960×576 source và1920×576compare.8still-to-encoded comparisons MAE≤1,582/255;4hstackhalves≤0,186/255. [Fresh Chromium cut](reviewer/render/live-candidate-23.png) · [dispose](reviewer/render/live-candidate-72.png) · [Decoded comparison](reviewer/raw/decoded-compare-23.png) · [Visual record](reviewer/visual-review.json). Parent cũng mở fresh cut/dispose sau vendoring; caption cũ được giữ nguyên theo source, không ghi đè nghiệm thu hiện tại.

Guide2m là diagnostic overlay depthTest=false, không raycast/range/target/miss/hit. Manual30fps maxima55,442579°/66,291145° khác dense240Hz **manual**59,215693°/66,619257°; rapid17,621945°/30,194023° là profile khác. Không trộn profile hoặc dùng góc làm quality threshold.

[Parent reproduction](parent-reproduction.json): chạy nguyên bốn runner **sau vendoring**,fresh external outputs; cả bốn report khớp byte, đồng thời groups/stats/witnesses/render samples/UI/counts/input hashes khớp. Đây là Orchestrator reproduce, không reviewer độc lập thứ hai. Byte equality ghi trên nền đã kiểm trước commit tích hợp; sau đó observedHead có thể thay metadata, runners vẫn pin43files thay vì ép HEAD. [Parent logs](parent-logs/).

```sh
python3 04-Dev-Plan/qa/ST-22-73/reviewer/review_raw.py REPO FRESH_EXTERNAL/raw
node 04-Dev-Plan/qa/ST-22-73/reviewer/probe_observer.mjs REPO FRESH_EXTERNAL/observer
node 04-Dev-Plan/qa/ST-22-73/reviewer/probe_render.mjs REPO FRESH_EXTERNAL/render
node 04-Dev-Plan/qa/ST-22-73/reviewer/reproduce_cli.mjs REPO FRESH_EXTERNAL/cli
```

Giữ `input-pins.json` cạnh4scripts. Python numpy/Pillow,Node/Three170,Vite/Playwright/Chromium/ffmpeg dùng bản đã cài, không install/provider. Chromium dùng frozen client với instrumentation đọc riêng; rawGLB/math oracle là implementation riêng, không gọi71/72parent checks hoặc native66 để làm oracle.

## Tích hợp và giới hạn

[Protection](protected-files.json):227frozen files và6runtime/data/scripts/package roots nguyên, gồm cả71/72. [Game checks](game-checks.json)/[logs](checks/):895tests/78files,lint/format/build/assets đạt. Docs/native OhMyGame project/preview/canvas kiểm sau nhật ký;3boards/109assets và158motionnodes, chỉ append QAfile node, không thêm media/layout/jobs. [Stamp](stamp.txt) · [Scope](review-scope.json) · [Checksums](SHA256SUMS).

[Provider](provider-status.json): catalogcurl7/connection refused, Tripo login/credit/jobs NOT VERIFIED; không activationretry/generation/balance/refill/purchase. Native validation không chứng minh provider/publicMCP success.

Hai phạm vi chưa nghiệm thu: whole-game/controller/performance/máy thật/human/art/G1; và C1/C2/target/range/miss/hit/contact hoặc chọn profile/game policy. Không promote runtime hoặc merge PR. Tiếp theo đánh giá motion/aim trade-off để chọn study độc lập tiếp theo, tiếp tục giữ cổng art/G1/provider riêng. [Story](../../stories/ST-22-73-unit-k-aim-review.md).
