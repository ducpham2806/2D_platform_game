# ST-22-07 / ST-22-08 · Kiểm Phiếu đo đã lưu

Trạm phản lực và Verdant chỉ hiện **Kết quả đã lưu** khi có bản V1 đúng phòng và có đủ kiểu dữ liệu cần để hiển thị. Một bản bị sửa giữa lúc vào menu và bấm sẽ không mở: nút ẩn và nếu đang giữ tiêu điểm thì chuyển sang nút chính của menu. Không lấy tiêu điểm từ nút khác. Không dọn hoặc ghi lại bản cũ trong đường đọc; **Kết quả đo** vẫn lấy được dữ liệu của lượt mới.

Ca kiểm chạy qua HTML/Vite của từng phòng và điểm bấm thật, GPU sink và hộp thoại giả lập. Tái hiện thống kê thời gian tải sai kiểu ở Trạm và mảng tên đòn bị thiếu ở Verdant, đối chiếu JSON sai cú pháp, sai phòng, bản cũ không có giới hạn FPS, bản mới có giới hạn và thay bản lưu sau khi vào menu. Bản cũ hợp lệ vẫn mở; JSON và phản hồi còn nguyên. Không kết luận thiết bị, trình duyệt, WCAG/AT, hoặc gửi LAN thật.
