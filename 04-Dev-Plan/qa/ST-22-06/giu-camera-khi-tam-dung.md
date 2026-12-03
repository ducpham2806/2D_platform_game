# ST-22-06 / ST-22-08 · Giữ góc camera khi tạm dừng

- **Tái hiện:** trong Trạm phản lực hoặc Verdant, di chuyển Kai qua vài nhịp để camera chưa đuổi kịp. Bấm **Tạm dừng**, chờ rồi bấm **Tiếp tục**. Trước sửa, Kai dừng đúng nhưng camera vẫn tiến về vị trí nhân vật.
- **Mong đợi:** giữ nguyên vị trí và hướng nhìn của khung cuối đang chơi; đổi kích thước vẫn cập nhật phép chiếu. Khi tiếp tục, camera bám từ góc đã giữ. Nếu phòng mới chưa vẽ lần nào, vẫn dựng góc ban đầu ngay cả khi đã tạm dừng. Không đổi cảm ứng, bàn phím, va chạm, thời gian mô phỏng, animation hoặc VFX.
- **Đã kiểm:** nút **Tạm dừng**, sự kiện mất tiêu điểm và `pagehide`; HTML/Vite, mô phỏng thật và camera Three.js. Điểm nhận WebGL ghi vị trí, quaternion và tỷ lệ khung. Trên bản nối qua 23h: 26/38 trước, 38/38 sau; đã kiểm hai phòng, khung đầu sau bắt đầu, đổi kích thước khi dừng và tiếp tục.
- **Giới hạn:** không kiểm ảnh pixel, GPU, bàn phím/điện thoại hoặc người chơi thật. Không đổi trạng thái nghiệm thu G1.
