# ST-22-07 / ST-22-08 · Mở JSON phiếu V1 cũ

- **Tái hiện:** mở trang đo của Trạm phản lực hoặc Verdant có phiếu V1 hợp lệ đã lưu nhưng không có trường phản hồi. Bấm **Kết quả đã lưu**. Bản cũ chỉ hiện điểm đo và ẩn JSON, dù đã đọc được phiếu.
- **Mong đợi:** có thông báo mở bản lưu và JSON chỉ đọc để lấy lại nội dung; trường phản hồi để trống nếu chưa có. Không sửa Local Storage hoặc gửi dữ liệu chỉ vì mở. Mở **Kết quả đo** của lượt mới giữ JSON và thông báo trống cho tới khi người chơi lưu.
- **Đối chiếu tự động:** HTML/Vite, cấu hình hai phòng thật, WebGL sink và hộp thoại JSDOM. Kiểm giữ dữ liệu phiếu V1 cũ, mở bản có phản hồi, bắt đầu/tạm dừng và lưu một bản mới rõ ràng. Trước sửa 20/26; sau sửa 26/26 trên từng nền main và nền nối 0h. Không kiểm GPU, thiết bị thật, trợ năng native, LAN hoặc nghiệm thu người chơi.
