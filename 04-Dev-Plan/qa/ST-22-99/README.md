# ST-22-99 · Jump của Unit-K

**DRAFT · G1 mở.** [GLB nghiên cứu](../../../05-Assets/prototype-3d/review/kai-unit-k/jump-thigh-study/README.md) đạt tiêu chí lưu trong [kế hoạch](plan.md) đã commit ở dcae7c5. Giữ nguyên runtime và các bản cũ.

## Đối chiếu Blender 4.3.2 và Three r170

Mỗi lượt so cả 6.995 đỉnh sau biến dạng, tương ứng 6.832 ID nguồn, tại 90 thời điểm Jump cho mỗi GLB. 109 đối chứng ST92–97 gộp thành 55 thời điểm. 35 mẫu mới tách khỏi các đối chứng và dữ liệu ST98. Bảng dùng mm, tính RMS gộp trên toàn bộ đỉnh của nhóm.

| Mẫu | Số thời điểm | Đỉnh sai lệch lớn nhất ST91 → ST99 | RMS ST91 → ST99 |
|---|---:|---:|---:|
| Mới trong vùng sửa | 25 | 16,439960 → 0,209201 | 2,264411 → 0,023845 |
| Mới ngoài vùng | 10 | 0,220713 giữ nguyên | 0,019609 giữ nguyên |
| Cũ trong vùng | 42 | 16,728553 → 0,125198 | 2,525505 → 0,016873 |
| Cũ ngoài vùng | 13 | 0,050313 giữ nguyên | giữ nguyên |

Sai số cực đại giảm ở 66 thời điểm, giữ nguyên ở 24, không tăng ở mẫu nào. Hash tọa độ trùng ở cả 23 mẫu ngoài vùng. Gốc Muzzle giữa hai GLB trùng ở 90/90 mẫu, lệch Blender tối đa 1,065 µm khi làm tròn lên. Chưa kiểm hướng ngắm. Kết quả chỉ áp dụng cho các thời điểm đo.

[Ảnh tại cực đại cũ](captures/jump-11-27.png) và [cực đại mới](captures/jump-8-67.png) của 25 mẫu mới trong vùng đặt ST91 bên trái, ST99 bên phải. Camera trực giao giữ góc nhìn đồng nhất. Ảnh kiểm hiển thị, số đo lấy từ [dữ liệu đỉnh](results.json).

## Kiểm lại từ gốc repo

Hai lượt trong bộ nhớ và lượt đọc GLB đã lưu cho báo cáo trùng từng byte. Blender có cảnh báo RNA View3DShading. [Preflight](preflight.json) đủ 11 clip gồm 7 tên Kai yêu cầu. Rig 13 khớp và thuộc tính chẩn đoán vẫn cần đối chiếu hợp đồng runtime.

```sh
d=04-Dev-Plan/qa/ST-22-99
python "$d/draft.py" --verify
node "$d/measure.mjs" --saved | cmp - "$d/results.json"
(cd "$d" && sha256sum -c SHA256SUMS)
```

OWR tuần tự theo Game Studio Agent. Tự review, chưa có reviewer độc lập. Đối chiếu đồ thị Graphify xuất sẵn với asset-pipeline-lead.md và đường gọi getVertexPosition → applyBoneTransform trong SkinnedMesh.js. OhMyGame ae46534 dùng cho canvas. Catalog cục bộ cổng 43110 từ chối kết nối, chưa xác minh provider hoặc credit. Không gửi job.

Tiếp theo kiểm Land Arm.L ở khóa 38–39 bằng dữ liệu riêng. Chưa duyệt art, controller, hai phòng hoặc G1.
