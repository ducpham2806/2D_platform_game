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

## 2026-12-01: ST-22-36, hoạt ảnh quạt tuần hoàn Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `a6bc3ac`.
- **Mục tiêu:** làm hai quạt tuần hoàn chuyển động trong đấu trường Thorna.
- **Đã làm:** tách cánh và tâm `CirculationRotor` trong Blender, xuất GLB và điều khiển góc theo đồng hồ trận. Lồng quạt đứng yên.
- **File chính:** `05-Assets/prototype-3d/build_verdant_climate.py`, `verdant-scenery.glb`, `game/src/prototype3d/verdant-climate.ts` và `03-Data/thorna-arena.json`.
- **Quyết định:** quạt tăng tốc trong 0,9 giây, giữ góc khi tạm dừng và về tư thế đầu khi chơi lại. GLB thiếu trục vẫn dùng quạt tĩnh.
- **Kiểm:** 859 test, lint, format, build và docs-check đạt. So điểm trục và hình học GLB. Kiểm vòng đời quạt trong Chromium, màn ngang Pixel 7 giả lập, GLB cũ, cảnh quan dự phòng và Trạm phản lực. [Video và ảnh](qa/ST-22-36/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-35, quạt và cảm biến khí hậu Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `55759e2`.
- **Mục tiêu:** bổ sung thiết bị lưu thông không khí cho khung nhà kính.
- **Đã làm:** dựng quạt năm cánh có lồng, giá treo và hộp cảm biến có khe gió. Xuất Blender và GLB, bố trí hai bộ trên khung sau và khung tây.
- **File chính:** `05-Assets/prototype-3d/build_verdant_climate.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** dùng quạt và cảm biến dạng đạo cụ tĩnh. Giá gắn vào thanh ngang và cột, ngoài sàn đấu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, hai góc Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](qa/ST-22-35/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-34, cầu kỹ thuật qua máng Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `270dda9`.
- **Mục tiêu:** bổ sung cầu nhỏ có thể lắp lại cho hệ máng thoát của nhà kính.
- **Đã làm:** dựng mặt cầu sàn song, bậc và tay vịn. Lắp một cầu trước cửa bảo trì và một cầu cạnh bể phía tây. Sửa giao mặt ở góc sàn khi kiểm Blender.
- **File chính:** `05-Assets/prototype-3d/build_verdant_crossing.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** giữ chân cầu ngoài thành máng, dùng sàn thoáng để thấy nước và đặt một tay vịn cho mỗi cầu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, khoảng hở ở điểm nước rơi, hai góc Chromium, màn ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](qa/ST-22-34/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.
