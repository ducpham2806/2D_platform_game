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

## 2026-11-30: ST-22-08, Thorna low-poly trong demo Verdant 2.5D

- **Nhánh:** `codex/asset-thorna-3d`, nền refactor `8a3ca7f`.
- **Mục tiêu:** dùng Game Studio Agent theo O-W-R để dựng và kiểm một asset boss ở kích thước trong game.
- **Đã làm:** hai Worker dựng nguồn Blender và GLB của Thorna, nối điểm xoay và màu lõi với trạng thái boss trong demo. Asset có 1.668 tam giác, 107,1 KiB. Demo dùng lại model khi tự phát lại và có hình khối dự phòng khi tải lỗi.
- **File chính:** `05-Assets/prototype-3d/`, `game/src/demo25d/`, [ảnh và quy trình QA](qa/ST-22-08/README.md).
- **Quyết định:** gói thử theo ADR-003 Proposed. Giữ luật đòn và va chạm từ StageWorld. Bục bên phải che một phần tán khi boss đứng dưới.
- **Kiểm tra:** Reviewer độc lập kiểm Chromium desktop, Pixel 7 ngang giả lập, tự chơi lại và lỗi 404. 831/831 test, lint, format, build, docs-check và smoke gate-flow đều đạt.
- **Tiếp theo:** duyệt tạo hình Thorna và dùng manifest cho gói asset thử tiếp theo. ST-22-07 vẫn chờ điện thoại thật.

## 2026-11-30: Rà soát và refactor vòng lặp game, báo cáo MVP

- **Nhánh:** `codex/refactor-cyber-vanguard`, từ mốc `origin/main` đã có trong repo ở `4270696`. Mốc này có phòng Lumen, bản sửa lưu và gói QA Verdant 3D.
- **Rà soát:** đối chiếu GDD, roadmap và bản đồ hệ thống với luồng nạp dữ liệu, game Phaser, demo 2.5D, phòng 3D, bản lưu, đo lường và gói QA độc lập.
- **StageWorld:** tách dùng Nano Cell, chuyển động, chiến đấu, nguy hiểm và hồi sinh. Giữ thứ tự xử lý đạn với boss theo QB-30/31 và dùng chung bước dọn đạn khi chờ hồi sinh theo QB-43.
- **StageScene:** mỗi bước đọc đầu vào một lần. Tách chuyển đầu vào cho giao diện đang mở, chạy bước game và vẽ. Cạnh nhả bị giao diện giữ lại vẫn hủy nạp.
- **Báo cáo:** chuyển xuất Markdown sang `report-markdown.ts`. CLI, dữ liệu và công thức giữ như mốc nền.
- **Đối chiếu trước/sau:** trạng thái và sự kiện trùng trên 12 phòng × 2.100 bước mô phỏng. Markdown mẫu 20 người trùng từng byte.
- **Kiểm tra:** 830 test, lint, format, build, docs-check và gate-flow đạt. Chromium vào đấu trường Thorna 2.5D và chạy Kai trong phòng 3D. Verdant QA đạt 219 test, kiểm kiểu và khớp checksum 23 tệp dựng lại.
- **Còn lại:** thiết bị thật và nghiệm thu G1/ST-22-07 vẫn chờ lượt chơi thật.

## 2026-11-29 17:30 ICT: Gom bản tập Verdant 3D vào vùng QA

- **Nhánh / nền:** exact main `99c196d0`; ứng viên tích lũy 3D, không thay runtime `game/`.
- **Mục tiêu:** giữ bản tập đã thử qua 17:23 trong vùng QA để các phiên tiếp theo không cần xếp các bản vá rời.
- **Đã làm:** mã V-B/V-C/Bramble/V-D, fixture, asset thử và hướng dẫn chạy riêng tại `qa/cyber-verdant-3d-rehearsal/README.md`. Chỉ đổi hai đường test đọc GLB về cùng nguồn đóng gói; không sửa mã trò chơi.
- **Kiểm:** 219/219 test, TypeScript strict và 23 tệp dựng lại khớp bản thử. Main không có tệp nào trùng cây QA mới; Kai giữ đúng dữ liệu đang có. Giữ lịch sử nguyên văn và giới hạn 3 mục mới.
- **Còn dở / tiếp theo:** chưa kiểm trên trình duyệt/điện thoại thật, chưa đổi G1 hoặc các mốc khác; không liên kết bản tập với bản phát hành.
