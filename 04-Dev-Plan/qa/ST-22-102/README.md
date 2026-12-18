# ST-22-102 · Pose_Check Thigh.L

**Thử trong bộ nhớ trên bản sao kênh quay của GLB Land ST101.** Chín cặp tiếp tuyến tại khóa 65–68 và 167–171 giảm sai số góc so với Blender ở cả 55 mẫu chịu ảnh hưởng. 845 mẫu còn lại giữ nguyên. Chưa lưu GLB hoặc thay runtime.

| Khoảng khóa (từ 0) | Số mẫu | Lệch lớn nhất trước | Sau |
|---|---:|---:|---:|
| 68–69 | 5 | 0,068746° | 0,000007° |
| 171–172 | 5 | 0,065887° | 0,000013° |
| Toàn kênh | 900 | 0,094320° | 0,000027° |

Cực đại trước sửa ở 67% khoảng 166–167. Sau thử, cực đại nằm ở 67% khoảng 143–144 ngoài vùng sửa. Hai đoạn [ST92](../ST-22-92/README.md) cảnh báo đều có tiếp tuyến ngược hướng ở khóa đầu và đúng hướng ở khóa sau. Khóa 68 không đổi dấu, khóa 171 có đổi dấu. Vì vậy dùng hướng theo [ST100](../ST-22-100/README.md) để chọn khóa.

## Kiểm chứng

[Tiêu chí](plan.md) chốt tại dcecb8d. Kênh ST101 khớp SignGuard ST91 cả thời gian và giá trị. Three r170 giữ nguyên tư thế tại 181 khóa. Bộ kiểm Python đọc GLB trực tiếp, tính lại chín cặp tiếp tuyến bằng đa thức Lagrange và kiểm độ nhảy vận tốc ở 179 khóa trong. Chênh lệch góc giữa Hermite Python và Three dưới 0,000005°. Hai lượt Blender 4.3.2 cho [báo cáo](results.json) trùng byte. Có cảnh báo RNA View3DShading, kiểm trạng thái và SHA nguồn đạt.

Chạy từ gốc repo với Node 24, Blender 4.3.2 và các gói trong game.

```sh
d=04-Dev-Plan/qa/ST-22-102
node "$d/measure.mjs" | cmp - "$d/results.json"
python "$d/check.py"
(cd "$d" && sha256sum -c SHA256SUMS)
```

Game Studio Agent OWR tuần tự, tự review. Đối chiếu bản xuất Graphify với asset-pipeline-lead.md và GLTFCubicSplineQuaternionInterpolant trong GLTFLoader.js. Kiểm canvas bằng OhMyGame ae46534. Catalog cục bộ 43110 từ chối kết nối. Chưa xác minh provider hay credit, không gửi job.

Tiếp theo kiểm toàn thân và gốc Muzzle trên ST101 với trialValues đã lưu, lấy mẫu mới bao gồm khoảng 64–65 và 166–167. Chưa duyệt hình ảnh, hợp đồng runtime hoặc G1.
