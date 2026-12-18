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

## 2026-12-18 · ST-22-142 · Số khung Idle trước Jump

- Nền sạch a3f57d1 trên feat/ohmygame-studio-integration. Kế hoạch ab0a0c9.
- [QA142](qa/ST-22-142/README.md) cả hai hệ số trượt cùng 32/60 ca. Sau sáu khung Idle vẫn có hai ca tăng chênh vận tốc. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo, Reviewer độc lập kiểm lại các ca trượt. 4 test khoảng đo, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử đối chứng đặt lại pha Idle khi nhả.

## 2026-12-18 · ST-22-141 · Nhả Run rồi Jump hoặc Dash

- Nền sạch d0dde4a trên feat/ohmygame-studio-integration. Kế hoạch f177432.
- [QA141](qa/ST-22-141/README.md) thử năm hệ số ở 60 Hz. Hệ số 0,25 còn 10/30 ca xấu đi. Giữ GLB, runtime và G1 mở.
- Worker viết hàm trọng số và test, Reviewer độc lập kiểm lại danh sách trượt. 2 test trọng số, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thay đổi số khung Idle trước Jump để đo ảnh hưởng của thời điểm ngắt.

## 2026-12-18 · ST-22-140 · Pha Idle và tốc độ nhả Run

- Nền sạch b857ad0 trên feat/ohmygame-studio-integration. Kế hoạch 9be17be.
- [QA140](qa/ST-22-140/README.md) thử năm cách nhả Run. Giữ pha và giảm tuyến tính đủ 85 ms vẫn có 3/10 ca tăng một chỉ số. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo, Reviewer độc lập rà tĩnh bốn tổ hợp chính. 5 test vectơ, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử giảm tốc bước đầu khi nhả và kiểm tra ngắt bằng Jump, Dash.
