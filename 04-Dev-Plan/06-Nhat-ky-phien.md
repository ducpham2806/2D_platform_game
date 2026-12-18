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

## 2026-12-18 · ST-22-140 · Pha Idle và tốc độ nhả Run

- Nền sạch b857ad0 trên feat/ohmygame-studio-integration. Kế hoạch 9be17be.
- [QA140](qa/ST-22-140/README.md) thử năm cách nhả Run. Giữ pha và giảm tuyến tính đủ 85 ms vẫn có 3/10 ca tăng một chỉ số. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo, Reviewer độc lập rà tĩnh bốn tổ hợp chính. 5 test vectơ, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử giảm tốc bước đầu khi nhả và kiểm tra ngắt bằng Jump, Dash.

## 2026-12-18 · ST-22-139 · Nhả chạy khi hòa trộn

- Nền sạch 122abf2 trên feat/ohmygame-studio-integration. Kế hoạch 36bc463.
- [QA139](qa/ST-22-139/README.md) tái hiện trọng số Run tăng từ 19,61% lên 80,39% khi nhả sau một khung. Bản thử đảo chiều còn tăng dịch chuyển ở một số nhịp. Giữ GLB, runtime và G1 mở.
- Worker viết hàm và test, Reviewer độc lập rà mã. 3 test hòa trộn, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo tách ảnh hưởng của pha clip và tốc độ đảo chiều lên vận tốc khi nhả.

## 2026-12-18 · ST-22-138 · Chân phải qua năm lần nối vòng Run

- Nền sạch da6cf5f trên feat/ohmygame-studio-integration. Kế hoạch bc45c1b.
- [QA138](qa/ST-22-138/README.md) ba pha 60 Hz giả lập, lệch ST128 và 8-16 dưới 0,001 pixel ở chân phải. Chưa xác minh trong phòng chơi. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo bước, Reviewer độc lập rà tĩnh. 4 test bước, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo kiểm tra chuyển tiếp Idle → Run → Idle trên KaiActor.
