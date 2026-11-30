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

## 2026-11-30: Rà soát và refactor vòng lặp game, báo cáo MVP

- **Nhánh:** `codex/refactor-cyber-vanguard`, từ mốc `origin/main` đã có trong repo ở `4270696`. Mốc này có phòng Lumen, bản sửa lưu và gói QA Verdant 3D.
- **Rà soát:** đối chiếu GDD, roadmap và bản đồ hệ thống với luồng nạp dữ liệu, phòng 3D, bản lưu, đo lường và gói QA độc lập.
- **StageWorld:** tách dùng Nano Cell, chuyển động, chiến đấu, nguy hiểm và hồi sinh. Giữ thứ tự xử lý đạn với boss theo QB-30/31 và dùng chung bước dọn đạn khi chờ hồi sinh theo QB-43.
- **StageScene:** mỗi bước đọc đầu vào một lần. Tách chuyển đầu vào cho giao diện đang mở, chạy bước game và vẽ. Cạnh nhả bị giao diện giữ lại vẫn hủy nạp.
- **Báo cáo:** chuyển xuất Markdown sang `report-markdown.ts`. CLI, dữ liệu và công thức giữ như mốc nền.
- **Đối chiếu trước/sau:** trạng thái và sự kiện trùng trên 12 phòng × 2.100 bước mô phỏng. Markdown mẫu 20 người trùng từng byte.
- **Kiểm tra:** 830 test, lint, format, build, docs-check và gate-flow đạt. Chromium kiểm chạy Kai trong phòng 3D. Verdant QA đạt 219 test, kiểm kiểu và khớp checksum 23 tệp dựng lại.
- **Còn lại:** thiết bị thật và nghiệm thu G1/ST-22-07 vẫn chờ lượt chơi thật.
