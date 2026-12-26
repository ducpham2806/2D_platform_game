# ST-22-153 · Ngắt Jump khi đang hòa trộn

**Bản thử sửa 500 ca thiếu trọng số phát lại.** Cả 600 chuỗi ngắt sớm đều đạt trọng số 1 sau mỗi lần phát lại. Tuy vậy, chuyển động sau ngắt vẫn vượt ngưỡng ở 260 chuỗi. Giữ nguyên runtime, GLB và G1.

| Mẫu | Trở về | Số chuỗi ngắt sớm | Thiếu trọng số ST152 | Thiếu sau sửa | Vượt ngưỡng chuyển động sau sửa |
| --- | --- | --- | --- | --- | --- |
| Kai | Idle | 150 | 125 | 0 | 1 |
| Kai | Run | 150 | 125 | 0 | 100 |
| Unit-K nháp | Idle | 150 | 125 | 0 | 52 |
| Unit-K nháp | Run | 150 | 125 | 0 | 107 |

[ST152](../ST-22-152/README.md) đợi cả Run và Idle tắt mới trả trọng số cơ sở. Khi một clip được gọi lại sớm, điều kiện này không xảy ra. Bản thử trả trọng số riêng cho từng clip trước khi gọi lại hoặc sau khi clip tắt. Clip khác đang giảm trọng số tiếp tục chạy. Không can thiệp nếu Run đã hết trước Jump.

## Phạm vi

- Mô phỏng ở gốc cố định, 60 Hz, chạy 1–5 bước, đứng 1–6 bước. Ép thoát Jump sau 1–5 bước sang Idle hoặc Run rồi phát clip còn lại, mỗi clip 8 bước. Đây là kiểm tra chuyển trạng thái trực tiếp, chưa xác minh người chơi có thể tạo các chuỗi này trong phòng chơi.
- Kiểm đỉnh dịch chuyển và biến thiên vector vận tốc tại tâm giày phải Kai hoặc FootR của Unit-K trong 8 bước đầu sau ngắt. So với KaiActor cùng chuỗi, ghi nhận vượt nếu tăng quá 0,001 mm hoặc 0,001 mm/s. Trọng số đo cuối mỗi clip. Cả 120 đối chứng thoát sau 8 bước Jump đều đạt hai kiểm tra sau thoát. Các lỗi trong chính đoạn Jump ở ST152 vẫn còn.
- Trong [dữ liệu](results.json), live là KaiActor, legacy áp dụng cách khôi phục ST152 và fixed là bản thử mới. Worker viết hàm và test Three.js. Orchestrator chạy hai lượt và kiểm dữ liệu. Reviewer độc lập xác nhận 720 chuỗi. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead và mã KaiActor. Kiểm tra WhiteTowerAI/ohmygame ae46534 cục bộ đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại từ thư mục này khi đã cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test *.test.mjs
node run.mjs | cmp - results.json
```

Tiếp theo kiểm tra thời điểm có thể thoát Jump bằng đầu vào thật trong PrototypeRoom trước khi chỉnh 207 ca chuyển sang Run.
