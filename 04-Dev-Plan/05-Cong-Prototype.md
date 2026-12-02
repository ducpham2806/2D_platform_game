# G1 · Cổng Prototype 3D

G1 kiểm người chơi có điều khiển Kai theo chiều sâu, đọc được mặt đáp và thấy nhảy, lướt, bắn dễ chịu trên máy tính lẫn cảm ứng. Dùng cùng một bản build và cùng tuyến Trạm phản lực cho mọi người trong một đợt.

## 1. Tiêu chí

| Nhóm | Mục tiêu |
| --- | --- |
| Điều khiển | Nhảy, Lướt, Bắn đều ≥ 4/5 từ ít nhất 4 trong 5 người thử. Ghi riêng điểm cảm ứng và bàn phím. |
| Điểm đáp | Ghi đoạn khó đọc và số lần rơi. Không quá 30% số người bỏ cuộc dừng ở cùng một đoạn. |
| Cảm ứng | Tỷ lệ rơi theo phút không cao hơn bàn phím quá 40%. Người chơi với tới nút và thấy được đường tiếp đất khi xoay ngang. |
| Hiệu năng | Mục tiêu 60 FPS trên điện thoại tầm trung. Mức thấp trên máy yếu hướng tới ≥ 30 FPS. Tải đầu ≤ 30 MB, vào game ≤ 3 s và độ trễ nhập ≤ 50 ms là mục tiêu GDD cần đo. |
| Chiến đấu | Khi có phòng boss 3D cho Vertical slice, kiểm thắng được bằng Arc Cannon, báo đòn ít nhất 0,5 s và có đường né. |

## 2. Chạy thử kỹ thuật

[ST-22-06](qa/ST-22-06/README.md) đã chạy trọn tuyến bằng bàn phím và Pixel 7 ngang giả lập trong Chromium. [ST-22-07](qa/ST-22-07/README.md) ghi quy trình và trạng thái tải, FPS, số lần rơi và điểm đáp trên thiết bị thật. Điểm cảm giác, độ trễ và hiệu năng máy thật đang chờ xác nhận.

## 3. Chuẩn bị người thử

Tuyển năm người chưa từng chơi, ít nhất ba người dùng điện thoại cảm ứng. Ghi SHA bản build, thiết bị, trình duyệt, chất lượng và kiểu điều khiển.

## 4. Chơi và ghi nhận

Mở [Trạm phản lực qua HTTP](../game/README.md). Dùng đường truyền Wi-Fi cục bộ theo ST-22-07 để đo trên điện thoại. Để người chơi tự xem hướng dẫn trong game và đi tuyến. Cuối lượt, hỏi điểm Nhảy/Lướt/Bắn (1–5), đoạn khó đọc và họ muốn chơi tiếp hay không. Nếu đang ở lượt có bộ đo, mở **Kết quả đo**, chọn kiểu điều khiển thực tế, ghi điểm riêng cho Nhảy, Lướt và Bắn, rồi chọn có muốn chơi tiếp hay không. Có thể để trống câu chưa thử hoặc chưa đánh giá được. Dùng **Lưu kết quả** để giữ báo cáo và sao chép JSON khi cần. Khi đối chiếu tiêu chí bàn phím và cảm ứng, ghi riêng lượt dùng cả hai hoặc kiểu điều khiển khác.

## 5. Điều chỉnh

Đối chiếu điểm rơi với cao độ, chiều sâu và hướng camera. Kiểm vị trí nút và độ nhạy cần. Nếu cần chỉnh thông số phòng, thử trong `03-Data/prototype3d.json` và ghi commit mới. Giữ kết quả từng build tách riêng.

## 6. Quy tắc quyết định

Chốt cổng sau khi đạt tiêu chí trên cùng một build và đủ người thử. Nếu chưa đạt, ưu tiên tầm nhìn, bố cục điểm đáp và điều khiển cảm ứng trước khi chỉnh kẻ địch hoặc thêm hệ thống. Thử lại với người mới.

## 7. Kết quả người chơi thật

| Ngày | Commit | Thiết bị | Điểm Nhảy/Lướt/Bắn | Tải và FPS | Đoạn khó đọc | Quyết định |
| --- | --- | --- | --- | --- | --- | --- |
| Chờ ghi | — | — | — | — | — | Chưa chốt G1 |

## 8. Bài kiểm cục bộ

Trong `game/`, chạy `npm run build` và `node scripts/prototype3d-lan.mjs --check`. Dùng [kịch bản Chromium](qa/ST-22-06/README.md) để hồi quy tuyến. Kết quả đó dùng để sàng lọc lỗi trước buổi chơi thật.
