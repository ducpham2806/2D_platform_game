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

## 2026-11-30: ST-22-09, mở game thẳng vào Trạm phản lực

- **Nhánh:** `codex/asset-thorna-3d`, nền `7c7c3a4`.
- **Đã làm:** chuyển Trạm phản lực sang `index.html`, gỡ trang chạy, điểm vào và lệnh build/QA của các bản cũ. Đồng bộ JSON riêng cho phòng 3D. Phaser còn là phụ thuộc phát triển cho kiểm thử hồi quy.
- **Quyết định:** trang gốc là điểm vào duy nhất trong build. Link LAN đã gửi được chuyển tiếp cùng query. Dấu vân tay build và lưu theo phiên hoạt động ở trang gốc.
- **Kiểm:** 831 test, lint, format, build, docs-check và LAN loopback đạt. Chromium đã mở và chơi từ gốc bản dev, bản build và thư mục con trên PC hoặc Pixel 7 giả lập. [Ảnh và kết quả](qa/ST-22-09/README.md).
- **Tiếp theo:** ST-22-07 vẫn chờ lượt điện thoại thật.

## 2026-11-30: Chuẩn hóa tài liệu theo game 3D

- **Nhánh:** `codex/asset-thorna-3d`.
- **Yêu cầu:** dùng riêng hướng action-platformer 3D trong tài liệu.
- **Đã làm:** gỡ các đặc tả đồ họa và bố trí cũ, bảng wireframe mô tả màn cũ, hướng dẫn bản đồ lưới và ảnh QA của các phòng đã ngừng dùng. Cập nhật GDD, ADR-003, EP-22, cách mở Trạm phản lực, cổng Prototype và pipeline Blender/GLB.
- **Quyết định:** quy tắc gameplay và các hệ thống chung tiếp tục làm nguồn. Tạo hình Thorna được giữ cùng ảnh xem độc lập. Tích hợp và nghiệm thu đấu trường 3D đang mở.
- **Kiểm tra:** 831 test, lint, format, build và docs-check đạt. Kiểm đường dẫn, 90 wireframe và manifest GLB. Trạm phản lực mở và nhận đầu vào trên Chromium PC và Pixel 7 ngang giả lập.
- **Tiếp theo:** ST-22-07 chờ số đo trên điện thoại thật.

## 2026-11-30: ST-22-08, model Thorna low-poly

- **Nhánh:** `codex/asset-thorna-3d`, commit `5010d14`.
- **Đã làm:** hai Worker dựng nguồn Blender và GLB của Thorna. Asset có 1.668 tam giác, khoảng 107 KiB, điểm xoay tán và dây leo, cùng điểm sáng ở lõi.
- **Tài liệu:** [gói asset và ảnh xem riêng](../05-Assets/prototype-3d/README.md).
- **Tiếp theo:** tích hợp model và kiểm tín hiệu lúc đánh trong đấu trường 3D. ST-22-07 chờ điện thoại thật.
