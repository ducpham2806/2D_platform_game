# ST-22-56 · Shoot overlay giữ thân/chân theo base

**DRAFT / REVIEW ONLY.** [Gói helper](../../../05-Assets/prototype-3d/review/kai-unit-k/shoot-overlay-study/README.md) thử Shoot chen vào tay phải khi [base retimed Fall → Land](../ST-22-55/README.md) tiếp tục. Đây là partial-body layering, chưa giải quyết hủy toàn state hoặc retrigger liên tiếp. Không tạo/sửa GLB, runtime, physics hoặc policy G1.

## Phần mới

Base dùng nguyên clock API ST-22-55 được inject, source Fall vẫn chạy và Land retimed/clamp. Shoot bắt đầu ở trigger, dùng quintic beta: vào0,06 s, giữ, ra0,08 s trước packed duration0,600000023842 s. Hai cách được so với cùng clocks:

- **Full-body diagnostic:** scale cả39 track base bằng1−beta và blend Shoot39 track, thay cả stance/thân/chân.
- **Right-arm candidate:**37 track khác giữ weights base; chỉ `ArmR.quaternion` và `ForearmR.quaternion` blend sang hai rotation Shoot. Position/scale, thân, tay trái và chân tiếp tục base. Mask thiếu/thừa/trùng bị từ chối.

Derived clips chỉ clone track trong RAM, không sửa source animation arrays hoặc xuất model. Per-binding weights được kiểm theo từng nhóm; tổng weights của năm action masked không phải một scalar cần bằng1 cho toàn skeleton.

Fire/VFX dùng lại event art-preview ST-22-50: Shoot age0,18 s, flash [0,18;0,38), nằm hoàn toàn trong beta1. Helper so **global elapsed với trigger+fire/end**: ở trigger0,54, phép trừ0,72−0,54 có thể cho0,17999999999999994 và làm miss exact fire nếu so age đơn thuần. Source Shoot/clock/VFX/event files giữ nguyên hash; fix chỉ ở helper mới.

## Core review độc lập

[Core review](independent/review.md) đạt **108/108 kiểm implementation**, không lỗi verifier. [JSON](independent/review-report.json), [trace gzip](independent/review-report.csv.gz), [đối chiếu mọi dòng Worker](independent/worker-data-verification.json).

| Phép kiểm | Kết quả trong phạm vi mẫu |
| --- | --- |
| Grid phase0/0,4/0,6 × base fade0,12/0,36 × trigger0,06/0,24/0,54 | 18 setting × hai mode =36 profile |
| Masked 11 protected joints /6.216 protected skin vertices /600 foot vertices so base | Drift0 trên mẫu seek;18/18 masked qua floor bound hữu hạn |
| Full-body negative control | 15/18 vi phạm floor; worst khoảng−16,458405 mm |
| Full-body protected-skin deviation | Tới382,865 mm, không gọi là sửa runtime |
| Independent raw calibration | 288 pose, max matrix≈1,78e−15 /foot Y≈1,37e−15 m |
| Independent incremental | 9.564 mẫu; protected-skin gap≈1,60e−15 m |

Worker và Reviewer có coverage khác: Worker đo protected feet lệch tối đa272,689 mm ở full-body; Worker seek/incremental20.076 mẫu có max foot residual≈1,169 nm, matrix≈1,393e−9, trong allowance1 µm. Không gọi mọi incremental pose là bit-exact chỉ vì seek-to-base masked drift0.

Toàn bộ **21.840 dòng Worker** được đối chiếu bằng raw sampler/weighted PropertyMixer/FK/inverse-bind skinning, không import Worker helper: max bone error≈0,9615 nm /foot Y≈1,2564 nm. Các sai số endpoint/float này được ghi đúng, không thay bằng kết quả calibration e−15. Setup và overlay-end trở lại base có full-skin gap0 trong mẫu.

Các bound floor≥−0,1 mm/protected displacement allowance là phép kiểm asset hữu hạn; không chứng minh continuous collision, self-intersection, nhịp tự nhiên hoặc world contact. Aim world+Z có thể thay đổi theo torso base, không dùng lại ngưỡng aim Idle0 để ép kết luận.

## Preview và MuzzleBurst chuyển động

[Video](media/shoot-overlay-vfx.mp4): H.264 /1280×720 /60 fps, **476 frame /7,933333 s**; full-body trái/right-arm phải. Default base phase0,6/fade0,36/quintic, trigger0,24; fire global0,42, flash end0,62, Shoot end0,840000024 s. Bốn đoạn3/4/ngang ở1×/0,5× và15frame end hold; cùng model/clocks/camera, root/display offset0.

![Witness body/foot ngoài ý muốn](media/frames/sampled-floor-witness.png)
![MuzzleBurst trên hai body pose](media/frames/burst-peak.png)

Witness là sampled side-frame368 /elapsed0,275 s: foot phải full-body−6,012151 mm, masked+32,449849 mm. Nó không phải worst toàn grid−16,458405 mm hoặc phép đo độ sâu từ pixel.

Fitted VFX nguồn SHA `19fe005f…974f` được clone sau khi tạo character helper để reset default không chạm effect subtree. `Fit_MuzzleMount` ở local[0;0,002;0] dưới **Muzzle hiện tại**; giữ quaternion/scale wrapper +Z effect→+Y socket. Own MuzzleBurst clip chạy theo flash age, ngoài window thì reset/ẩn. Không thêm damage/projectile/audio hoặc nhịp bắn gameplay.

Report SHA `8b418ae1…9c10` ghi hai panel, Muzzle/anchor/axis, offset/lateral, effect scale/time và event cho mọi frame/still. [Archive manifest](media/archive-manifest.json) xác nhận compact chỉ đổi whitespace. [Media review](media-review/README.md) đã kiểm toàn bộ **980 panel pose**, 476 timestamp và sampled decode; có24 pose calibration character và6 pose VFX-scale với actual Three. Analytic clock/weight schedule được đối chiếu độc lập; khác biệt double≤2,33e−15 có thể đổi nhánh normalize quaternion không-unit và tạo sai số foot Y tới18,542 nm, dưới allowance1 µm. Sau đó dùng các per-binding double weights đã xác minh để reconstruct pose: foot Y≈1,624e−15 m /bone≈1,22e−15 m; không đánh đồng hai mức precision. Socket vector error≈9,44e−16 m, FX scale≈1,11e−16. [Math receipt](media-review/render-math-verification.json) và encoded/visual receipts lưu đầy đủ. Reviewer đã mở14-still/16-decoded-frame sheet, burst và witness đủ kích thước; quan sát giới hạn tại mẫu, chưa nghiệm thu mỹ thuật/contact liên tục. Orchestrator đã xem witness và burst peak; chưa nghiệm thu liên tục thời gian thực hoặc mỹ thuật/contact/G1.

## Tái lập và bàn giao

[Parent reproduction](parent-reproduction.json) cho audit/gzip/events byte-exact. Helper `ba42f438…d503`, recipe `2a0f6f8d…6112`, clock API `3adbaca3…1904` đóng băng. Package có verifier/guard, raw+gzip hashes và nguồn bảo toàn. Node24/Three r170 có sẵn, không cài thêm hoặc gọi provider.

```sh
node /path/to/shoot-overlay-study/run-overlay-study.mjs /path/to/repo /path/to/external-output
node /path/to/shoot-overlay-study/verify-study.mjs /path/to/repo /path/to/new-external-verification
node render-overlay.mjs /path/to/repo /path/to/shoot-overlay-study /path/to/external-media
```

[Game checks](game-checks.json):890test/77file, lint/format/build/docs-check/assets-check đạt; cảnh báo bundle/config-loader Vite đã tồn tại. OWR: Worker helper/diagnostics, Reviewer core/CSV, Reviewer media, Orchestrator reproduction/render/canvas/integration. [Native validator](studio-check.txt) và [public MCP](mcp-check.json) xác nhận project/preview/canvas hợp lệ, ba board /61 media. Lượt lịch mới được gộp vào task này để tránh chạy chồng.

Catalog được refresh trước bàn giao, vẫn0 model3D trong OhMyGame; không generation/balance/mua gói. Tiếp theo duyệt pose/aim và repeated/retrigger/full-state cancel trong context, trước runtime/G1. Model Tripo mới đúng concept vẫn chờ provider.
