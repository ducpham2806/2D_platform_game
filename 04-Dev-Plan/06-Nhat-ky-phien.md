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

## 2026-11-30: ST-22-29, cây tầng thấp Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `eaa01de`.
- **Mục tiêu:** bổ sung kiểu lá và chiều cao cho các dải đất quanh nhà kính.
- **Đã làm:** dựng dương xỉ lá kép, bụi lá bản rộng và thảm lá. Xuất cùng nguồn Blender và GLB cảnh quan. Đặt mười cụm ngoài sàn đấu và lối kỹ thuật.
- **File chính:** `05-Assets/prototype-3d/build_verdant_understory.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm đỉnh GLB, ảnh Blender, Chromium, Pixel 7 ngang giả lập và phông dự phòng. [Ảnh và kết quả](qa/ST-22-29/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset dùng lại được cho nhà kính Verdant.

## 2026-11-30: ST-22-28, lối kỹ thuật phía đông Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `b508c08`.
- **Mục tiêu:** nối cụm sang chậu thành một lối kỹ thuật với các mô-đun dùng lại được.
- **Đã làm:** dựng tấm nền, lan can thấp và thùng vật tư rồi xuất cùng GLB cảnh quan. Ghép bốn tấm dọc vách đông và kê các đạo cụ lên mặt nền.
- **File chính:** `05-Assets/prototype-3d/build_verdant_walkway.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** đặt lan can ngoài mép nền và chừa khoảng mở cạnh xe đẩy. Giữ lối kỹ thuật trong lớp cảnh quan.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm GLB, góc chơi máy tính, Pixel 7 ngang giả lập, phông dự phòng và Trạm phản lực. [Ảnh và kết quả](qa/ST-22-28/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset dùng lại được cho nhà kính Verdant.

## 2026-11-30: ST-22-27, cụm sang chậu Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, từ `main` và `origin/main` tại `09a3b02`.
- **Mục tiêu:** bổ sung bộ đạo cụ tái sử dụng cho lối kỹ thuật nhà kính.
- **Đã làm:** dựng bàn sang chậu, kệ ba tầng và xe đẩy cây non. Ghép vào nguồn Blender, GLB và dữ liệu cảnh quan của trận Verdant.
- **File chính:** `05-Assets/prototype-3d/build_verdant_nursery.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** đặt cả cụm ngoài vách đông, dùng chiều cao thấp hơn cửa kỹ thuật và để trống sàn đấu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm GLB, góc chơi Chromium, Pixel 7 ngang giả lập và cảnh quan dự phòng. [Ảnh và kết quả](qa/ST-22-27/README.md).
- **Còn lại:** bỏ lượt đo tải, FPS theo yêu cầu. G1 vẫn theo cổng Prototype.
- **Tiếp theo:** tiếp tục asset có thể dùng lại ở các khu vực nhà kính Verdant.
