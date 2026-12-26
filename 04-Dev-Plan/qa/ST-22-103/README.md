# ST-22-103 · Pose_Check toàn thân

[GLB nháp](../../../05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/README.md) đạt [tiêu chí lưu](plan.md) chốt ở 13d398f. So với ST101, chỉ 18 tiếp tuyến VEC4 của Pose_Check Thigh.L thay đổi. Khôi phục 18 vùng byte trong bộ nhớ cho tệp trùng bản gốc.

## So với Blender 4.3.2

Three r170 so 6.995 đỉnh sau biến dạng trên 6.832 ID nguồn ở 250 thời điểm. Có 10 đối chứng ST92 và 240 mẫu mới phủ 180 khoảng, tách khỏi ST102. Các giá trị dưới đây là sai số đỉnh lớn nhất tính bằng mm.

| Mẫu | Số lượng | ST101 | ST103 |
|---|---:|---:|---:|
| Mới, khoảng 64–65 tới 68–69 | 25 | 0,995902 | 0,000531 |
| Mới, khoảng 166–167 tới 171–172 | 30 | 1,414249 | 0,000572 |
| Toàn tập | 250 | 1,414249 | 0,003884 |

Cực đại và RMS giảm ở cả 65 mẫu trong vùng. RMS gộp trên 55 mẫu mới trong vùng giảm từ 0,161064 xuống 0,000146 mm. Hash vị trí trùng ở 185 mẫu ngoài vùng. Cực đại toàn tập sau sửa nằm ngoài vùng tại 61% khoảng 93–94. Gốc Muzzle trùng giữa hai bản ở 250/250 mẫu, lệch Blender tối đa 3,625 µm khi làm tròn lên. Chưa kiểm hướng.

Ảnh trực giao tại cực đại cũ của từng vùng đặt ST101 bên trái, ST103 bên phải. [Khóa 68 + 23%](captures/pose-64.png) · [Khóa 166 + 61%](captures/pose-166.png). Hai ảnh hiển thị đủ nhân vật. Số đo lấy từ [báo cáo](results.json).

## Tái lập từ gốc repo

Hai lượt trong bộ nhớ và lượt đọc tệp lưu cho báo cáo trùng byte. Blender có cảnh báo RNA View3DShading, kiểm SHA và trạng thái nguồn đạt. Thư mục đích chụp ảnh phải chưa tồn tại.

```sh
d=04-Dev-Plan/qa/ST-22-103
python "$d/draft.py" --verify
python "$d/check.py"
node "$d/measure.mjs" --saved | cmp - "$d/results.json"
python "$d/capture.py" "$(mktemp -d)/frames"
(cd "$d" && sha256sum -c SHA256SUMS)
```

[Preflight](preflight.json) đạt kiểm tên clip Kai. Rig 13 khớp còn thuộc tính chẩn đoán. Chưa duyệt runtime, hai phòng, art hay G1.

OWR tuần tự, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md của Game Studio Agent và đường gọi getVertexPosition → applyBoneTransform trong SkinnedMesh.js. OhMyGame ae46534 kiểm canvas. Catalog cổng 43110 từ chối kết nối, chưa xác minh provider hay credit. Không gửi job.

Tiếp theo đo hồi quy cả 11 clip trên GLB ST103, gồm các điểm chuyển giữa hoạt ảnh trước khi cân nhắc tích hợp.
