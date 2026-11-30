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

## 2026-11-30: ST-22-08, đo trận Thorna qua Wi-Fi

- **Nhánh:** `codex/asset-thorna-3d`, nền `be108ec`.
- **Đã làm:** mở bản build đấu trường trên Wi-Fi. Biểu mẫu ghi thời gian tải, FPS trong trận, các đòn đã báo và mức dễ đọc do người chơi chọn.
- **File chính:** `game/src/prototype3d/measurement.ts`, `game/scripts/prototype3d-lan.mjs`, `game/vite.config.ts`.
- **Quyết định:** phiên Thorna có loại báo cáo, dấu vân tay bản build và bản lưu trình duyệt riêng. Dữ liệu phiên nằm cục bộ.
- **Kiểm:** 848 test, lint, format, build, docs-check và LAN loopback cho hai phòng đều đạt. Chromium cảm ứng giả lập đã thấy Gai Quạt, gửi HTTP 201, khôi phục sau tải lại và tách bản lưu giữa hai phòng. [Cách đọc kết quả và ảnh](qa/ST-22-08/do-lan.md).
- **Còn lại:** chờ báo cáo từ lượt điện thoại thật của trận Thorna. Lượt kiểm điểm đáp của ST-22-07 vẫn chờ riêng.

## 2026-11-30: ST-22-08, Thorna vào đấu trường Verdant 3D

- **Nhánh:** `codex/asset-thorna-3d`, nền `27516fb`.
- **Đã làm:** theo O-W-R, hai Worker dựng mô phỏng trận và nối GLB vào cảnh Three.js. Trận tập có ba pha, bốn đòn, máu, tạm dừng và chơi lại. Mở từ màn đầu hoặc `/?arena=thorna`.
- **Quyết định:** bảng báo đòn dùng vùng của mô phỏng. Bục cao là chỗ né Rễ Trồi và Hoa Nở. Dời HUD PC lên trên sau khi Reviewer thấy che một phần vòng báo.
- **Kiểm:** 846 test, lint, format, build, docs-check và LAN loopback đạt. Reviewer độc lập xác nhận 6 ca Chromium gồm PC, Pixel 7 ngang giả lập và GLB 404. [Ảnh và số đo mô phỏng](qa/ST-22-08/README.md).
- **Còn lại:** kiểm cảm giác trận với người chơi. ST-22-07 vẫn chờ điện thoại thật.

## 2026-11-30: ST-22-09, mở game thẳng vào Trạm phản lực

- **Nhánh:** `codex/asset-thorna-3d`, nền `7c7c3a4`.
- **Đã làm:** chuyển Trạm phản lực sang `index.html`, gỡ trang chạy, điểm vào và lệnh build/QA của các bản cũ. Đồng bộ JSON riêng cho phòng 3D. Phaser còn là phụ thuộc phát triển cho kiểm thử hồi quy.
- **Quyết định:** trang gốc là điểm vào duy nhất trong build. Link LAN đã gửi được chuyển tiếp cùng query. Dấu vân tay build và lưu theo phiên hoạt động ở trang gốc.
- **Kiểm:** 831 test, lint, format, build, docs-check và LAN loopback đạt. Chromium đã mở và chơi từ gốc bản dev, bản build và thư mục con trên PC hoặc Pixel 7 giả lập. [Ảnh và kết quả](qa/ST-22-09/README.md).
- **Tiếp theo:** ST-22-07 vẫn chờ lượt điện thoại thật.
