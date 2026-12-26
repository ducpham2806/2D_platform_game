# ST-22-62 · Review độc lập hướng Muzzle

**PASS kỹ thuật hữu hạn; DRAFT / REVIEW ONLY.** Kiểm wrapper/trace/diagnostic math trên motion ST61 giữ nguyên, không nghiệm thu mỹ thuật, natural motion, gameplay aim, contact, C1/C2 hoặc G1. Không sửa repo/provider/runtime, tạo model, dùng credit hoặc commit.

## Oracle và phạm vi

`aim-math.mjs` tự lấy cột tuyến tính Muzzle local+Y của world matrix, normalize vector, tính `atan2(|cross|,dot)`, socket distance và hai ray tips cách socket2m. Parallel/antiparallel/orthogonal, nonunit matrix direction, translation invariance, unit length, input immutability và invalid guide length có fixture riêng. Worker helper chỉ được import làm đối tượng kiểm.

Raw pose oracle dùng sáu module đã đóng băng của QA ST61: `candidate-math`, `overlay-math`, `blend-math`, `retime-math`, `velocity-math`, `gltf-audit-lib`. Oracle tự lập restart plan, recursively capture pose/omega, native incoming pose và FK từ raw GLB; không import Worker wrapper/planner/metric làm ground truth. `profile-reference.mjs` lập grid/fixture và dense/event schedule riêng. Các file source/recipe/helper/events/VFX/năm runtimeGLB được kiểm17hash trước/sau; sáu oracle modules cũng giữ hash. Original source defaults/tracks không đổi.

Reference luôn là **native incoming tại cùng thời điểm**, không phải oldC0, pose được duyệt hay target gameplay. `oldC0` trong tên variant là frozen pose-only carry ST58 qua61. Guide2m chỉ là chiều dài hình học chẩn đoán, không là weapon range, đạn, damage hoặc target miss/hit. Taper power3 ghi cho hai controls là configured input bị mode đó bỏ qua; không có nghĩa pose-only dùng prediction hoặc constant dùng taper3.

## Toàn trace và wrapper

57checks đạt;52profiles gồm32grid và20fixtures rapid/equal/gap/end/fire-tie. Đã kiểm **19.276rows bằng cả actual wrapper và raw oracle**,4.819rows/variant,112ledger. Required dense240Hz và event−epsilon/exact/+epsilon, plant/end và witness coverage đều khớp; thời điểm double gần nhau vẫn được giữ riêng.

- Raw/actual positions, normalized directions, tip vectors,16masked raw quaternion components, metrics/units, selected/native actor IDs và hidden native root đều khớp trong precision ghi dưới.
- Global Fall/Land/Shoot clocks, native beta, bridge alpha/active, bucket, exact event flags, eligible fire IDs, effective flash và ledger được đối chiếu riêng. Seek không tiến cursor, advance giữ frozen event semantics.
- 1.536bridge rows và17.740nonbridge rows. Ngoài own bridge, cả socket/angle/tip separation bằng0 đúng từng số trong actual trace.
- 1.492aim-to-fire rows,3.320effective-flash rows,80exact scheduled-fire rows và100active native-aim boundary rows có socket/angle/tip separation0. Đây là equality với native pose nguồn trong tập mẫu, không phải chứng minh native aim đúng target hoặc giữ aim khi input bị hủy ngoài lịch đã đo.
- Từng profile/từng variant/từng scope maxima và declared witness được kiểm. Recorded-vector recomputation residual≤1,333e−15; declared-witness/raw aggregate residual≤5,274e−13.

## Kết quả cần giữ rõ

| Variant | Max angle so native incoming | Max socket separation | Max2m tip separation | Witness |
| --- | ---: | ---: | ---: | --- |
| Pose-only oldC0 |1,045922708883rad|0,559158834056m|2,548688721249m|grid-04/B0,72s|
| Constant prediction |1,045922708883rad|0,559158834056m|2,548688721249m|grid-05/B0,72s|
| Taper1 |1,045922708883rad|0,559158834056m|2,548688721249m|grid-06/B0,72s|
| Taper3 |1,045922708883rad|0,559158834056m|2,548688721249m|grid-07/B0,72s|

Đây là cùng initial carry cut ở phase0/fade0,12/A0,54/B0,72, trước aim/fire. Góc khoảng59,927°. Cả bốn mode cùng giữ outgoing raw pose tại cut còn native incoming đã đổi pose. Khoảng cách này **không là own-cut C0 jump**, không là lỗi bắn trượt và không chứng minh taper cải thiện global aim maximum. ST61 giảm rapid deviation **so pose-only**, là baseline khác; không trộn hai kết quả.

Actual nonbridge/aim/flash/fire scopes đều0 cho bốn variants. Những số0 không tự nghiệm thu remaining preaim arc, acceleration, natural transition, camera readability, self-intersection hay collision/contact. Visual/ray/encoded review của parent là bằng chứng riêng.

## Precision

| So sánh độc lập | Max residual |
| --- | ---: |
| Trace vs actual wrapper vectors |0|
| Raw position/tip component |9,603e−13m|
| Raw normalized direction component |3,907e−13|
| Raw quaternion component |2,056e−13|
| Raw socket metric |9,776e−14m|
| Raw angle metric |3,346e−13rad|
| Raw tip-distance metric |7,468e−13m|
| Recorded-vector metric recomputation |1,333e−15|
| Clock residual |1,111e−16s|
| Unit-direction norm error |2,221e−16|

Nguồn quaternion raw không bị normalize để che precision. Chỉ vector hướng và diagnostic copies của oracle cũ được normalize theo hợp đồng. Report không đo skin/contact/derivative lại; các proof ST61 thuộc phạm vi và nguồn đóng băng riêng.

## Chạy lại

Node24 và Three r170 đã cài trong repo. OUT là file JSON trong scratch ngoài repo; checker cũng ghi proof CSVgzip cùng stem. PACKAGE có helper/recipe frozen; DATA có audit/trace/ledger frozen. Không cần install/provider.

```sh
node verify-aim-reference.mjs REPO PACKAGE DATA OUT/review-report.json
sha256sum --check SHA256SUMS
```

Gói chỉ gồm các file trong `DELIVERABLES.txt`; không có cache/log/scratch. Helper đã kiểm `0b4863d27f9d180470a1da1cc3b5a6454b98501e6ae6a04e1ec92969948f6805`, recipe `bc874c5794115dfeee250170c3a86351668eef0fde587f991c6cad57a256431a`. Không yêu cầu optional probe hoặc rerun suite game; parent làm required integration checks.
