# ST-22-06/08 · Hủy chạm ở nút Bắn trước bước mô phỏng

Trên điểm vào HTML/Vite của Trạm phản lực và đấu trường Verdant, dùng bước RAF xác định và nút Bắn thật của trang.

- Nếu sự kiện hủy hoặc mất capture tới trước bước đọc đầu tiên, không có viên đạn. Sau khi đã bắt đầu bắn, hủy dừng các viên sau, không hoàn tác viên đã bắn.
- Thả đúng trước lần đọc vẫn bắn một lần; thông báo mất capture theo sau lần thả hợp lệ không xóa lần chạm. Hủy tiếp xúc thứ hai không xóa lần chạm đã hoàn thành; ID không sở hữu không làm ngắt bắn. Giữ vẫn bắn theo nhịp cũ.
- Không xóa lần bấm J riêng, hoặc đường click bàn phím đã có trên carry. Tạm dừng không để chạm đã xóa phát lại khi tiếp tục; chạm mới vẫn được.
- Exact 26/26, trước sửa 22/26. Carry 30/30, trước sửa 26/30. Đối chứng cố ý xem hủy như thả 26/30; bỏ cả chạm thả nhanh 22/30. Carry thêm hai kiểm tra sẵn có mỗi phòng cho click bàn phím và nút chuột phụ.
- Đây là mô phỏng JSDOM, có lớp giả cho capture và bộ vẽ. Không đo phần cứng, WebGL, âm thanh hay tương tác native.
