# ST-22-07a · Kiểm biểu mẫu phản hồi G1

Reviewer kiểm bản build `7b9f1e5` bằng Playwright và Chromium 156 trên PC và Pixel 7 ngang giả lập. [Báo cáo, hash nguồn và build](review-report.json), [ảnh biểu mẫu](station-roundtrip-feedback.png).

- Trạm phản lực lưu đủ năm trường tùy chọn, khôi phục sau tải lại và sao chép JSON. Phím P trong ghi chú và Esc không làm trận tiếp tục.
- Máy chủ LAN chạy trên loopback trả 201, ghi một dòng cho lần gửi lại cùng nội dung và mã. Sửa một câu trả lời tạo mã khác.
- Bản v1 cũ mở được với các câu mới để trống. Lưu lại nội dung cũ giữ nguyên JSON/mã gửi. Phòng Thorna ẩn, vô hiệu hóa và không xuất các trường riêng của Trạm phản lực.

Để kiểm lại, chạy `npm run build` và `node scripts/prototype3d-lan.mjs --check` trong `game/`. Dùng phiên LAN mới theo [ST-22-07](../ST-22-07/README.md), mở **Kết quả đo** khi tạm dừng, điền và lưu, rồi tải lại cùng URL và chọn **Kết quả đã lưu**. Dữ liệu trong bằng chứng là dữ liệu kiểm thử cục bộ. [Tiêu chí chơi thử G1](../../05-Cong-Prototype.md).
