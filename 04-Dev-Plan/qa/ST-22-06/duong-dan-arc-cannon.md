# ST-22-06/08 · Giữ đường đạn Arc Cannon trên hình 3D

- Từ HTML/Vite thật, vào Trạm phản lực và Verdant, dùng phím J rồi rẽ ngay sang bên. Viên đạn xuất hiện ở sát nòng như trước. Khi nòng đổi hướng, hình của viên đạn đã ra không lấy nòng mới. Sau khi hết hòa chuyển động đầu nòng, mesh nối chính xác vào tọa độ mô phỏng.
- Tạm dừng và Chơi lại khi viên trước vẫn còn. Bắn ngay ở khung đầu mà không dựng một khung trống. Viên đạn ở lượt mới dùng mốc nòng/mesh mới, dù bộ mô phỏng đánh lại cùng số thứ tự. Khi đạn hết, mesh được bỏ khỏi cảnh.
- 14/14 trên mỗi nền; cũ 8/14, đối chứng dùng nòng đang chạy 10/14, đối chứng không dọn hình khi Chơi lại 12/14. Vận tốc/độ dời vật lý trong bước rẽ không đổi. Kiểm hồi quy điểm đáp 20/20 và hủy chạm Bắn 30/30 trên bản nối.
- JSDOM + cảnh Three.js thực với đầu ra GPU giả, chế độ hình thử dự phòng, không so hình/âm thanh thực, không đo FPS, thiết bị, người chơi hay G1.
