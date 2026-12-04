# ST-22-55 · Retiming Land trước plant

- **Trạng thái:** DRAFT / REVIEW ONLY — 97 kiểm độc lập đạt; chưa nghiệm thu nhịp/contact/gameplay/G1.
- **Phạm vi:** helper target-clock riêng, giữ requested fade/envelope và nguồn Fall đang chạy; không sửa GLB, runtime hoặc physics.
- [x] Fade 0,36 s giữ nguyên; Land clock chạy 0,5× tới fade end, rồi catch-up mượt về1× trong0,12 s.
- [x] Plant asset0,3 s đến ở elapsed0,51 s; Land END asset0,6 s đến ở elapsed0,81 s. Đánh đổi recovery muộn0,21 s được ghi rõ.
- [x] 32 preset retimed đạt bound sàn/giữ chân hữu hạn; tám baseline lỗi vẫn lưu để đối chiếu. Preset ngắn giữ pose chính xác.
- [x] Raw weighted FK/skinning, clock/inverse/event/incremental/clamp được review; toàn bộ29.024 dòng Worker được đối chiếu độc lập.
- [x] Preview466frame/12still×2panel khớp math, encoded timestamp và mẫu hình được kiểm.
- [ ] Duyệt nhịp chậm hơn, contact/support và interrupted transitions trước khi chọn policy runtime/G1.

[Bằng chứng và giới hạn](../qa/ST-22-55/README.md). Witness dip cũ xảy ra trước plant cũ; retiming trì hoãn đoạn tiếp cận, không chỉ dời nhãn event. Không ép floor, đổi vị trí root hoặc sửa model để đạt.

Tiếp nối: [ST-22-56](ST-22-56-unit-k-shoot-overlay.md) thử Shoot chen vào tay phải trong khi base retimed tiếp tục; clock/helper ST-22-55 và GLB giữ nguyên.
