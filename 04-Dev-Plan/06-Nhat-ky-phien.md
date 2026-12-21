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

## 2026-12-21 · ST-22-159 · Thử smoothstep khi thoát Dash

- Nền sạch 54eedf3 trên feat/ohmygame-studio-integration. Kế hoạch aa75d4f.
- [QA159](qa/ST-22-159/README.md) 900 lượt. Hai bản thử làm tăng đỉnh dịch chuyển giày Kai. Giữ runtime, GLB và G1. Unit-K nháp cải thiện cả hai đỉnh với 85 ms, chưa xem hình.
- Worker viết 3 test QA. Reviewer độc lập tính lại 6 thống kê. 901 test game, 32 test asset, 3 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo so hình toàn thân Unit-K nháp giữa tuyến tính và smoothstep 85 ms khi Dash → Jump, gồm cả bước 19.

## 2026-12-21 · ST-22-158 · Chuyển từ Dash về Jump

- Nền sạch cf513ae trên feat/ohmygame-studio-integration. Kế hoạch 9419f15.
- [QA158](qa/ST-22-158/README.md) 300 cặp trên Kai và Unit-K nháp đều về Jump bước 13, đủ trọng số ở bước 18. Giữ runtime, GLB và G1.
- Worker phát hiện phép đo ghi 1 cho Dash chưa chạy. Đã sửa và chạy lại. Reviewer độc lập xác nhận 12 thống kê và 14 mẫu ST157. 901 test game, 32 test asset, 3 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử đường cong hòa trộn Dash → Jump trong QA, kiểm cả bước 13–18 và thời điểm đủ trọng số.

## 2026-12-21 · ST-22-157 · Phát lại Dash

- Nền sạch 91e706d trên feat/ohmygame-studio-integration. Kế hoạch 8d7433a.
- [QA157](qa/ST-22-157/README.md) video 7 giây, 420 khung ở 60 fps. Bước 5–6 vẫn là Dash. Bước 13 trở về Jump, tâm giày dịch 216 mm. Chưa kết luận lỗi gameplay, giữ runtime, GLB và G1.
- Worker dựng bảng hình. Reviewer độc lập kiểm 120 mẫu và bốn khung giải mã ở hai tốc độ. 20 mẫu khớp ST156. 901 test game, 32 test asset, lint, format, build, docs-check và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo đo Dash → Jump bước 13–18 với nhiều tiền tố trên Kai và Unit-K nháp.
