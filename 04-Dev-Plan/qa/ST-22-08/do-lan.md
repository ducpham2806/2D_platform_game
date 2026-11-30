# ST-22-08 · Đo trận Thorna qua Wi-Fi

Từ `game/`, chạy `npm run build` rồi `node scripts/prototype3d-lan.mjs <IPv4-cua-may> 4190 --arena` trên máy chủ. Mở link phiên in ra trên điện thoại cùng Wi-Fi và xoay ngang. Chơi đến khi thấy vài đòn, mở **Tạm dừng → Kết quả đo**, chọn mức dễ đọc và bấm **Lưu kết quả**. Có thể chọn đòn khó đọc nhất và ghi thêm tình huống. Khi nhận thành công, máy chủ ghi một dòng vào tệp JSONL cục bộ được in lúc khởi động.

- **Tải** tính từ đầu điều hướng tới khung 3D sẵn sàng đầu tiên, gồm tải dữ liệu, model và dựng cảnh.
- **FPS** lấy từ khoảng cách giữa các khung trong lúc đang đánh, gồm trung bình, trung vị và tỷ lệ khung chậm hơn 33,3 ms. Chơi lại bắt đầu bộ mẫu FPS mới.
- **Báo đòn** lưu các đòn mà mô phỏng đã đi qua pha báo. Mức dễ đọc và đòn khó nhất lấy từ phản hồi của người chơi.

`node scripts/prototype3d-lan.mjs --check --arena` kiểm đường HTTP cục bộ, dữ liệu, các GLB và quyền gửi bằng mẫu tự sinh. Chromium cảm ứng giả lập đã mở trận, nhận báo Gai Quạt, gửi báo cáo HTTP 201, tải lại bản lưu và kiểm tách bản lưu giữa hai phòng. [Ảnh biểu mẫu trên Pixel 7 ngang giả lập](touch-03-bo-do-thorna.png).

Lượt đo trên điện thoại thật tạm hoãn khi chuyển sang làm asset Verdant.
