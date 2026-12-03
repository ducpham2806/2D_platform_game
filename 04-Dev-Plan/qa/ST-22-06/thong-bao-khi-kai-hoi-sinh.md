# ST-22-06/07 · Thông báo khi Kai thực sự hồi sinh

**Phạm vi:** Trạm phản lực; không đổi nhịp mô phỏng, âm thanh, camera,
phông nền, checkpoint, định dạng phiếu đo hay luật Verdant.

1. Mở bản 3D qua HTTP. Ở Trạm phản lực, bấm **Bắt đầu** và để Kai rơi
   trước checkpoint. Bộ đếm rơi tăng ngay; chưa hiện câu *Quay lại* khi Kai
   chưa về. Khi Kai xuất hiện ở điểm đầu, thấy **Quay lại điểm xuất phát**.
2. Tạm dừng giữa lần chờ trở lại, xem **Kết quả đo**: lần rơi đã được ghi
   vào đoạn đầu. Chọn **Tiếp tục**; bộ đếm chờ nối tiếp, chỉ lúc về mới
   hiện câu báo. Chọn **Chơi lại** ở một lượt đang chờ: không còn câu báo cũ.
3. Lặp lại sau checkpoint đầu; thấy **Đã lưu checkpoint** lúc chạm mốc,
   rồi **Quay lại checkpoint** lúc Kai về đúng điểm đó, không hiện sớm.
   Một lượt có cả hai lần rơi vẫn ghi một lần cho mỗi đoạn tương ứng.
4. Đối chiếu Verdant: kết trận và chơi lại không tạo thông báo Trạm phản lực.

**Bằng chứng cục bộ:** HTML/Vite, DOM và đầu ra GPU giả lập; logic phòng và
Three.js thật. Cả hai nền đạt 44/44, từ 38/44; gồm GLB và khối xám, dùng
vị trí tổng hợp đặt gần ngưỡng rơi/điểm kiểm để tái lập. Không phải kiểm
WebGL, thiết bị, trình đọc màn hình hoặc người chơi.
