# ST-22-06/08 · Vòng báo đáp ở mép sàn 3D

- Dùng điểm vào HTML/Vite thật. Khởi tạo cut kiểm chính xác ngay trên mép đường chạy Trạm phản lực và bục phía tây Verdant; không sửa dữ liệu phòng, thay mô phỏng hoặc thay scene Three.js.
- Đặt tâm Kai ngoài mặt sàn 0,08 đơn vị trên từng trục, trong vùng chồng mép sẵn có. Trước bước hạ chân, vòng và bóng lấy đúng mặt trên. Khi chân đã chạm, vòng biến mất còn bóng bám mặt sàn. Tâm vòng và bóng được chặn ở mép, không đặt ngoài sàn.
- Khi tâm ngoài 0,19, là khoảng không ở đường chạy và sàn thấp ở Verdant, không hiện vòng tại mặt cao. Mặt ở trên đầu không làm vòng hiện ở sai độ cao. Khi đang hồi sinh vẫn ẩn cả hai.
- 20/20 cả hai nền, mã cũ 12/20. Đối chứng không chặn tâm ở mép cũng 12/20. Kiểm hồi quy thử tuyến chính với phép hỗ trợ và vật lý cũ.
- JSDOM và Three.js dùng đầu ra GPU giả; đọc trạng thái mesh thực, không so pixel hoặc góc nhìn bằng mắt. Chưa kiểm WebGL, điện thoại, người chơi, hiệu suất hay cổng G1.
