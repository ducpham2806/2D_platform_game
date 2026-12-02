# ST-22-32 · Bộ bảo trì Verdant

Nguồn nền `4f16cfc`; kiểm cây làm việc OWR ngày 02/12/2026 bằng Three.js r170, Node 24, Chromium hệ thống, Blender 4.3.2. Bản Kai chỉnh sai mẫu đã loại; tất cả ảnh Reviewer này dùng Kai prototype cũ, không phải nghiệm thu nhân vật cuối.

## Kết quả

**PASS — kỹ thuật:** thêm CableTray/JunctionCabinet/ServiceSupport; 1.132 tam giác, 64.200 byte tăng thêm. Gói tổng 8.396 tam giác, 554.968 byte. 28 node cũ giữ hình học, hierarchy, transform và vật liệu; pivot bơm/van/cửa giữ nguyên. Nguồn mới kín/manifold, không mặt suy biến, scale chuẩn; không texture/material mới. [Số liệu Worker](technical-report.json), [kiểm độc lập](reviewer-geometry-report.json), [nguồn Blender](source-report.json), [render họ đạo cụ](maintenance-modules.png).

**PASS — trong game:** Reviewer dùng bàn phím và cảm ứng thật của Chromium đưa Kai sang mép đông nam, quan sát ở PC 960×576 CSS px và Pixel 7 ngang giả lập. Máng/giá đỡ nằm ngoài sàn đấu; vùng báo Dây Quất vẫn đọc được. Các giá đỡ kê đúng cao độ yên 0,72 m, hai đoạn máng nối tiếp theo Z; tủ đặt trên lối kỹ thuật. [PC](pc-maintenance-warning.png), [cảm ứng](touch-maintenance-warning.png), [trọn tủ từ góc chơi thường](pc-maintenance-cabinet.png). Không lỗi JavaScript/HTTP hoặc fallback bất ngờ trong lượt bình thường.

**PASS — đường dự phòng:** chủ động trả 404 cho GLB scenery và riêng GLB kit; cả hai trường hợp mở phòng, chơi, tạm dừng và thử lại được, không lỗi JavaScript. Cảnh báo fallback/404 trong hai ca này là chủ ý. [Scenery lỗi](fallback-verdant-scenery.glb.png), [kit lỗi](fallback-verdant-kit.glb.png), [báo cáo runtime](reviewer-runtime-report.json).

Test game 858/858, lint, format, build và docs-check được Orchestrator chạy; smoke độc lập 8/8 theo ST-21-02. Không có thay đổi vật lý, đòn boss, âm thanh hoặc bản tập Verdant khóa checksum.

## Chạy lại

Lệnh DCC/kiểm và hợp đồng từng module: [bàn giao Worker](worker-handoff.md). Chạy build + `npm run smoke` trong `game/`. Cấu hình đặt cảnh nằm trong trường scenery của dữ liệu phòng; nguồn/hình runtime được ghi hash trong `stamp.txt`.

Reviewed by: **studio_reviewer**, kiểm độc lập theo OWR. **NOT VERIFIED:** máy thật, FPS, cảm giác người chơi, duyệt art cuối và G1/G2/G3.
