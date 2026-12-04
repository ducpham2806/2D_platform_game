# ST-22-52 · Land Unit-K: hồi tư thế nháp

- **Trạng thái:** DRAFT / REVIEW ONLY; đủ tên clip chưa là nghiệm thu mỹ thuật/contact/gameplay/G1.
- **Phạm vi:** thêm Land thật trên bản sao Fall, từ Fall0 về pose Idle0; giữ mười clip nguồn và Kai runtime.
- [x] Append đúng clip thứ mười một, không đổi tên AirLand/DashToFall; 39 TRS / 13 joints, 3.626 tam giác giữ nguyên.
- [x] Author đường đi bàn chân và nhún pelvis 25 mm; root asset cố định, không gravity/world descent/contact controller.
- [x] Controls đóng băng/builder solverless dựng lại byte-exact, có provenance authoring và tám case build/reject.
- [x] Raw source BIN/accessors/mesh/bind/hierarchy và mười animation JSON/data bất biến.
- [x] Review độc lập: 996 kiểm core, 622 frame/11 still khớp source math, encoded media/timestamp và mẫu ảnh đã kiểm.
- [ ] Duyệt nhịp, silhouette, slide chân, contact và blend trong bối cảnh dùng trước runtime.

[Bằng chứng và giới hạn](../qa/ST-22-52/README.md). End Arm.L đổi dấu quaternion tương đương Idle0 để tránh spin; không sửa source Idle. Foot XZ recenter khoảng 94,671 / 212,881 mm, không gọi là planted feet.

Tiếp nối: [ST-22-53](ST-22-53-unit-k-land-plant.md) thay Land trên bản sao khác để thêm pha giữ target; source Land recovery này giữ nguyên.
