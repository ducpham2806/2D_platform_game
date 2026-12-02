# ST-22-06 · Tiêu điểm menu khi ngắt đồ họa

Khi ngắt đồ họa trước lúc mở hộp thoại tại Trạm phản lực hoặc Verdant, trò chơi chuyển đến **Thử lại** nếu lỗi vừa ẩn lựa chọn đang giữ tiêu điểm. Ví dụ: **Âm thanh** ở màn đầu, **Chơi lại** hoặc **Kết quả đo** ở màn tạm dừng. Nút **Đấu với Thorna** ở Trạm phản lực cũng được xử lý. Nút **Về Trạm phản lực** ở Verdant vẫn hiện và giữ tiêu điểm. Không giành tiêu điểm ngoài menu, không tải lại tự động.

Bài phát lại lấy điểm vào từ HTML và thực thi mã qua Vite. Hai phòng dùng GLB thật và khối xám được chọn theo ca. Phát sự kiện ngắt đồ họa có thể hủy; kiểm tiêu điểm, việc dừng mô phỏng, nút và trạng thái đang mở. Trước sửa: 63/70 trên mỗi nền. Sau sửa: 70/70 trên mỗi nền. Bản nối giữ nguyên đường phục hồi sau khi đóng hộp thoại.

Không sửa màn chơi, nhạc, tài sản, rig, hoạt ảnh, cảnh báo đòn hay VFX. Bài kiểm thay GPU renderer bằng điểm thu cảnh; chưa kiểm pixel, tiêu điểm trình duyệt thật, công nghệ hỗ trợ hoặc thiết bị.
