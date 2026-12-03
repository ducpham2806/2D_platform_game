# ST-22-06 · Nội dung HUD ở nhịp kết trận Verdant

Trong trận Verdant, sau phát kết liễu hoặc khi Kai gục, HUD hiện **KẾT QUẢ**
cùng tiêu đề và mô tả từ bảng tổng kết. Không quay lại nội dung bảo Kai
ngắm bắn. Sau nhịp kết trận đã có (1,05 giây theo cấu hình), bảng tổng kết
hiện như trước. **Chơi lại** xóa trạng thái kết quả và trả mục tiêu ban đầu.

- Vào từ HTML gốc bằng Vite, Trạm phản lực và Verdant chạy mô phỏng thật với đầu ra GPU thay thế.
- Đặt Kai còn 1 HP để một đòn gai thật hạ gục; với Thorna ở pha 3 và đúng một phát HP, bấm J để viên Arc Cannon thật kết liễu.
- Kiểm HUD ở khung kết quả đầu tiên, giữa nhịp chờ, không chấp nhận thêm phát bắn, tới bảng tổng kết, rồi Chơi lại. Trạm phản lực vẫn di chuyển, Tạm dừng và Tiếp tục bình thường.
- Cả hai ứng viên: 20/20; hai nền cũ 14/20. Đối chứng chỉ cập nhật tiêu đề nhưng giữ mô tả cũ: 16/20.
- Chạy lại: `node replay-thorna-result-hud.mjs REPO JSDOM_PACKAGE_JSON`.

Chưa kiểm trên trình duyệt WebGL, chất lượng hình, yếu tố hỗ trợ tiếp cận hoặc
thiết bị thật. Không chỉnh luật, định giờ, kết quả, bố cục hoặc tài sản.
