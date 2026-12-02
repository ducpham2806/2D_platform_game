# ST-22-06 · HUD khi Kai rơi và đang trở lại

- Khi đang đợi hồi sinh ở Trạm phản lực, thay chỉ dẫn hành động bằng **HỒI SINH** và điểm Kai sẽ trở lại: điểm xuất phát trước checkpoint hoặc checkpoint đã lưu.
- Sau hồi sinh, mục tiêu theo tuyến hiện tại trở lại ngay. Tạm dừng không tiêu thời gian hồi sinh; chơi mới bỏ trạng thái cũ ngay.
- Kiểm từ HTML và mô-đun Vite thật: set vị trí dưới sàn rồi chạy bước mô phỏng để gây rơi, kiểm phím trong lúc đợi, thời gian, vị trí trả về, checkpoint và lần chơi mới. GLB và khối xám đều được kiểm qua Three.js với phần vẽ GPU giả lập.
- Không đổi thời gian hồi sinh, cơ chế checkpoint, thông báo cũ, phép đo, âm thanh hoặc Verdant. Chưa xác nhận hình ảnh GPU, thiết bị hoặc trình đọc màn hình thật.
