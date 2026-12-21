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

## 2026-12-21 · ST-22-162 · Chớp lửa sau Dash

- Nền sạch 431d3e0 trên feat/ohmygame-studio-integration. Kế hoạch 2b69f4a.
- [QA162](qa/ST-22-162/README.md) 36 khung WebGL. Súng Unit-K nháp còn chĩa xuống khi đạn bay ngang. Bước 13 có 96 pixel thay đổi kể cả khi ẩn đạn. Giữ runtime, GLB và G1.
- Worker dựng bảng, Reviewer độc lập kiểm nhánh có đạn. Orchestrator kiểm thêm nhánh ẩn đạn. 901 test game, 32 test asset, 2 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo đo trục nòng súng Unit-K so với hướng đạn và thời điểm nâng tay sau Dash.

## 2026-12-21 · ST-22-161 · Bắn sau Dash

- Nền sạch dfa0a23 trên feat/ohmygame-studio-integration. Kế hoạch bcce4fe.
- [QA161](qa/ST-22-161/README.md) chớp lửa bám Muzzle ở 14 ca Kai và Unit-K nháp. Đạn hiển thị trùng logic từ bước thứ 5. Chưa render, giữ runtime, GLB và G1.
- Worker viết ba test. Reviewer độc lập kiểm 84 mẫu. Orchestrator thêm test nội suy. 901 test game, 32 test asset, 4 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo dựng hình bắn ở bước 13, 14 và 19 sau Dash. Bước 14 có ba clip cùng tác động, chưa kết luận lỗi.

## 2026-12-21 · ST-22-160 · Unit-K nháp khi thoát Dash

- Nền sạch 661a9a9 trên feat/ohmygame-studio-integration. Kế hoạch 68b416e.
- [QA160](qa/ST-22-160/README.md) video 7 giây. Smoothstep 85 ms giảm đỉnh dịch chuyển chân phải nhưng tăng ở nòng súng và hông. Giữ bản thử ngoài runtime, không đổi GLB và G1.
- Worker dựng bảng. Reviewer độc lập xác nhận 420 khung, 16 mẫu ST159 và năm mốc. 901 test game, 32 test asset, 2 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo kiểm nòng súng và VFX khi bắn ở bước 13–19 sau lệnh Dash, gồm trường hợp ngắt hòa trộn.
