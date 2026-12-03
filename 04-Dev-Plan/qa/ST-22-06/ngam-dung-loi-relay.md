# ST-22-06 · Tín hiệu chữ khi ngắm lõi relay

- Ở Trạm phản lực, tới checkpoint đầu và quay mặt lệch lõi hổ phách: mục tiêu **Bắn lõi màu hổ phách** vẫn nhắc hướng Kai về lõi. Đưa hướng ngắm vào vùng bắt mục tiêu: nhắc **Đã ngắm đúng lõi. Bấm Bắn để mở cổng.** Quay đi trả lời nhắc cũ. Câu nhắc theo đúng điều kiện mà viền lõi 3D dùng, không phụ thuộc người chơi nhận ra màu sáng.
- Bấm J khi khóa: đạn và điều kiện mở cổng giữ nguyên; HUD chuyển sang **Lên sàn trên** khi đạn thực sự tới. Tạm dừng ẩn HUD nhưng không đổi khóa của mô phỏng; chơi lại không giữ khóa cũ. Dòng này không phải vùng đọc tự động, không đổi thông báo checkpoint hay mở cổng.
- Kiểm điểm vào HTML/Vite với DOM giả lập, mô phỏng và Three thật ở GLB gốc/khối xám. Đặt nhân vật ở sàn tiếp cận để kiểm hẹp, sau đó chạm đất để ghi checkpoint bằng mô phỏng và dùng phím W/S/J thật qua DOM. Kiểm cả việc không ghi DOM lặp khi ngắm ổn định. Nền exact và carry cùng 26/32 → 32/32. Không thay cấu hình phòng, hình, vật lý hay Verdant.
- Chưa chụp khung game vì chưa có trình duyệt và bộ vẽ native ở phiên kiểm này. Không xác nhận GPU, thiết bị, trình đọc màn hình thật hay cổng G1.
