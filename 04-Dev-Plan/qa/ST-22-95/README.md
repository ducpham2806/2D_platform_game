# ST-22-95 · Độ liên tục của Jump tại Thigh.R

**Giữ nguyên GLB.** Tiếp tuyến ra khóa 11 quyết định phần lớn mức cải thiện về tư thế. Thay riêng tiếp tuyến này làm vận tốc góc đổi đột ngột tại khóa 11. Thay cả hai cũng gặp vấn đề đó. Sao chép tiếp tuyến của khoảng kề loại bỏ bước nhảy nhưng gần như giữ nguyên sai số tư thế.

| Thử nghiệm trong bộ nhớ | 12 mẫu ST94 (mm) | 8 mẫu mới bên trong (mm) | Bước nhảy khóa 11 (rad/s) | Khóa 12 (rad/s) |
|---|---:|---:|---:|---:|
| GLB đổi dấu ST91 | 16,362540 | 16,728553 | 0,00000143 | 0,00000873 |
| Chỉ thay out11 | 0,121834 | 0,123886 | 17,340671 | 0,00000873 |
| Chỉ thay in12 | 16,396646 | 16,757220 | 0,00000143 | 0,045181 |
| Thay cả hai theo ST94 | 0,107476 | 0,103311 | 17,340671 | 0,045181 |
| Khớp với hai khoảng kề | 16,362535 | 16,728548 | 0 | 0 |

Hai cột mm là sai số đỉnh lớn nhất trên toàn mesh so với Blender ở từng tập mẫu. Sáu mẫu ngoài khoảng cho cùng kết quả ở cả năm cấu hình. Sai số lớn nhất trong ba mẫu trước khóa 11 là 4,930749 mm và trong ba mẫu sau khóa 12 là 0,015289 mm. Giá trị tại hai khóa không đổi. Các số đo chưa bao phủ toàn đường cong.

## Kiểm chứng

- [Kế hoạch f0eeac2](plan.md) dùng [hai tiếp tuyến ST94](../ST-22-94/results.json) đã lưu. [Blender 4.3.2](source.py) lấy 26 tư thế, kiểm tra trạng thái khôi phục và SHA nguồn. Cảnh báo enum View3DShading vẫn xuất hiện.
- [Three r170](measure.mjs) tạo 130 rig mỗi lượt, so 6.995 đỉnh theo 6.832 ID nguồn. Các mẫu đối chứng khớp cả hai bộ kết quả ST94. [Kết quả](results.json) ghi khoảng cách bằng mét và góc bằng độ.
- Bước nhảy là độ lớn hiệu hai vector vận tốc góc cục bộ tại cùng khóa. Mã JS chiếu hiệu tiếp tuyến vuông góc với quaternion. [Phép tính Python](check.py) đọc trực tiếp GLB, tính hai vận tốc qua tích quaternion rồi lấy hiệu. Cả 10 kết quả khớp trong 10⁻¹⁰ rad/s. Đây là tính toán trên spline chuẩn hóa, chưa đo cảm nhận khi chơi.
- Hai lượt cho JSON giống từng byte. Chạy từ gốc repo trong môi trường ST94.

```sh
node 04-Dev-Plan/qa/ST-22-95/measure.mjs | cmp - 04-Dev-Plan/qa/ST-22-95/results.json
python 04-Dev-Plan/qa/ST-22-95/check.py
```

OWR tuần tự, tự review. Tra Graphify của Game Studio Agent rồi đối chiếu vai trò technical-artist và mã GLTFLoader.js. OhMyGame ae46534 xác nhận project, preview và canvas. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được. Hai GLB vẫn là bản nháp, runtime giữ nguyên, G1 mở.

## Tiếp theo

Đo vận tốc Blender hai phía từng khóa để kiểm tra tính liên tục của chính nguồn. Nếu nguồn trơn, thử một đạo hàm chung cho mỗi khóa trên ba khoảng 10–11, 11–12 và 12–13. Kiểm cả tư thế và bước nhảy trước khi ghi asset.
