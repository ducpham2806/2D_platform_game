# ST-22-47 · Bản sao thử chỉnh đế chân Unit-K

- **Trạng thái:** DRAFT / REVIEW ONLY — đạt kiểm kỹ thuật cho hai cặp clip/chân; chưa duyệt chất lượng chuyển động hoặc runtime.
- **Phạm vi:** Pose_Check chân trái và Jump chân phải của thư viện phục hồi ST-22-46. Chỉ sửa rotation Thigh/Shin/Foot trên bản sao; không thay model gốc, gameplay hoặc cổng G1.
- [x] Dựng IK hai đoạn, giữ chiều dài chân và hướng bàn chân world; lưu mã tái lập/checksum.
- [x] Giữ nguyên mesh/bind/hierarchy, translation/scale, sáu clip khác và mọi endpoint.
- [x] Kiểm đế chân ở 1.920 Hz cộng key; hai cặp đạt ngưỡng lấy mẫu ≥ −0,1 mm.
- [x] Reviewer độc lập kiểm dữ liệu và sáu ảnh trước/sau; chấp nhận lưu study nháp.
- [x] Đăng ký bản sao và ảnh trên canvas OhMyGame; kiểm game, native và MCP.
- [x] Tạo preview đầy đủ clip và audit vận tốc ở [ST-22-48](ST-22-48-unit-k-temporal-review.md); có advisory về góc gãy/đầu-cuối clip.
- [ ] Chỉnh profile và duyệt nhịp/contact/blend trong bối cảnh sử dụng.
- [ ] Xử lý riêng các dip nội suy còn có trong Run/Dash/DashToIdle/AirLand; chưa được sửa trong lát cắt này.

[Bằng chứng, cách tái lập và giới hạn](../qa/ST-22-47/README.md). Không có generation Tripo mới; chưa bổ sung Fall/Land/Shoot hoặc nghiệm thu model theo concept.
