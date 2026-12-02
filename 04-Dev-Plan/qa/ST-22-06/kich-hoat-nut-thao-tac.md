# ST-22-06/08 · Kích hoạt nút thao tác không qua thiết bị trỏ

- Khi nút Nhảy, Lướt hoặc Bắn có focus, Space không được coi là phím Nhảy toàn màn. Hành vi kích hoạt mặc định của nút vẫn được phép. Enter trên nút không đổi trạng thái phòng.
- Kích hoạt nút qua click không có lần nhấn từ thiết bị trỏ tạo đúng thao tác (Bắn là một phát, không phải giữ). Phím Space ở phần chơi vẫn nhảy. Khi ngừng chơi, các nút ẩn không tác động đến lượt.
- Chạm hoặc chuột thao tác ngay lúc nhấn. Bắn giữ vẫn lặp theo nhịp cũ; nhả thì ngừng. Click đi kèm pointer không lặp thao tác, kể cả khi có loại pointer nhưng số lần nhấn bằng 0.
- Dùng HTML/Vite và mô phỏng phòng thật ở Trạm phản lực và Verdant, JSDOM thay DOM, lớp không vẽ thay WebGL. Đã gửi sự kiện focus, Space/Enter, click và pointer theo kịch bản, kiểm trạng thái cao độ, hoạt ảnh logic và số phát. 42/42 mỗi nền, bản cũ 28/42, hai đối chứng độc lập 36/42.
- JSDOM không tự phát click từ Space/Enter; ca kiểm gửi click tiếp theo riêng để kiểm đường vào mà nút xử lý. Không suy ra đã kiểm mặc định trình duyệt native, trình đọc màn hình, kết xuất, thiết bị hay nghiệm thu G1.
