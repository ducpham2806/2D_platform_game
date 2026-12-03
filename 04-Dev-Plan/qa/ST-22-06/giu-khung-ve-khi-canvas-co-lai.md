# ST-22-06 · Giữ khung vẽ 3D khi canvas co lại

- **Phạm vi:** Trạm phản lực và Verdant, cảnh GLB hoặc khối xám. Chỉ bảo vệ kích thước vùng vẽ và hình chiếu, không đổi mô phỏng hoặc camera bám.
- **Tái hiện:** trước khi Bắt đầu, báo canvas rộng 0. Khôi phục 1280×720 rồi vào trận. Gửi kích thước 0 ở từng chiều và cả hai, dưới 1 px hoặc không hữu hạn; sau đó gửi kích thước phân số hợp lệ mới.
- **Mong đợi:** trước kích thước hợp lệ đầu tiên, hình chiếu mặc định vẫn hữu hạn. Khi co lại, giữ vùng vẽ, hệ số điểm ảnh và cả ma trận chiếu/nghịch đảo. Khi bố cục phục hồi, cập nhật đúng tỉ lệ, không đặt lại lượt.
- **Kết quả:** ở mỗi nền main ghim và bản nối, kiểm qua HTML/Vite, Three và dữ liệu hai phòng đạt 16/52 trước sửa, 52/52 sau. GPU được thay bằng điểm nhận ghi lời gọi resize/render; không kiểm pixel thật, xoay màn hình thật, thiết bị hoặc người chơi.
