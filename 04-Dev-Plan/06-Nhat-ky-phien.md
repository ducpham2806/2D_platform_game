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

## 2026-12-01: ST-22-39, giàn dây leo Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `643dc74`.
- **Mục tiêu:** bổ sung lớp cây leo độc lập ngoài khu sang chậu.
- **Đã làm:** dựng bồn, giàn ô vuông và hai nhánh dây leo mang quả non. Xuất Blender và GLB rồi ghép hai bộ ở mép ngoài lối kỹ thuật phía đông.
- **File chính:** `05-Assets/prototype-3d/build_verdant_trellis.py`, `verdant-scenery.blend`, `verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** dùng hai tỉ lệ và đặt giàn hơi chéo để thấy mặt khung từ trong trận. Chừa khoảng hở giữa bồn và lối kỹ thuật.
- **Kiểm:** 860 test, lint, format, build và docs-check đạt. Kiểm gốc lắp hai tỉ lệ, Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](qa/ST-22-39/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-38, trạm soi mẫu cây Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `2215ffd`.
- **Mục tiêu:** bổ sung trạm kiểm mẫu bên cạnh khu sang chậu.
- **Đã làm:** dựng bàn, kính soi với lam mẫu lá và khay bốn ngăn chứa hạt. Xuất Blender và GLB, đặt ở cuối lối kỹ thuật phía đông.
- **File chính:** `05-Assets/prototype-3d/build_verdant_inspection.py`, `verdant-scenery.blend`, `verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** nối một tấm nền có sẵn và kê trạm ngoài sàn đấu. Dùng góc chơi gần mép đông nam để thấy trọn trạm.
- **Kiểm:** 860 test, lint, format, build và docs-check đạt. Kiểm chân bàn, cao độ các đạo cụ, Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](qa/ST-22-38/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-37, hoạt ảnh lá sách trên mái Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `5457a0b`.
- **Mục tiêu:** cho ô thông gió trên mái mở khi bắt đầu trận.
- **Đã làm:** dựng năm lá sách và pát bản lề theo dốc mái. Điều khiển góc mở bằng đồng hồ trận. Nâng bản lề khi kiểm khoảng hở với xà.
- **File chính:** `05-Assets/prototype-3d/build_verdant_roof.py`, `verdant-scenery.glb`, `game/src/prototype3d/verdant-climate.ts` và `03-Data/thorna-arena.json`.
- **Quyết định:** mở tới 42° trong 2,6 giây. Tạm dừng giữ góc hiện tại, chơi lại bắt đầu từ tư thế đóng. GLB cũ hiển thị ô mái tĩnh.
- **Kiểm:** 860 test, lint, format, build và docs-check đạt. Kiểm điểm trục, khoảng hở đến 60°, Chromium, Pixel 7 ngang giả lập, GLB cũ và phông dự phòng. [Video và ảnh](qa/ST-22-37/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.
