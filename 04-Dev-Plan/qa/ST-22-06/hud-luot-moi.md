# ST-22-06/08 · HUD của lượt mới

- Khi **Bắt đầu** hoặc **Chơi lại**, phần hiển thị lấy thông tin của phòng mới ngay trước khi mở, không đợi khung hình chạy tiếp. Trạm phản lực hiện 00:00, 0/2 và mục tiêu đầu; Verdant hiện đủ máu Kai/Thorna, mục tiêu đầu và không còn nhãn báo đòn.
- **Tiếp tục** giữ nguyên vị trí, thời gian và nội dung HUD trước khi tạm dừng. Màn kết quả giữ giá trị cuối cho đến khi chọn chơi lại.
- Ca kiểm dùng HTML/entry Vite và mô phỏng gameplay thật trên cấu hình đã ghim; JSDOM cung cấp DOM và đồng hồ khung điều khiển được. Điều khiển analog đưa Kai qua checkpoint và đến đích Trạm phản lực; Verdant đi qua báo đòn sau khi mất máu và kết thúc khi Kai gục. Cả hai kiểm Chơi lại từ Tạm dừng và từ Kết quả, trước và sau lần gọi khung hình tiếp theo.
- Bản gốc 16/26; bản sửa 26/26 cả hai nền. Đối chứng chỉ làm mới số liệu nhưng giữ mục tiêu/báo đòn cũ không đạt. Không đổi kết quả, dữ liệu cân bằng, đồ họa, animation hoặc VFX.
- WebGL bị thay bằng lớp không vẽ và dùng đường dự phòng không Web Audio. Không suy ra ảnh trong game, trải nghiệm thiết bị, âm thanh hoặc nghiệm thu G1.
