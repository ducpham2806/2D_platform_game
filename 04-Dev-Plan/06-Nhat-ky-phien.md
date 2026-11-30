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

## 2026-11-30: Tích hợp bốn bộ asset Verdant vào main

- **Nhánh:** `main`, fast-forward từ `09a3b02` qua `a7e720f` của `codex/verdant-nursery-assets`.
- **Đã làm:** tích hợp ST-22-27 đến ST-22-30, gồm cụm sang chậu, lối kỹ thuật, cây tầng thấp và mái sau. Hai worktree phát triển đều sạch trước khi tích hợp.
- **Quyết định:** giữ hai nhánh GitHub của bản 2D làm nguồn tham chiếu. Phần còn dùng được của PR #9 đi theo [EP-21](stories/EP-21-chuyen-PR9.md).
- **Kiểm:** 858 test, lint, format, build gồm kiểm kiểu và docs-check đạt. Chromium mở Trạm phản lực, vào trận Thorna và kiểm cảnh quan dự phòng. Pixel 7 ngang giả lập vào trận và thấy tín hiệu báo đòn.
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu. Quyết định G1 vẫn theo [cổng Prototype](05-Cong-Prototype.md).
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant 3D.

## 2026-11-30: ST-22-30, bộ mái sau Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `c935bdb`.
- **Mục tiêu:** bổ sung chiều sâu cho hàng khung phía sau nhà kính.
- **Đã làm:** dựng xà nối, kính mờ và ô lá sách. Xuất cùng nguồn Blender và GLB cảnh quan rồi lắp ở ba khung sau.
- **File chính:** `05-Assets/prototype-3d/build_verdant_roof.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** dùng kính thưa ở hai khung ngoài, ô lá sách ở khung giữa.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, kính GLB, ảnh Blender, Chromium, Pixel 7 ngang giả lập và phông dự phòng. [Ảnh và kết quả](qa/ST-22-30/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng ở các khu nhà kính Verdant.

## 2026-11-30: ST-22-29, cây tầng thấp Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `eaa01de`.
- **Mục tiêu:** bổ sung kiểu lá và chiều cao cho các dải đất quanh nhà kính.
- **Đã làm:** dựng dương xỉ lá kép, bụi lá bản rộng và thảm lá. Xuất cùng nguồn Blender và GLB cảnh quan. Đặt mười cụm ngoài sàn đấu và lối kỹ thuật.
- **File chính:** `05-Assets/prototype-3d/build_verdant_understory.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm đỉnh GLB, ảnh Blender, Chromium, Pixel 7 ngang giả lập và phông dự phòng. [Ảnh và kết quả](qa/ST-22-29/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset dùng lại được cho nhà kính Verdant.
