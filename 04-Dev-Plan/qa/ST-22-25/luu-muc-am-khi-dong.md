# ST-22-25 · Giữ mức âm khi đóng bảng giữa lần chỉnh

- Trên Trạm phản lực và Đấu trường Verdant, mở **Âm thanh**. Đổi Nhạc hoặc Hiệu ứng để mức được áp dụng, rồi đóng bảng bằng nút hoặc Escape trước sự kiện chốt thay đổi. Mức đã áp dụng được lưu một lần khi bảng đóng.
- Nếu đã chốt, đã tắt tiếng hoặc trả về đúng mức cũ, đóng không ghi thêm. Không phát thêm âm mẫu khi đóng; âm mẫu đang phát được dừng như trước.
- Nếu không thể ghi bộ nhớ, mức hiện tại vẫn có hiệu lực trong phiên. Mở lại bảng xem thông báo; lần chỉnh tiếp theo có thể lưu khi bộ nhớ hoạt động trở lại.
- Chạy qua HTML/Vite và đối chiếu Web Audio, localStorage và đóng hộp thoại giả lập; chưa kiểm trình duyệt native, thiết bị, âm nghe thật hay hình ảnh.
