# ST-22-143 · Pha Idle trước Jump

**Chưa tích hợp.** Đặt lại pha Idle không khắc phục ca nào khi giữ cùng cách chuyển sang Jump. Với sáu khung Idle, Kai trượt thêm khi chạy hai khung ở cả hai hệ số và khi chạy năm khung ở a = 0,25.

## Số ca vượt ngưỡng trên 60 ca mỗi ô

| Pha Idle | Chuyển sang Jump | a = 0 | a = 0,25 |
| --- | --- | ---: | ---: |
| Giữ | Thủ công | 32 | 32 |
| Đặt lại | Thủ công | 33 | 34 |
| Giữ | Three.js | 31 | 31 |
| Đặt lại | Three.js | 32 | 33 |

Trên Unit-K bản nháp chạy ba khung rồi đứng sáu khung, đỉnh biến thiên vận tốc sau bước nhảy đầu vượt mốc KaiActor khoảng 0,006378 mm/s khi tính thủ công. Dùng fade của Three.js đưa chênh lệch về 0 với cả hai pha và cả hai hệ số. Chưa xác định nguyên nhân làm tròn hay mức độ nhìn thấy trong game.

## Phép đo

- Lặp [ST142](../ST-22-142/README.md) ở 60 Hz, cố định gốc, theo dõi tâm giày phải Kai và điểm FootR của Unit-K. Mỗi mẫu chạy 1–5 khung, đứng 1–6 khung rồi nhảy 8 khung. Kiểm riêng chuỗi đầu vào trong PrototypeRoom.
- Khi nhả, trọng số Run từ W giảm theo W × (1−u) × (1+a×u), u là phần thời gian đã qua trong 85 ms, giới hạn từ 0 đến 1. Giữ pha hoặc bắt đầu lại Idle một lần. Khi nhảy, giữ tỷ lệ Run và Idle, giảm cả hai trong 85 ms và tăng Jump bằng trọng số thủ công hoặc fadeOut/fadeIn của Three.js.
- So với KaiActor trên cùng mẫu, trượt nếu đỉnh độ dịch chuyển mỗi bước hoặc đỉnh độ biến thiên vector vận tốc giữa hai bước tăng quá 0,001 mm hoặc 0,001 mm/s trong đoạn Jump hoặc toàn đoạn từ khi nhả. Các cột added và resolved trong [dữ liệu](results.json) so với giữ pha thủ công cùng hệ số.
- Các thử nghiệm điều khiển mixer trực tiếp sau khi nhả. Chưa kiểm hình trong phòng chơi. Giữ GLB, runtime, hợp đồng asset và G1. Tiếp theo thử thay đổi tỷ lệ Run và Idle khi bắt đầu Jump sau hai khung Idle vì cả tám tổ hợp đều trượt 8/10 ca ở khoảng này.

## Chạy lại từ thư mục này sau khi cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test compare.test.mjs
node run.mjs | cmp - results.json
node run.mjs --require-candidate > /dev/null
```

Lệnh cuối trả mã 1 theo dự kiến vì mọi phương án đều còn ca trượt. Worker viết phép so sánh, Orchestrator chạy đối chứng ST142 và Reviewer độc lập kiểm 480 phép so sánh. Đã đối chiếu đồ thị Graphify xuất sẵn với mã nguồn và vai trò Game Studio Agent. OhMyGame cổng 43110 từ chối kết nối. Không gửi yêu cầu tạo asset.
