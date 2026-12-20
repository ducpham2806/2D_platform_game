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

## 2026-12-20 · ST-22-146 · Trọng số Jump ban đầu

- Nền sạch c2be830 trên feat/ohmygame-studio-integration. Kế hoạch a962923.
- [QA146](qa/ST-22-146/README.md) thử bốn mức giảm. Tất cả tăng số ca trượt trên Kai và Unit-K nháp. Ở c = 1, Kai đạt đỉnh dịch chuyển tại khung 5 trong 30/30 chuỗi. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. 895 test game, 32 test asset, 4 test trọng số, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử giảm tốc ở cuối đoạn hòa trộn và kiểm tra đỉnh khung 5–6.

## 2026-12-20 · ST-22-145 · Đỉnh chuyển động giày Kai

- Nền sạch fba4b22 trên feat/ohmygame-studio-integration. Kế hoạch 5d6e217.
- [QA145](qa/ST-22-145/README.md) đo 30 chuỗi. Hai bản thử đạt đỉnh ở khung Jump đầu ngay cả khi giữ clip tại t = 0. KaiActor hiện tại đạt đỉnh dịch chuyển ở khung 1–4. Giữ nguyên runtime, GLB và G1.
- Worker viết phép đo, Reviewer độc lập xác nhận. 895 test game, 32 test asset, 3 test đo, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử giảm trọng số Jump khung đầu và kiểm đỉnh ở các khung sau.

## 2026-12-20 · ST-22-144 · Tỷ lệ Run và Idle lúc nhảy

- Nền sạch 5f476d4 trên feat/ohmygame-studio-integration. Kế hoạch 09da1e7.
- [QA144](qa/ST-22-144/README.md) thử chuyển trọng số Run sang Idle. Với a = 0 và b = 1, Unit-K nháp giảm 5 ca trượt, Kai vẫn trượt 22/30 và đỉnh dịch chuyển tăng. Giữ nguyên GLB, runtime và G1.
- Worker viết hàm và 4 test. Reviewer độc lập xác nhận 120 dòng đối chứng. 895 test game, 32 test asset, 4 test trọng số, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo xác định khung tạo đỉnh dịch chuyển trên Kai và tách ảnh hưởng tư thế đầu Jump.
