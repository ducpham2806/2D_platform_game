# ST-22-06 · Tiêu điểm Thử lại sau khi ngắt đồ họa

Trên Trạm phản lực hoặc Verdant, nếu trình duyệt ngắt đồ họa khi đang mở **Âm thanh** hay **Kết quả đo**, phòng vào trạng thái lỗi. Hộp thoại và nội dung người chơi đang nhập còn nguyên. Sau khi đóng hộp thoại, nút **Thử lại** nhận tiêu điểm nếu tiêu điểm hiện không sử dụng được; một đích đang hiện vẫn giữ tiêu điểm của nó. Đóng hộp thoại thông thường không đi qua đường phục hồi.

Phát lại bằng HTML/Vite thật, GPU sink mô phỏng và DOM mô phỏng việc hộp thoại gốc khôi phục tiêu điểm. Phát sự kiện WebGL context lost có thể hủy; kiểm thông báo và nút, bản nháp, dữ liệu lưu và việc đồng hồ dừng. Đối chứng ép tiêu điểm sang Thử lại dù đang có một lựa chọn hiện phải thất bại.

Không chủ động tải lại, đổi báo cáo, mô phỏng, asset, rig, hoạt ảnh hay VFX; không có bài thử GPU, trình duyệt hoặc phần cứng thật trong gói này.
