# ADR-003 · Action-platformer 3D với Three.js

- **Trạng thái:** Đã chốt hướng sản phẩm theo quyết định của chủ dự án ngày 30/11/2026.
- **Phạm vi:** Điều khiển, camera, va chạm, bố trí màn, chiến đấu, asset và nghiệm thu trong không gian 3D.

## Quyết định

- Kai chạy theo mặt phẳng X/Z và dùng trục Y để nhảy, rơi và đáp. Hướng di chuyển lấy theo góc camera. Camera phối cảnh bám góc 3/4 trong Trạm phản lực.
- Three.js vẽ cảnh. Luật chạy, nhảy, lướt, bắn, kiểm điểm đáp và checkpoint thuộc mô phỏng. Một bước mô phỏng dùng chung cho bàn phím và cần cảm ứng.
- Tạo tuyến bằng hình khối và thể tích va chạm trước. Mỗi bục có vị trí, độ rộng và chiều sâu. Đặt vật thể và vùng tương tác trong không gian, giữ mặt đáp và vùng báo đòn dễ nhận ra ở góc chơi.
- Dùng Blender cho nguồn chỉnh sửa và GLB cho bản chạy. Mô hình và rig đi theo quy ước +Y lên, +Z hướng mặt và gốc chân tại Y=0 cho nhân vật. Xem [pipeline và manifest asset](../../05-Assets/prototype-3d/README.md).
- Cốt truyện, danh sách vũ khí, quy tắc phần thưởng, RPG và khả năng tiếp cận lấy từ [GDD](../../01-GDD/01-GDD-chinh.md). Thông số phụ thuộc bố cục, camera, tầm ngắm hoặc tốc độ cần kiểm lại trong phòng 3D trước khi chốt.

## Mốc và nghiệm thu

Trạm phản lực là điểm vào thử điều khiển và đọc điểm đáp. Bản tập Verdant 3D dùng để kiểm tuyến và phòng boss trong gói QA riêng. Tiến độ tích hợp chiến dịch theo dõi tại [EP-22](../stories/EP-22-platformer-3d.md). Quy trình thiết bị thật ở [ST-22-07](../qa/ST-22-07/README.md).
