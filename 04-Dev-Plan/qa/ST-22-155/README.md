# ST-22-155 · Chân phải khi ngắt Jump

Trên Kai, đỉnh biến thiên vận tốc chân tăng ở cả 300 cặp so với tiếp tục nhảy. Chênh lệch lớn nhất khi lướt sau 1 bước Run, 1 Idle và 5 Jump. Ngay bước ra lệnh, vận tốc thay đổi 20,949 m/s so với 7,782 m/s ở đối chứng. Bước thứ hai dịch chân 223,14 mm. Nên xem lại từng khung của ca này trước khi chỉnh hòa trộn. Chưa kết luận có lỗi hình ảnh.

| Mẫu | Lệnh | Số cặp tăng đỉnh dịch chuyển | Số cặp tăng đỉnh biến thiên vận tốc |
|---|---|---:|---:|
| Kai | Shoot | 124/150 | 150/150 |
| Kai | Dash | 150/150 | 150/150 |
| Unit-K nháp | Shoot | 60/150 | 102/150 |
| Unit-K nháp | Dash | 61/150 | 76/150 |

## Phương pháp

Phát lại [ST154](../ST-22-154/README.md) tại 60 Hz bằng PrototypeRoom và KaiActor. Mỗi tiền tố có ba lượt riêng gồm thả phím, bắn hoặc lướt một bước. Đối chiếu clip và trọng số đầu với ST154. Theo dõi tâm các đỉnh giày Boot001 đã biến dạng của Kai hoặc FootR của Unit-K trong hệ tọa độ gốc nhân vật. Hai mốc khác nhau nên chỉ so trong cùng model.

[900 kết quả](results.json) ghi đỉnh độ dài bước dịch chuyển (mm) và chuẩn hiệu hai vector vận tốc liên tiếp (dv, mm/s) trong 8 bước tính từ lệnh. Hai mẫu ngay trước lệnh cho vận tốc ban đầu. Đếm tăng nếu chênh lệch trên 0,001 theo từng đơn vị. Đây là sai số so sánh số học. G1 và hợp đồng asset giữ nguyên.

Từ thư mục này với Node 24 và phụ thuộc game đã cài, chạy `node --test metrics.test.mjs`, `node run.mjs | cmp - results.json` và `sha256sum -c SHA256SUMS`. Worker viết phép đo và test, Orchestrator chạy hai lượt khớp từng byte, Reviewer độc lập tính lại 8 thống kê. Đối chiếu vai trò asset-pipeline-lead trong Graphify xuất sẵn với tài liệu Game Studio Agent và kiểm đường cập nhật nhân vật trong mã nguồn. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối.
