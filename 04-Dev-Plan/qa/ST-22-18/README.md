# ST-22-18 · Bọt, mực nước và âm thanh bể Verdant

Ngày 30/11/2026, bản build 3D của nhánh `codex/asset-thorna-3d`.

- Chromium trên Mac mở trận và hiển thị dòng nước, gợn và bọt trong bể. Mực nước dao động ±0,065 m theo chu kỳ 3,6 giây. [Ảnh cận cảnh](be-verdant-trong-tran.png).
- Trước khi bắt đầu, trình duyệt chưa tạo bộ trộn. Khi vào trận, bể có nguồn âm lặp tại điểm nước rơi và bộ trộn có tín hiệu. Tạm dừng ngắt âm và giữ thời gian trận. Chơi lại bật tiếng và đưa đồng hồ trận về đầu. [Video cận cảnh có tiếng của game](be-verdant-co-tieng.webm).
- Chromium giả lập Pixel 7 ngang mở được Thorna ở `q=low` và Trạm phản lực từ trang gốc. Thorna hiện vùng báo đòn đầu tiên. Đây là lượt giả lập trên Mac.
- Bản chính đạt 848 test, lint, format, build, docs-check và kiểm bộ nhận LAN cục bộ ở cả hai phòng. Gói Verdant độc lập đạt 219 test, TypeScript strict và checksum bản build.

Lượt điện thoại thật và nghiệm thu G1 vẫn chờ theo kế hoạch của dự án.
