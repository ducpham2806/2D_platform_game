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

## 2026-12-20 · ST-22-144 · Tỷ lệ Run và Idle lúc nhảy

- Nền sạch 5f476d4 trên feat/ohmygame-studio-integration. Kế hoạch 09da1e7.
- [QA144](qa/ST-22-144/README.md) thử chuyển trọng số Run sang Idle. Với a = 0 và b = 1, Unit-K nháp giảm 5 ca trượt, Kai vẫn trượt 22/30 và đỉnh dịch chuyển tăng. Giữ nguyên GLB, runtime và G1.
- Worker viết hàm và 4 test. Reviewer độc lập xác nhận 120 dòng đối chứng. 895 test game, 32 test asset, 4 test trọng số, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo xác định khung tạo đỉnh dịch chuyển trên Kai và tách ảnh hưởng tư thế đầu Jump.

## 2026-12-20 · ST-22-143 · Pha Idle trước Jump

- Nền sạch 3e26a6d trên feat/ohmygame-studio-integration. Kế hoạch 536e9a6.
- [QA143](qa/ST-22-143/README.md) đặt lại pha không khắc phục ca nào. Giữ pha và dùng fade của Three.js còn 31/60 ca trượt ở mỗi hệ số. Giữ nguyên GLB và runtime. G1 chưa đạt.
- Worker viết phép so sánh, Reviewer độc lập kiểm 480 kết quả. 3 test so sánh, 895 test game, 32 test asset, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử thay đổi tỷ lệ Run và Idle khi chuyển sang Jump sau hai khung Idle.

## 2026-12-18 · ST-22-142 · Số khung Idle trước Jump

- Nền sạch a3f57d1 trên feat/ohmygame-studio-integration. Kế hoạch ab0a0c9.
- [QA142](qa/ST-22-142/README.md) cả hai hệ số trượt cùng 32/60 ca. Sau sáu khung Idle vẫn có hai ca tăng chênh vận tốc. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo, Reviewer độc lập kiểm lại các ca trượt. 4 test khoảng đo, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử đối chứng đặt lại pha Idle khi nhả.
