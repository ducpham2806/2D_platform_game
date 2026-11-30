# Nền tảng, đầu vào, Kai và chiến đấu 3D

[ADR-003](../../../04-Dev-Plan/adr/ADR-003-platformer-3d-threejs.md) quy định trục, camera và pipeline. [Cấu hình Trạm phản lực](../../../03-Data/prototype3d.json) lưu tốc độ chạy và lướt, trọng lực, coyote time, jump buffer, thể tích Kai, hướng ngắm và thời gian phát đạn.

- **Điều khiển:** bàn phím và cảm ứng tạo hướng di chuyển X/Z theo camera. Nhảy theo Y, lướt theo hướng đi và bắn theo hướng đang nhìn. Nút game ở lớp HTML. Khi tạm dừng hoặc chuyển trạng thái, xóa đầu vào giữ và dừng đồng hồ mô phỏng.
- **Đọc địa hình:** dùng camera 3/4, bóng chân và mép bục để đọc khoảng cách. Kiểm mặt đáp và thể tích bằng chế độ khối xám.
- **Trận chiến dịch:** vẫn dùng luật vũ khí, điểm yếu, ứng xử khi nạp, quyền điều khiển khi mở bảng và quy tắc biên trong [GDD](../../../01-GDD/01-GDD-chinh.md) và [QB](../../../01-GDD/17-Quy-tac-bien.md). Kiểm lại khoảng né, tầm đạn, ngắm và vướng hình khi tích hợp đấu trường 3D.
