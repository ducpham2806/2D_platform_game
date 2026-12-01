# Nhật ký phiên làm việc

Quy tắc bắt buộc (xem `CLAUDE.md`): cuối mỗi phiên thêm một mục mới lên **đầu** danh sách bên dưới.

Để giảm token đầu phiên:

- File này chỉ giữ **tối đa 3 mục mới nhất**. Khi thêm mục mới mà vượt 3, chuyển mục cũ nhất lên đầu `04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md` (không sửa nội dung).
- Mỗi mục ngắn gọn, khoảng 15 dòng: chi tiết kỹ thuật thuộc về commit và `game/CONTEXT.md`, không chép lại ở đây.
- Mục "Tiếp theo" của mục mới nhất là nơi phiên sau bắt đầu.

Mẫu:

```
## YYYY-MM-DD: <tiêu đề ngắn>
- Nhánh / commit:
- Mục tiêu:
- Đã làm:
- File chính:
- Quyết định:
- Lỗi tìm thấy / đã sửa:
- Kiểm tra: test, lint, format, build, chạy thử
- Còn dở / chưa làm:
- Tiếp theo:
```

---

## 2026-12-01: ST-22-32, giàn ươm treo Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `8d9790e`.
- **Mục tiêu:** bổ sung chi tiết ươm cây ở lớp giữa của nhà kính.
- **Đã làm:** dựng ray treo, đèn ươm và giỏ lá rủ trong Blender. Xuất ba mô-đun cùng GLB cảnh quan và lắp trên hai khung sau, một khung tây.
- **File chính:** `05-Assets/prototype-3d/build_verdant_grow_station.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** đặt giỏ lệch đèn dọc ray. Dùng mặt tán quang phát sáng dịu trong vật liệu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp Blender, góc chơi Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](qa/ST-22-32/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-31, bộ vách nhà kính Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `6cc38d3`.
- **Mục tiêu:** bổ sung chiều sâu cho vách dưới và giữ các khoảng nhìn qua dây leo.
- **Đã làm:** dựng ô kính hé, tấm chân vách và giằng chéo. Xuất cùng nguồn Blender và GLB cảnh quan. Lắp tám điểm ở hai khung sau và một khung tây.
- **File chính:** `05-Assets/prototype-3d/build_verdant_wall.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** kính cố định trên hai ray. Giữ các ô khác hở để lộ tán cây.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, góc chơi Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](qa/ST-22-31/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-11-30: Tích hợp bốn bộ asset Verdant vào main

- **Nhánh:** `main`, fast-forward từ `09a3b02` qua `a7e720f` của `codex/verdant-nursery-assets`.
- **Đã làm:** tích hợp ST-22-27 đến ST-22-30, gồm cụm sang chậu, lối kỹ thuật, cây tầng thấp và mái sau. Hai worktree phát triển đều sạch trước khi tích hợp.
- **Quyết định:** giữ hai nhánh GitHub của bản 2D làm nguồn tham chiếu. Phần còn dùng được của PR #9 đi theo [EP-21](stories/EP-21-chuyen-PR9.md).
- **Kiểm:** 858 test, lint, format, build gồm kiểm kiểu và docs-check đạt. Chromium mở Trạm phản lực, vào trận Thorna và kiểm cảnh quan dự phòng. Pixel 7 ngang giả lập vào trận và thấy tín hiệu báo đòn.
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu. Quyết định G1 vẫn theo [cổng Prototype](05-Cong-Prototype.md).
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant 3D.
