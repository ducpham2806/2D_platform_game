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

## 2026-12-21 · ST-22-160 · Unit-K nháp khi thoát Dash

- Nền sạch 661a9a9 trên feat/ohmygame-studio-integration. Kế hoạch 68b416e.
- [QA160](qa/ST-22-160/README.md) video 7 giây. Smoothstep 85 ms giảm đỉnh dịch chuyển chân phải nhưng tăng ở nòng súng và hông. Giữ bản thử ngoài runtime, không đổi GLB và G1.
- Worker dựng bảng. Reviewer độc lập xác nhận 420 khung, 16 mẫu ST159 và năm mốc. 901 test game, 32 test asset, 2 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo kiểm nòng súng và VFX khi bắn ở bước 13–19 sau lệnh Dash, gồm trường hợp ngắt hòa trộn.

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
