# ST-22-152 · Chuyển sang Jump sau khi nhả Run bằng KaiActor

**Chưa tích hợp.** Chạy KaiActor đến hết Idle rồi giảm đồng thời trọng số Run và Idle trong 85 ms vẫn khiến 18/30 chuỗi Kai và 10/30 chuỗi Unit-K nháp vượt ngưỡng. Trong 13 chuỗi Kai của [ST151](../ST-22-151/README.md), 6 chuỗi đạt tiêu chí biến thiên vận tốc khung đầu và 5 đạt cả hai cửa sổ đo.

| Số khung Idle trước Jump | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| Kai trượt trên 5 chuỗi | 3 | 4 | 4 | 3 | 4 | 0 |
| Unit-K nháp trượt trên 5 chuỗi | 5 | 4 | 1 | 0 | 0 | 0 |

Sau 6 khung Idle, Run đã hết trọng số. Cả 10 chuỗi này giữ nguyên KaiActor và khớp từng mẫu. Trong 50 chuỗi còn lại, bản thử lấy tỷ lệ Run và Idle ngay trước bước Jump, chuẩn hóa rồi cho Run giảm cùng Idle. KaiActor vẫn điều khiển Idle và Jump.

## Kiểm tra phát lại

Three.js giữ trọng số cơ sở sau reset. Nếu chỉ đặt trọng số lúc bắt đầu chuyển, cả 50 chuỗi có can thiệp đều không lấy lại đủ trọng số khi phát lại. Bản thử khôi phục hai trọng số cơ sở sau khi cả hai action đã tắt. Kết quả đo đến hết 8 khung Jump khớp tuyệt đối trước và sau sửa. Sau sửa, cả 60 chuỗi đều đạt trọng số 1 khi phát Idle rồi Run, mỗi clip 8 bước. Đây là chuyển trạng thái mô phỏng tại gốc cố định. Chưa kiểm trường hợp ngắt Jump trước khi hai action tắt hoặc cảm giác trong phòng chơi.

## Phạm vi

- Mỗi mẫu chạy 1–5 khung rồi đứng 1–6 khung ở 60 Hz. Đo tâm giày phải Kai hoặc điểm FootR của Unit-K. So với KaiActor trên cùng GLB, trượt nếu đỉnh bước hoặc biến thiên vector vận tốc tăng quá 0,001 mm hoặc 0,001 mm/s trong Jump hoặc toàn đoạn từ lúc nhả. Mảng weights trong [dữ liệu](results.json) theo thứ tự Run, Idle, Jump.
- Worker viết hàm chuẩn bị và test. Orchestrator bổ sung kiểm tra phát lại và khôi phục trọng số. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead và mã KaiActor, AnimationAction. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.
- Giữ nguyên GLB, runtime và G1. Tiếp theo kiểm tra ngắt Jump sau 1–5 bước, ưu tiên tránh để trọng số cơ sở còn sót khi phát lại Idle hoặc Run.

## Chạy lại từ thư mục này khi đã cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test fade.test.mjs
node run.mjs | cmp - results.json
```
