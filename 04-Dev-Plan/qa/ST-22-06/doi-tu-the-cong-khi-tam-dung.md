# ST-22-06 · Giữ hình cổng Trạm phản lực khi tạm dừng

- Ở Trạm phản lực, bắn lõi hổ phách để mở cổng rồi bấm **Tạm dừng** ngay khi cánh cổng đang nâng. Cánh cổng, lõi, vòng checkpoint và vòng báo đáp đứng yên. Không có bước mô phỏng mới khi tạm dừng.
- Bấm **Tiếp tục**: cánh cổng nâng tiếp từ chỗ dừng, không nhảy theo khoảng thời gian đã chờ. Vòng chỉ dẫn vẫn chạy trong màn xem trước và khi chơi; **Chơi lại** đưa cổng về thế khóa từ khung đầu, kể cả dừng ngay sau thao tác.
- Điểm vào: HTML thật và Vite, cấu hình thật, DOM J để viên đạn chạm lõi; chạy GLB và khối xám. Đặt Kai ở bục tiếp cận để cô lập tình huống giữa lúc cổng đang nâng. Đọc trực tiếp đối tượng cảnh Three.js với đầu nhận renderer không vẽ.
- Không thay relay, đường đi, va chạm, âm thanh, hình của Kai hay hiệu ứng Verdant. Bản vá trên main có phần bảo vệ mốc tiếp tục và đưa hình khóa về ngay khi chơi lại, vốn có ở bản nối.
- Chưa chụp ảnh GPU, kiểm hiển thị gốc, thiết bị thật hoặc cổng G1. Có thể chạy lại trace cục bộ để so tư thế trước và sau khi dừng; không xem trace là bằng chứng thị giác.
