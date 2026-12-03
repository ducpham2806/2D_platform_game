# ST-22-07/08 · Mốc FPS sau khi vào sân 3D

- **Tái hiện:** từ trang thật của Trạm phản lực hoặc Verdant với `measure=1`, Bắt đầu tại mốc 1.000 ms. Dùng dấu thời gian khung lần lượt 980, 1.008 và 1.024 ms. Tạm dừng, mở **Kết quả đo** và lưu. Trước sửa, phiếu tính hai khoảng cộng 44 ms; sau sửa, chỉ tính một khoảng 16 ms.
- **Tiếp tục và Chơi lại:** chỉ khung hợp lệ đầu tiên đặt mốc. Khung hợp lệ kế tiếp mới tạo mẫu. **Tiếp tục** giữ số đã đo, **Chơi lại** bắt đầu từ 0. Khung trùng hoặc đến sai thứ tự giữa lượt không tăng số mẫu, không lùi mốc. Thời gian tải ban đầu và phiếu V1 vẫn giữ hợp đồng cũ.
- **Đối chứng:** 16/48 → 48/48 ở mỗi nền main và nền nối, với cả hai phòng và cả GLB/khối xám. Ca gồm khung hợp lệ đi ngay sau thao tác, nhịp bình thường, trung bình, tỷ lệ khung chậm và bản xuất JSON qua biểu mẫu thật.
- **Giới hạn:** HTML/Vite, đồng hồ/DOM và điểm nhận WebGL giả lập; không đo hiệu năng thực. Không đổi dữ liệu, phép tính mô phỏng, camera, asset, hoạt ảnh, VFX hay cổng QA. Chưa có thiết bị hoặc người chơi thật.
