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

## 2026-12-26 · ST-22-166 · Kết hợp Dash và Shoot

- Nền sạch 0a92ebb trên feat/ohmygame-studio-integration. Kế hoạch 0d7b818.
- [QA166](qa/ST-22-166/README.md) cả 21 lượt kết hợp vào ngưỡng sớm một bước nhưng tăng đỉnh Δv. Giữ runtime, GLB và G1.
- Worker viết test. Reviewer độc lập đối chiếu 64 trường hợp từ mẫu. Orchestrator chạy lại GLB khớp từng byte. 901 test game, 32 test asset, 4 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử làm mềm chuyển động tay ở bước 4–5 của Shoot nháp. Kiểm lại cả đầu vào bắn ở bước 14–15 sau Dash.

## 2026-12-26 · ST-22-165 · Tay phải cuối Dash

- Nền sạch fc428f8 trên feat/ohmygame-studio-integration. Kế hoạch ed107a2.
- [QA165](qa/ST-22-165/README.md) hai bản Dash nháp giảm lệch ban đầu nhưng vẫn mất 5 bước và tăng quãng đường đầu nòng khi không bắn. Giữ runtime, GLB và G1.
- Worker viết biến thể và test. Reviewer độc lập tính lại 24 trường hợp từ mẫu. Orchestrator chạy lại GLB khớp từng byte. 901 test game, 32 test asset, 6 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử mức nâng dưới 50% cùng Shoot 4 bước của ST164, kiểm cả khi không bắn.

## 2026-12-25 · ST-22-164 · Nhịp nâng tay Unit-K

- Nền sạch 19e7fb8 trên feat/ohmygame-studio-integration. Kế hoạch 3db8923.
- [QA164](qa/ST-22-164/README.md) hai bản Shoot nháp đạt góc dưới 10° sớm hơn một bước nhưng tăng đỉnh Δv trong 14/14 lượt. Giữ runtime, GLB và G1.
- Worker viết retime và test. Reviewer độc lập xác nhận số đo và chạy lại khớp từng byte. 901 test game, 32 test asset, 5 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử tư thế tay sẵn sàng cuối Dash khi bắn và khi không bắn.
