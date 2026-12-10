# ST-22-70 · Integrated taper3 velocity carry trên một rig

**PASS trong phạm vi review hữu hạn · candidate vẫn DRAFT / REVIEW ONLY.** Nền `d61aacb970493168eec0ec3ed8025182ba052f89`. Đây là candidate riêng sau diagnostic69; không thay frozen67/68/69, GLB hoặc runtime/G1. Worker triển khai/helper/raw, Reviewer audit riêng, parent Orchestrator reproduce/render/plot/integration.

## Candidate và bằng chứng số

[Gói source + raw](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-carry-study/README.md) gồm11file ghim manifest/SHA: helper/config/CLI, README, bốn output numeric và verification. Một character rig/mixer +một fittedFX mixer;37/2/2tracks, chỉ ArmR/ForearmR quaternion nhận override. Bốn Float64 source interpolants là sampler chỉ đọc, không thêm rig/mixer hoặc history theo trigger.

Capture actual outgoing pose và local spatial-parent angular velocity; `qpred=Exp(omega*theta)*captured`, rồi quintic blend sang current moving native target qua0,12s. Stable expanded theta tương đương integrated taper3. h cố định tối đa1/15360s, adaptive theo tuổi nhánh; same-time/near-start và unrepresentable tiny step có fallback rõ. `inspect().velocity` sao chép mode/effectiveh/capturedomega/residual. Reset giữ roots/mixers/interpolants/globalclocks; dispose dọn owned refs/caches, không dispose sharedgeometry/material.

Rate theo **AUTHORED_UNPAUSED_TIME**: pause giữ character/carry và latent rate trong khi FX tiếp tục; explicit Shoot lúc pause capture authored continuation, không giả wall-time derivative đang bằng0. Đây là convention study, chưa chọn gameplay policy.

## Kết quả hữu hạn và đánh đổi

Cùng10unpaused profiles,19seams/76stencils mỗi variant,4h,912paired pose +912metric rows;131trajectory samples trên grid khai báo. Hai cut anchor riêng, không jump/h. NativeRun branch vectors và source key/wrap/fade flags giữ, không trừ hai norm để gọi isolated carry error.

| Cut, h=1/15360s | Pose67 Muzzle gap (m/s) | Velocity70 gap (m/s) |
| --- | ---: | ---: |
| early .20 | 5,659780803 | 0,000009799614 |
| late .72 | 2,886167487 | 0,000012424336 |
| rapid .34 | 6,941105953 | 0,000020437148 |
| recursive .46 | 5,002395276 | 0,000027993542 |
| default .42 | 0,000032161510 | 0,000035407884 |

Sampled own-pose cut jumps0m ở cả hai variant. Default **không cải thiện** ở finesth; cả h-series giảm về giá trị nhỏ, không phải nonzero-limit/C1 counterexample. Estimatorh trùng finest diagnostic h nên finite agreement ở bước này không đủ chứng minh C1. Source-key cusps của rapid.38/một số bridge ends vẫn cần nativeRun comparator.

Đánh đổi quỹ đạo so pose67: max sampled Muzzle deviation **108,695mm early /54,466mm late /145,577mm rapid /120,148mm recursive**. Đây là maximum trên131samples đã lưu, không continuous bound hay art acceptance. Protected marker positions khớp nativeRun trong mẫu≤9,993e−16m; candidate/control protected trajectory gap0. Chưa full-skin velocity/contact/target aim.

[Biểu đồ so gap và quỹ đạo](plots/velocity-versus-trajectory.png) · [SVG](plots/velocity-versus-trajectory.svg) · [manifest](plots/plot-manifest.json) · [script](plot-comparison.py). Parent đã mở hình: sáu h-series và ba trajectory series có raw row lineage/hashes; không thêm animation samples. Đồ thị giữ nguyên SVG exporter để bảo toàn hash review.

## New paired PC/cảm ứng capture

[Video so sánh](media/compare.mp4): **POSE67 trái / VELOCITY70_P3 phải**,1920×576/30fps/79frames, ghép từ hai capture riêng. [Candidate](media/candidate/single-rig-preview.mp4) / [control](media/control/single-rig-preview.mp4) mỗi lượt960×576/79frames. Không chứng minh bốn mixer đồng thời hoặc hiệu năng.

[Early pose67](media/control/pc-early-carry.png) · [early velocity70](media/candidate/pc-early-carry.png) · [pause+burst](media/candidate/pc-paused-carry.png) · [recursive cut](media/candidate/pc-cut.png) · [sau bridge](media/candidate/pc-post-bridge.png) · [touch cut](media/candidate/touch-cut.png).

Lịch mới: Shoot.30/.34/.38, Burst.40, pause.42→.70, Shoot.75, Burst.76, pause.78→.90, Burst1.08, reset1.80/dispose2.40. [Renderer](render-velocity-carry.mjs) ghi full receipts/velocity metadata,14bone/socket nodes/liveactor, FX local/world/visibility/bounds và before/aftercuts. PC/Pixel7landscape dùng click/tap/Step1/30,0console/page/HTTP errors. PNG cut là frame23/wall.766667, khoảng16,7ms sau actualcut.75; continuity tại seam dựa raw before/after, không suy từ PNG. Header pending trong ảnh là trạng thái **lúc capture**, không thay kết luận review hiện tại.

[Parent paired check](parent-media-audit.json):81rows/74live mỗi variant, clock/action/protected/native outsidebridge residual0; bốn own-pose cuts(.30/.34/.38/.75) jump0 cả hai. Paused frames13/17/19 giữ actualnodes/carry trong khi FX tiến/hết hạn. UI kiểm retry giữ globalclocks/reuse, dispose0mixers. Parent mở control/candidateearly, candidatepaused/touchcut và biểu đồ; các still khác cùng encoded/raw được bàn giao Reviewer.

## Kiểm tra và phạm vi

Worker22core +3guard/repro categories PASS; control metrics gzip khớp frozen69. [Parent reproduction](parent-reproduction.json): cả bốn output chạy lại nguyên CLI vendored khớp byte. [Protection](protected-files.json) ghim91source/evidence files và6runtime/data/scripts/package roots. [Review độc lập](reviewer/review.md):23core +6media groups PASS với helper sau sửa; numeric/source/skin/holdout và raw/encoded/stills/plot được kiểm. Đã sửa ghost sampler ở completedbridge: trướcfix nó dùng nativecontinuation thay historicalleft cho offsetâm; saufix dùng retainedlastbridge, hai fixture T/T+1e−8 có independent rate residual~1e−11rad/s. Không thêm mixer/history và không biến finite estimator thành C1 proof. Holdout h1/61440s có Muzzle gap xấp xỉ5,5666e−5m/s early,4,9918e−5 rapid.34,1,1008e−5 recursive.46; hai mẫu đầu lớn hơn finest retainedh. Đây là bằng chứng về bias/numerics của finite estimator, không phải monotonic→0 hoặc C1 proof. Báo cáo Reviewer giữ source pins và finding trước sửa như bằng chứng lịch sử đã superseded.

[Game checks](game-checks.json):895tests/78files, lint/format/build/assets và native OhMyGame project/preview/canvas đạt;3boards/104media. Docs-check đạt sau cập nhật nhật ký. Vite native-config/bundle warnings là cảnh báo cũ. [Native log](studio-check.txt); native validation tách publicMCP/provider.

[Provider](provider-status.json): catalog curl7/connection refused; Tripo login/credit/job mới NOT VERIFIED. Không activationMCP retry sau app-start error cũ, không generation/balance/purchase. Native validation không chứng minh publicMCP/provider success.

Chưa globalC0/C1/C2/natural motion/target aim/contact/art/productioncontroller/cadence/runtime/performance/human/G1 acceptance. Candidate chỉ có finite technical evidence; không promote runtime hoặc merge PR. Tiếp theo đối chiếu hướng nòng current/native và cue trong cảnh thử, cùng trade-off quỹ đạo trước quyết định profile.

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-carry-study/run-velocity-carry-study.mjs /path/to/repo /external/numeric
node 04-Dev-Plan/qa/ST-22-70/render-velocity-carry.mjs /path/to/repo /path/to/study /external/candidate
node 04-Dev-Plan/qa/ST-22-70/render-velocity-carry.mjs /path/to/repo /path/to/study /external/control --control
python3 04-Dev-Plan/qa/ST-22-70/plot-comparison.py /path/to/study /external/plot
```

[Story](../../stories/ST-22-70-unit-k-single-rig-velocity-carry.md) · [Stamp](stamp.txt) · [Scope](review-scope.json) · [Checksums](SHA256SUMS).
