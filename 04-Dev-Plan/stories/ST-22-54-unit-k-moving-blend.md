# ST-22-54 · Fall đang chạy → Land: blend review

- **Trạng thái:** DRAFT / REVIEW ONLY — implementation được kiểm; tám ca fade dài NEEDS WORK, chưa nghiệm thu contact/mỹ thuật/gameplay/G1.
- **Phạm vi:** helper browser/CLI và preview linear/quintic trên GLB Land plant có sẵn; không tạo model mới hoặc đổi runtime.
- [x] Fall tiếp tục chạy, Land chạy rồi clamp; không pause nguồn, không warp. Manual effective-weight schedules có recipe đóng băng.
- [x] Kiểm 32 cấu hình / 13.088 mẫu: 24 fade ngắn đạt bound hữu hạn, tám fade 0,36 s còn source qua plant và xuyên sàn.
- [x] Review độc lập 108 kiểm, raw weighted FK/skinning, native Float32 fade và seek/incremental; toàn bộ CSV Worker được đối chiếu.
- [x] Đo seam bằng secant ở ba bước thời gian; ghi rõ quintic có tốc độ thay weight giữa fade cao hơn, không nhận world C1 hoặc tốt hơn mọi mặt.
- [x] 392 frame / 12 still × hai panel khớp weighted FK/skinning; encoded/PTS và mẫu hình đã review cho preset mặc định.
- [ ] Xử lý/loại các ca overlap plant khỏi phương án dùng; duyệt nhịp, interrupted transitions và context gameplay trước runtime/G1.

[Bằng chứng và giới hạn](../qa/ST-22-54/README.md). Hai panel dùng cùng source, clocks và camera; trái linear, phải quintic. Source GLB và năm GLB runtime giữ nguyên.

Tiếp nối: [ST-22-55](ST-22-55-unit-k-retimed-blend.md) thêm clock target riêng để xử lý tám ca dài trong dải thử; baseline/helper ST-22-54 này giữ nguyên, không xóa kết quả NEEDS WORK.
