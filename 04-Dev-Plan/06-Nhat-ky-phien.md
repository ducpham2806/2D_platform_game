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

## 2026-12-16 · ST-22-126 · Phân bổ biên độ hai khớp

- Nền sạch 706ec69 trên feat/ohmygame-studio-integration. Kế hoạch 5e41954.
- [QA126](qa/ST-22-126/README.md) thử 9 tỷ lệ. Hai bản qua sàng lọc giữ tiếp đất nhưng vẫn bị chặn ở 12 phép đo. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra, Reviewer độc lập đọc mã. Bổ sung phần dư góc ngoài vùng chỉnh và đo dịch XZ. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo kiểm bảy đỉnh mới và thử tỷ lệ trung gian giữa k=10 và k=25.

## 2026-12-16 · ST-22-125 · Đối chiếu vector ở điểm nối Run

- Nền sạch 0c146bb trên feat/ohmygame-studio-integration. Kế hoạch bb83707.
- [QA125](qa/ST-22-125/README.md) xác nhận trùng 164 đỉnh ở 2048 bước. 153 đỉnh có tích vô hướng dương trong cả hai phép đo. Đã sửa thứ tự lấy mẫu LoopOnce của công cụ mới. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra CSV, Reviewer độc lập đọc mã. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử tỷ lệ chỉnh đùi và cẳng chân khác nhau quanh 25%, kiểm hướng ở 153 đỉnh và đo toàn lưới.

## 2026-12-16 · ST-22-124 · Bù xoay theo nghiệm 0%

- Nền sạch 008f567 trên feat/ohmygame-studio-integration. Kế hoạch 3970894.
- [QA124](qa/ST-22-124/README.md) tái tạo chính xác ST112 ở 0%. Mức 25% giữ tiếp đất nhưng cả 12 phép đo chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. Đã bổ sung kiểm tra tổng sai số IK. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo so chỉ số và hướng thay đổi vận tốc của 164 đỉnh vượt ngưỡng trong hai phép đo 2048 bước.
