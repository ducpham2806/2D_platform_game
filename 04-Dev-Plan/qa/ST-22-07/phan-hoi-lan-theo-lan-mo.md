# ST-22-07/08 · Kết quả đo khi lần gửi Wi-Fi trước chưa phản hồi

- Vào Trạm phản lực và Verdant ở chế độ đo LAN; dừng lượt, mở biểu mẫu, điền rồi Lưu. Chưa trả lời lần A. Đóng, chơi lại, dừng, mở và lưu B. B phải có JSON riêng ngay, kể cả A còn chờ.
- A báo thành công giữa lúc B đang chờ: không được ghi đè lời báo hoặc mở khóa nút của B. B nhận HTTP lỗi: giữ bản JSON, mở khóa nút. Gửi lại khi không đổi thông tin giữ cả nội dung và mã định danh; HTTP 201 phải báo thành công.
- Kiểm thứ tự ngược: D gửi thành công trước khi C bị từ chối; lời báo, JSON và localStorage phải giữ đúng D. Nút Đóng và Tiếp tục không đổi.
- 20/20 qua HTML và điểm vào Vite thật mỗi nền; nền cũ 6/20; đối chứng chỉ cho phép lỗi từ biểu mẫu cũ ghi đè 18/20. Dữ liệu phòng nguyên vẹn; không thay nút, giao thức HTTP, định dạng báo cáo hoặc game.
- JSDOM mô phỏng thao tác mở/đóng, sự kiện và FormData; trả lời HTTP đặt lịch giả, không kết nối mạng, không có WebGL, thiết bị thật hay nghiệm thu G1.
