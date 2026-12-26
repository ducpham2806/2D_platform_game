# ST-22-57 · Review độc lập retrigger Shoot

**PASS kỹ thuật hữu hạn, bản thử review.** Hai policy được giữ song song để xem pose/nhịp; chưa chọn policy cho game. Reviewer chỉ tạo gói scratch, không sửa repo, GLB, controller, provider hoặc G1.

## Nguồn và cách kiểm

- Model Land-Plant `c036…f971`; helper Shoot ST-22-56 `ba42…d503`; clock ST-22-55 `3adb…1904` giữ nguyên. Helper retrigger `77a726…24ef`, recipe `0a3e21…779a` được kiểm SHA trước chạy.
- `retrigger-math.mjs` tự suy ra lịch queue/restart và ledger, không import planner Worker. Các module raw GLB/curve/FK/skin được chép nguyên từ QA ST-22-56, không import helper Worker làm oracle pose.
- Reviewer có gọi adapter Worker như đối tượng cần kiểm, rồi so scene/receipt với oracle riêng. SkeletonUtils clone phải có skeleton/bone độc lập; scene nguồn và animation arrays gốc được so digest trước/sau.
- `review-retriggers.mjs`: 88 kiểm; 16 profile = phase 0/0,6 × fade 0,12/0,36 × cặp request (0,24;0,44)/(0,54;0,72) × restart/queue. Lưới 240Hz kèm đúng mốc và ±10ns: 6.648 pose. Thêm fixture planner/event và actual adapter cho fire tie, trùng timestamp, duplicate, empty, non-overlap.
- `verify-worker-data.mjs`: kiểm đủ 7.064 dòng metrics và 32 dòng ledger Worker bằng raw GLB/policy riêng. Đủ 16 profile, mọi mốc request/start/fire/flash-end/effective-end/nominal-end. Không dùng báo cáo Worker để quyết định pose đúng.

## Kết quả

11 joint ngoài ArmR/ForearmR và 600 vertex chân giữ đúng moving base trong mọi mẫu, matrix/foot gap actual-vs-base bằng 0. Tại 16 lần chuyển request, 6.216 vertex không nhận influence từ hai joint mask cũng có gap bằng 0. Source clip arrays/default pose và source/helper/events/VFX/năm runtime GLB giữ hash trước/sau.

Queue chuyển clip tại beta 0 → beta 0: skin gap cùng thời điểm bằng 0 trong các trường hợp thử. Với request A=0,24 và B=0,44, B bắt đầu tại 0,8400000238418579; tăng độ trễ 0,4000000238418579s và fire B tại 1,0200000238418578. Giữ nguyên cả clip/flash có đổi lại độ trễ này; đây chưa là nhịp bắn được duyệt.

Restart A=0,24/B=0,44 cắt flash A từ [0,42;0,62) thành [0,42;0,44), rồi fire B tại 0,62. Ở cặp 0,54/0,72, thay request đúng mốc fire A nên A bị suppression trước fire, được ghi rõ trong ledger. So old-shot giả định tiếp tục với pose chọn mới tại cùng thời điểm cut: skin jump lớn nhất 0,5901102802841622m, Muzzle 0,5591588340556585m, arm angle lớn nhất 0,8314583341659763rad trong tập. Body/chân vẫn giữ base. Đây là diagnostic của restart, chưa là verdict lỗi gameplay.

Các sự kiện dùng (a,b]; chia interval tùy ý vẫn trả mỗi fire đủ điều kiện đúng một lần. 16 thử nghiệm seek không dịch cursor `advance`; 432 bước advance chia không đều được đối chiếu event riêng và pose seek. Sample không có dispatch, projectile/damage/audio hay callback game. Nó chỉ lấy pose và receipt để review.

Foot Y thấp nhất trong lưới là −2,182515056874994e−7m, trong ngưỡng study −0,1mm. Đây không là chứng minh world contact liên tục.

## Precision

Raw schedule độc lập và adapter khớp clock tối đa 2,22e−16s. Toàn trace Worker có max weight error 2,554e−15, Muzzle position error 4,411e−10m, foot Y error 1,624e−15m.

Lưới core có max raw joint-position error 2,976e−8m, matrix-element error 1,185e−7, quaternion-component error 2,964e−8; dưới allowance 1µm cho khoảng cách và 1e−6 cho matrix/component. Body/base bảo vệ được kiểm actual-vs-actual với ngưỡng 1e−12, không dùng allowance rộng này.

`precision-probe.json` giải thích witness tại queue, phase0/fade0,12, t=0,8400000138418579: quintic khai triển cho beta0, Horner của frozen helper cho beta4,441e−16. Quaternion nguồn float có độ dài lệch tới4,283e−8 nên thay đổi double rất nhỏ có thể chọn nhánh chuẩn hóa slerp khác. Sau khi tự kiểm actual per-binding weights cách analytic ≤4,441e−16, tái dựng PropertyMixer/FK bằng đúng double weights cho local error2,22e−16, matrixerror5,55e−16. Không gọi đây là world C1 hay mỹ thuật đạt.

## Chạy lại

Yêu cầu Node24 và Three r170 sẵn trong game/node_modules. OUTPUT phải ngoài repo.

```sh
node review-retriggers.mjs REPO WORKER_PACKAGE OUTPUT/review-report.json
node verify-worker-data.mjs REPO WORKER_PACKAGE OUTPUT/worker-data-verification.json
node precision-probe.mjs REPO WORKER_PACKAGE OUTPUT/review-report.json OUTPUT/precision-probe.json
```

`review-report.csv.gz` là trace của Reviewer; SHA raw/gzip và số dòng ở `review-report.json`. `worker-data-verification.json` giữ hash trace/ledger Worker. Manifest `SHA256SUMS` chỉ chứa deliverable, không chứa log scratch. Parent cần review media riêng trước bàn giao preview.

Giới hạn: adapter dùng nhiều rig và sample absolute global clock để so policy; đây không là kiến trúc/performance/runtime dispatcher. Bản thử chỉ retrigger finite right-arm overlay, chưa giải quyết full-state cancel, weapon cadence, collision/contact, aim/mỹ thuật, playtest hay G1. Không có model Tripo mới và không phát sinh generation/credit/purchase.
