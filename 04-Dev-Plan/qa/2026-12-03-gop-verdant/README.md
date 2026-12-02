# Rà nhánh và tích hợp Verdant ngày 03/12/2026

Đã kiểm 15 nhánh GitHub gồm main, 6 nhánh local gồm main, 16 đầu PR và 2 worktree trong Cloud. Tại lúc fetch, GitHub main ở `68540f8` và đã chứa QB-93. Đầu `d63e18f` của `codex/verdant-nursery-assets` cũng là đầu PR #16, với 11 commit chưa có trên main. Worktree thử G1 trỏ vào commit đã có trên main.

## Cách xử lý xung đột

- Gộp PR #16 bằng commit hai cha. Hợp nhất nguồn Blender và cấu hình rồi xuất lại cảnh quan bằng Blender 4.3.2. Giữ bộ máng cáp, tủ nối và giá đỡ của main cùng toàn bộ module của nhánh Verdant.
- [Đối chiếu hình học](geometry-compare.json) ghi 52 module, 62 node, 14.812 tam giác và 973.632 byte. Tất cả node từ nhánh Verdant khớp về biến đổi, hình học và vật liệu. So với main, thay đổi có chủ đích trên node cũ là ô mái chuyển sang cấu trúc bản lề động của PR #16.
- Gộp vị trí cảnh quan theo dữ liệu, bỏ bản đặt nền trùng, tách cụm soi mẫu khỏi tuyến máng cáp và kê trên nền liền kề. Cụm soi mẫu dịch 2,05 m sang đông và có khoảng hở tối thiểu 0,455 m với giá đỡ cáp. Tổng cộng 143 vị trí cho 52 module. Cổng asset đối chiếu manifest mới với danh sách module của trình nạp và pivot của GLB.
- Đổi mã ba Story bị trùng trên nhánh gốc. Vách nhà kính 31 → 41, giàn ươm 32 → 42, bồn hoa 33 → 43. Mã 31–33 của main tiếp tục trỏ đến Kai, bộ bảo trì và cổng asset. Mái che và biển lối kỹ thuật là ST-22-44.
- Nhánh Verdant có cập nhật cảnh quan. Kai trên hai đầu nhánh cùng checksum với mẫu prototype đã ghi trong ST-22-31, vẫn chờ nguồn thân gọn/giáp xanh.

## Kết quả kiểm

877 test, 17 test cổng asset, 5/5 GLB, lint, format, build, docs-check và kiểm LAN loopback hai phòng đạt. Các ảnh trong QA thuộc ST-22-34…43 ghi lại bản nhánh gốc. Kết quả dưới đây dùng bản build tổng hợp.

- [Reviewer Chromium 3/3](report.json). Trạm Verdant trên [PC](pc-thorna-telegraph.png) và [Pixel 7 ngang giả lập](touch-thorna-telegraph.png) nạp đúng GLB, chạy hai quạt và năm lá sách, giữ báo đòn Gai Quạt rõ trên sàn, tạm dừng và đặt lại góc khi chơi lại. Điều khiển [xoay dọc](touch-thorna-portrait.png) giữ trận tạm dừng và giữ bản nháp báo cáo. Lỗi [GLB trả 404](thorna-missing-scenery-telegraph.png) vẫn vào trận dùng cảnh dự phòng.
- [Bảng mẫu Blender](blender-module-sheet.png) cho thấy nhóm mô-đun hai nhánh. Mái che và biển lối vào được xác nhận có node và vị trí đặt. [Báo cáo cổng asset](asset-report.json).
- Để kiểm lại, chạy `npm run build` trong `game/`, mở `/?arena=thorna&q=low&measure=1&debug=1`, vào trận, chờ báo Gai Quạt rồi thử tạm dừng, tiếp tục và chơi lại. Kiểm ở PC và Pixel 7 giả lập. Ở màn tạm dừng mở Kết quả đo, điền ghi chú, xoay dọc rồi ngang. G1 và số đo máy thật vẫn chờ lượt kiểm.

[Smoke 8/8](smoke-report.json) trên cùng bản build cho cả hai phòng ở PC và cảm ứng giả lập, chế độ thường và khối xám.
