# ST-22-101 · Land toàn thân của Unit-K

[GLB nháp](../../../05-Assets/prototype-3d/review/kai-unit-k/land-arm-study/README.md) đạt [tiêu chí lưu](plan.md) chốt tại 808d5a9. Chỉ 16 tiếp tuyến VEC4 của Land Arm.L thay đổi so với ST99. Kiểm bằng cách khôi phục 16 vùng byte này rồi so toàn bộ tệp. Không thay runtime.

## So với Blender 4.3.2

Three r170 nạp riêng từng GLB, dùng thời gian Blender thực và 6.995 đỉnh sau biến dạng theo 6.832 ID nguồn. Mỗi bản có 177 thời điểm gồm 5 đối chứng ST92 và 172 mẫu mới phủ 128 khoảng. Mẫu mới tách khỏi cả hai tập kiểm và tập ước lượng ST100.

| Sai số trên 45 mẫu mới trong vùng sửa | ST99 (mm) | ST101 (mm) |
|---|---:|---:|
| Cực đại | 0,789650 | 0,009932 |
| RMS gộp | 0,122896 | 0,000938 |

Cả 45 mẫu giảm theo hai chỉ số. Trên 177 thời điểm, cực đại giảm ở 49 và RMS giảm ở 50, các mẫu còn lại giữ nguyên. Hash vị trí toàn thân trùng ở 127 mẫu ngoài vùng. Cực đại toàn tập sau sửa là 0,010951 mm ở 83% khoảng 39–40 ngoài vùng sửa.

Gốc Muzzle thuộc Forearm.R, giữ nguyên ở 177/177 mẫu, cách Blender tối đa 0,601 µm khi làm tròn lên. Chưa kiểm hướng ngắm. [Preflight](preflight.json) đạt kiểm tên clip Kai. Còn 13 khớp và thuộc tính chẩn đoán. Hợp đồng runtime, kiểm hình ảnh, hai phòng, art và G1 còn mở.

## Tái lập từ gốc repo

Lượt đầu dừng khi so dấu của số 0 do JSON không lưu dấu âm. Đã chuẩn hóa số 0 riêng khi so với JSON. Hai lượt trong bộ nhớ và một lượt đọc bản lưu cho [báo cáo](results.json) trùng byte. Blender có cảnh báo RNA View3DShading, kiểm trạng thái nguồn đạt.

```sh
d=04-Dev-Plan/qa/ST-22-101
python "$d/draft.py" --verify
python "$d/check.py"
node "$d/measure.mjs" --saved | cmp - "$d/results.json"
(cd "$d" && sha256sum -c SHA256SUMS)
```

OWR tuần tự, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md của Game Studio Agent và đường gọi getVertexPosition → applyBoneTransform trong SkinnedMesh.js. OhMyGame ae46534 kiểm canvas. Catalog 43110 từ chối kết nối, chưa xác minh provider hay credit. Không gửi job.

Tiếp theo kiểm riêng Pose_Check Thigh.L quanh khóa 68–69 và 171–172 theo [ST92](../ST-22-92/README.md).
