# ST-22-53 · Land Unit-K: pha giữ target chân

- **Trạng thái:** DRAFT / REVIEW ONLY — 1.047 kiểm core độc lập đạt; chưa nghiệm thu mỹ thuật/contact/gameplay/G1.
- **Phạm vi:** thay riêng Land trên bản sao thư viện 11 clip, giữ Land cũ trên nguồn và mười clip khác nguyên vẹn.
- [x] Land 0,6 s, mốc plant packed 0,30000001192092896 s; 39 TRS / 13 joints / 129 knots, root identity.
- [x] Recenter chân khi còn trên không; sau mốc giữ target ankle XYZ/world foot quaternion trong lúc pelvis đứng dậy.
- [x] Kiểm độc lập 641 pose sau mốc / 600 đỉnh chân: drift tối đa 1,370681 µm, dưới bound kỹ thuật hữu hạn 0,1 mm.
- [x] Giữ source BIN/accessors/static/mesh/skin và mười raw clip; builder solverless tái lập đúng SHA, tám case build/reject.
- [x] Preview 680 frame / 12 still đối chiếu FK/skinning, encoded timestamp và mẫu ảnh được kiểm độc lập.
- [ ] Duyệt nhịp thu chân nhanh hơn, mỹ thuật, moving-source blend, contact/support và dùng trong gameplay.

[Bằng chứng và giới hạn](../qa/ST-22-53/README.md). Net XZ toàn clip vẫn khoảng 94,671 / 212,881 mm; thay đổi nằm ở thời điểm recenter và pha giữ chân. Không có world gravity hoặc contact controller mới; Kai runtime giữ nguyên.

Tiếp nối: [ST-22-54](ST-22-54-unit-k-moving-blend.md) kiểm source vẫn chạy bằng helper riêng; source Land plant này giữ nguyên.
