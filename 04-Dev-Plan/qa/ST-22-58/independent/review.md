# ST-22-58 · Review độc lập pose carry khi Shoot retrigger

**PASS kỹ thuật trong phạm vi bản nháp:** 126 kiểm, 24 profile và 16 actual-adapter fixture. Không nghiệm thu mỹ thuật, cảm giác chơi, nhịp bắn, kiến trúc runtime hoặc G1.

## Phương pháp và nguồn

`carry-math.mjs` tự lập lịch restart, chọn active shot và xây snapshot quaternion đệ quy từ raw GLB. Nó không import planner/carry Worker làm oracle. Raw sampler, PropertyMixer/FK và inverse-bind skinning được giữ từ QA ST-22-57/56; actual adapter Worker là đối tượng được đối chiếu.

Source Land-Plant SHA `c036…f971`, coordinator ST-22-57 `77a726…24ef`, overlay `ba42…d503`, clock `3adb…1904`, event/VFX và năm runtime GLB giữ hash. Helper mới chốt `3d47d490bf9af0d9692873b10a3e9fd64e16895cfc941ffc5c593dae845bbd50`; recipe `3b7261a17112c9591b3581b3c18c39f20b32d23ceb142bf24a177b5725fe0c2c`.

Grid gồm tám hard-restart control và 16 pose-carry candidate: phase0/0,6 × base fade0,12/0,36 × request pair[0,24;0,44]/[0,54;0,72], candidate bridge0,06/0,12 giây. Core có **8.764 pose**, lưới240Hz và các mốc ±10ns; thêm 16 fixture actual adapter, 564 bước advance và24 thử seek/cursor. Coverage này khác trace Worker có pre-roll dense và lân cận ±1µs.

## Kết quả

- Candidate giữ nguyên pose tại cùng timestamp replacement: full-skin và Muzzle cut gap đo được0 trong grid. Hard-restart giữ nguyên diagnostic: skin590,110mm, Muzzle559,159mm worst.
- Rapid requests A@0,24/B@0,28/C@0,32 kiểm capture pose B đang còn carry vào C; hai cut đo gap0. Equal-time group bỏ actor có interval0 và chọn outgoing thật; fire tie, non-overlap, prior-end tie, exact duplicate và empty cũng được kiểm. Các capture local quaternion raw-vs-actual lệch tối đa2,22e−16.
- 11 protected joint,600 đỉnh chân actual-vs-base và6.216 protected skin vertices tại cut có drift0 trong mẫu. Skeleton/bone của các clone độc lập; source scene defaults/clip arrays không đổi.
- Native pose trở lại đúng tại carry-end/aim/fire window được chọn: matrix gap0. Không carry ở shot đầu/gap/end tie. Bridge kết thúc trước aim0,13/fire0,18; event ledger, suppression và thời điểm fire không đổi, không thêm request latency.
- Native overlay beta và post-mixer carry alpha được kiểm riêng. Carry chỉ thay ArmR/ForearmR local quaternion, không được diễn giải native beta thành tổng contribution của pose sau correction.
- Seek không đổi advance cursor hoặc dispatch game effects; các partition advance trả mỗi fire đủ điều kiện đúng một lần.

`verify-worker-data.mjs` đối chiếu đủ **9.532 dòng Worker và48 ledger rows**, không import Worker helper/audit: active ID, source carry, alpha/weight, native beta, clocks, fire/flash, tám thành phần quaternion tay, Muzzle và footY. Mọi profile có exact start/cut/carry-end/aim/fire/end. Reported protected-gap columns được đối chiếu với kiểm actual adapter riêng, không coi self-report CSV là bằng chứng duy nhất.

## Precision và giới hạn

Core raw independent max joint/socket position error≈81,205nm, matrix-element error≈1,185e−7, footY≈1,846e−15m. Budget raw là1µm cho khoảng cách và1e−6 cho matrix/quaternion component; actual protected-base dùng1e−12 và đo0. Không nhầm hai phép so này. Source quaternion float không hoàn toàn unit và endpoint/quintic double có thể đổi nhánh slerp/normalization, như diagnostic đã lưu ở QA ST-22-57; lượt này không có precision probe mới để thay raw residual bằng số nhỏ hơn.

Toàn Worker CSV có max quaternion component error5,551e−16, Muzzle vector error≈0,496nm (component≈0,441nm), footY≈1,624e−15m, clock≈2,22e−16s và weight≈3,331e−15. Lưới CSV và core khác nhau, nên giữ riêng các số đo.

Đây là **same-time C0 cut diagnostic hữu hạn**, không chứng minh continuity hoặc extrema ở mọi thời điểm. Frozen outgoing local pose có thể làm vận tốc góc đổi đột ngột; quintic envelope không tự chứng minh C1/world smoothness. Chưa kiểm self-intersection, continuous support/contact, aim mỹ thuật, game VFX, điện thoại/Electron hoặc hiệu năng cấp phát nhiều rig. Media review do bộ phận riêng thực hiện; gói core này không tự nghiệm thu video.

## Chạy lại

Yêu cầu Node24 và Three r170 đã cài trong repo; OUTPUT ở ngoài repo. Gói Worker phải giữ helper/recipe cùng nhau.

```sh
node review-carry.mjs REPO WORKER_PACKAGE OUTPUT/review-report.json
node verify-worker-data.mjs REPO WORKER_PACKAGE OUTPUT/worker-data-verification.json
sha256sum --check SHA256SUMS
```

`review-report.csv.gz` giữ raw/gzip SHA trong JSON. Không claim hai lần tái lập core riêng trong gói này; parent có reproduction/guard của Worker và media receipt riêng. Reviewer không sửa repo, model, runtime, physics, provider hoặc trạng thái G1.
