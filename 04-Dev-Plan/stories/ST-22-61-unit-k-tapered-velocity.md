# ST-22-61 · Giảm cung dự đoán Shoot bằng integrated taper

- **Epic / ưu tiên:** EP-22 / Asset P0; tiếp ST-22-60.
- **Trạng thái:** technical PASS hữu hạn; DRAFT / REVIEW ONLY, chưa art/runtime/G1.
- **Mục tiêu:** giảm rapid trajectory deviation, giữ finite cut velocity, body/base/native aim/fire.
- **Cách làm:** reuse frozen60/58/57/56/55 và math59; tích phân rate `(1-u)^p`, p1/p3, bridge cố định0,12s; recursive raw pose/omega của chính candidate.
- **GDD/ADR:** ADR-003; G1 mở. Không thêm gameplay/QB hoặc đổi source clip/GLB.

## Nghiệm thu kỹ thuật

- [x] Worker115checks/52profiles/92seams; Reviewer327corechecks và toàn7.728pose+7.728metric+112ledger đối chiếu raw riêng.
- [x] C0 cut full-skin/Muzzle, protected matrices/selected skin/feet, native aim/fire giữ gap0 trong mẫu; controls đồng nhất frozen60.
- [x] Raw dense17.836samples xác nhận max deviation vs oldC0 giảm345,121→170,308mm (~50,65%); còn192,716mm so constant. Không nhầm với own C0 gap.
- [x] Finite Muzzle velocity gap taper3 default2,719e−5m/s, rapid≤1,713e−5m/s tại h1/15360; không universalC1/C2.
- [x] Hai preview mới1.054frames+41stills, raw/socket/selectedVFX/encoded/sampled visual review riêng; parent byte-exact reproduction/12guards.
- [x] Game/studio checks; source tracks/defaultTRS/frozen helpers/năm runtime GLB giữ hash. Canvas và nhật ký đồng bộ.
- [ ] Duyệt remaining arc/natural motion trong context; aim/contact/full-state cancellation, runtime/performance và G1.

[QA và giới hạn](../qa/ST-22-61/README.md). OWR: Worker adapter/CLI; Reviewer core/raw/allrows/integrity; Reviewer media; Orchestrator reproduction/render/integration. Prediction-rate là metadata nhánh dự đoán, không phải actual postblend angular velocity. Taper thay acceleration; chưa chọn window/cadence/policy. Tripo mới còn chờ provider.

[Tiếp ST-22-62](ST-22-62-unit-k-aim-reference.md): guide/current-native audit giữ motion nguyên; preaim commoncut còn59,927°, nativeaim/fire/flash gap0 trong mẫu.
