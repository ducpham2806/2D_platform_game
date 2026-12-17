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

## 2026-12-17 · ST-22-135 · Kiểm tra toàn vòng Run

- Nền sạch 860a55a trên feat/ohmygame-studio-integration. Kế hoạch 13f22eb.
- [QA135](qa/ST-22-135/README.md) bước 10,24 giảm 16 lượt vượt, giữ tiếp đất trên 4.609 mẫu nhưng cổ chân xấu hơn ST128. Cả 12 phép đo chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết bộ chọn, Reviewer độc lập rà tĩnh. Đã đối chiếu lại cổ chân giữa hai lần chạy. 2 test chọn bước, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử thời lượng hiệu chỉnh hai đầu vòng và so cổ chân với ST128.

## 2026-12-17 · ST-22-134 · Hướng giảm chung ở điểm nối Run

- Nền sạch 327d5b0 trên feat/ohmygame-studio-integration. Kế hoạch 6603b32.
- [QA134](qa/ST-22-134/README.md) đo trực tiếp cả 2.551 lượt vượt ngưỡng đều giảm, không thêm lượt mới. Cả 12 phép đo vẫn chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra góc, Reviewer độc lập rà phép đo. 4 test góc, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo tăng dần bước theo hướng đã đo và kiểm tra lại toàn vòng.

## 2026-12-17 · ST-22-133 · Đo riêng đùi và cẳng chân phải

- Nền sạch 6401817 trên feat/ohmygame-studio-integration. Kế hoạch 88eb574.
- [QA133](qa/ST-22-133/README.md) xác nhận hai tác động trái dấu tại đỉnh tăng mạnh nhất của từng phép đo. Cả 12 phép đo phối hợp vẫn chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết phép chiếu, Reviewer độc lập chạy lại trùng từng byte. 3 test vectơ, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo đo độ nhạy quanh trọng số ST128 trên từng đỉnh vượt ngưỡng.
