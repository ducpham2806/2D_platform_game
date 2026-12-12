# ST-22-92 · Sai số giữa các khóa của Unit-K

**Giữ cả hai GLB ở mức nháp.** Bản đổi dấu giảm sai số đỉnh lớn nhất ở cả 25 thời điểm mới. Riêng Jump vẫn lệch 13,76 mm tại 0,095750004 s, đỉnh nguồn 680. Sai số 0,581 µm của [ST91](../ST-22-91/README.md) chỉ áp dụng cho 75 mẫu trước.

## Sai số đỉnh lớn nhất trong năm mẫu mỗi khoảng

| Dòng | Clip và khớp có cảnh báo | Khóa | Gốc (mm) | Đổi dấu (mm) |
|---|---|---|---:|---:|
| 0 | Jump · Thigh.R | 0–1 | 1734,568 | 0,050 |
| 1 | Jump · Thigh.R | 11–12 | 1022,041 | 13,760 |
| 2 | Land · Arm.L | 38–39 | 766,277 | 0,713 |
| 3 | Pose_Check · Thigh.L | 68–69 | 80,868 | 0,878 |
| 4 | Pose_Check · Thigh.L | 171–172 | 79,178 | 0,840 |

Mỗi cột lấy cực đại riêng trên toàn mesh. Tên khớp xác định kênh có cảnh báo, chưa chứng minh nguyên nhân. Đỉnh sai số của bản gốc nằm ở giữa khoảng đầu. Với bản thử, dòng 1-49 có RMS 3,698 mm và sai số đỉnh lớn nhất. Nếu chỉ đo trung điểm khoảng này, sai số đỉnh ghi nhận là 13,451 mm. Sai số vị trí Muzzle tối đa cả hai bản là 1,0644 µm, chưa đo hướng.

## Cách tái lập và tự kiểm tra

[Kế hoạch 4b0010f](plan.md) khóa mẫu trước phép đo. [Nguồn Blender](source.py) lấy 1%, 49%, 50%, 51%, 99% mỗi [khoảng](../ST-22-91/open-sign-intervals.json). Mã dòng gồm chỉ số khoảng từ 0 và phần trăm. [Chương trình đo](measure.py) kiểm SHA của GLB, dùng [Three r170](../ST-22-91/worker/native.mjs) với rig riêng cho từng mẫu và thời điểm thực từ Blender 4.3.2. So 6.995 đỉnh theo 6.832 ID nguồn, 174.875 cặp mỗi bản. Không căn chỉnh thêm ngoài đổi trục C(x,y,z) = (x,−z,y).

Chạy từ gốc repo với môi trường ST91. Tệp tạm tự dọn sau mỗi lượt.

```sh
python 04-Dev-Plan/qa/ST-22-92/measure.py | cmp - 04-Dev-Plan/qa/ST-22-92/results.json
```

Hai lượt đọc riêng cho [JSON](results.json) giống từng byte. Blender vẫn báo cảnh báo enum View3DShading khi đọc trạng thái. Kiểm tra khôi phục nguồn đạt. OWR tuần tự, tác giả tự kiểm tra. Chưa có bằng chứng credit cho review độc lập đã phục hồi. Catalog cục bộ cổng 43110 từ chối kết nối. Không xuất lại, gửi job hay mua gói.

Các mẫu chưa bao phủ toàn đường cong. Tiếp theo đối chiếu quay cục bộ Thigh.R của Blender và Three quanh khóa 11–12 với chuyển động của khớp cha, trước khi chọn cách xử lý. Chưa duyệt rig, socket, controller, VFX, hai phòng, art hoặc G1.
