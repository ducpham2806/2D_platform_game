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

## 2026-12-17 · ST-22-133 · Đo riêng đùi và cẳng chân phải

- Nền sạch 6401817 trên feat/ohmygame-studio-integration. Kế hoạch 88eb574.
- [QA133](qa/ST-22-133/README.md) xác nhận hai tác động trái dấu tại đỉnh tăng mạnh nhất của từng phép đo. Cả 12 phép đo phối hợp vẫn chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết phép chiếu, Reviewer độc lập chạy lại trùng từng byte. 3 test vectơ, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo đo độ nhạy quanh trọng số ST128 trên từng đỉnh vượt ngưỡng.

## 2026-12-17 · ST-22-132 · Nối trơn cục bộ

- Nền sạch a323b82 trên feat/ohmygame-studio-integration. Kế hoạch bc505b3.
- [QA132](qa/ST-22-132/README.md) giữ tiếp đất nhưng tăng chênh vận tốc tới 120,50 mm/s so với ST112. Loại bản thử, giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra đường cong, Reviewer độc lập rà mã đo. Kiểm tra đường cong, 895 test game, 32 test asset, lint, build và studio:check đạt. Cả 12 phép đo chặn tích hợp.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo giữ đường nâng gốc và đo hướng thay đổi vận tốc khi chỉnh riêng từng khớp.

## 2026-12-17 · ST-22-131 · Thử nâng bàn chân phải bậc năm

- Nền sạch 606decc trên feat/ohmygame-studio-integration. Kế hoạch f27a269.
- [QA131](qa/ST-22-131/README.md) giữ tiếp đất nhưng tăng chênh vận tốc tới 1.917,51 mm/s so với ST112. Loại bản thử, giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà mã đo. Kiểm tra đường cong, 895 test game, 32 test asset, lint, build và studio:check đạt. Cả 12 phép đo chặn tích hợp.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử nối trơn cục bộ sát 1 mm và giữ phần còn lại của đường bậc ba.
