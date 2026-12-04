# ST-22-48 · Review nhịp chuyển động Unit-K

- **Trạng thái:** REVIEW HOÀN TẤT CÓ ADVISORY — bản sao IK vẫn DRAFT, cần chỉnh quỹ đạo/nhịp trước khi dùng vào animation gameplay.
- **Phạm vi:** xem và đo Pose_Check trái / Jump phải của ST-22-47, giữ nguyên cả GLB nguồn và bản sao; không thêm gameplay hoặc vượt G1.
- [x] Tạo video so sánh đầy đủ clip ở tốc độ 1× / 0,25×, góc 3/4, ngang và sau; giữ endpoint thay vì lặp ngầm.
- [x] Đo vận tốc khớp và ankle qua Three r170, kiểm góc gãy vận tốc tại key; phân biệt với gián đoạn tư thế.
- [x] Reviewer độc lập kiểm số liệu, mapping thời gian/video và chuỗi ảnh ở takeoff, kích hoạt/nhả contact, endpoint.
- [x] Có trang review local với nút chọn đoạn video, biểu đồ, mã tái lập và bằng chứng trên canvas OhMyGame.
- [ ] Chỉnh profile IK/quỹ đạo và kiểm lại clearance, hướng bàn chân, chiều dài chân, endpoint và vận tốc.
- [ ] Duyệt animation theo thời gian thực với người làm mỹ thuật, contact/blend/gameplay; các clip nguồn khác còn dip nội suy.

[Bằng chứng và giới hạn](../qa/ST-22-48/README.md). Đạt kiểm kỹ thuật/media không đồng nghĩa animation đạt mỹ thuật hoặc sẵn sàng runtime. Chưa có Tripo mới hoặc đúng Fall/Land/Shoot.

Đã có [bản sao làm mượt ST-22-49](ST-22-49-unit-k-smooth-contact.md), kiểm kỹ thuật đạt với đánh đổi góc/XZ đã ghi rõ; chưa nghiệm thu mỹ thuật/blend. Bản IK v1 và review này giữ nguyên để đối chiếu.
