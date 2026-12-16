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

## 2026-12-17 · ST-22-128 · Tổng biên độ chỉnh chân

- Nền sạch 6999cd5 trên feat/ohmygame-studio-integration. Kế hoạch 0659388.
- [QA128](qa/ST-22-128/README.md) thử 21 mức. Tâm 21,5% giữ tiếp đất, giảm từ 160 xuống 156 đỉnh ở 2048 bước. Vẫn bị chặn ở cả 12 phép đo. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra sàng lọc, Reviewer độc lập rà mã. Hai lần sàng lọc trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo so tập đỉnh ở 64 và 2048 bước theo cửa sổ hiệu chỉnh.

## 2026-12-17 · ST-22-127 · Bảy đỉnh mới trong Run

- Nền sạch 5224cf5 trên feat/ohmygame-studio-integration. Kế hoạch 50b15d3.
- [QA127](qa/ST-22-127/README.md) đo 14 tỷ lệ trung gian và ba đối chứng. Bảy đỉnh mới tại k=25 thuộc hai nhóm trùng vị trí cục bộ. Không chọn được tỷ lệ theo kế hoạch. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà mã. Đã đối chiếu chỉ số và xương trong sources.json. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thay đổi tổng biên độ quanh k=11, theo dõi hai nhóm và toàn lưới.

## 2026-12-16 · ST-22-126 · Phân bổ biên độ hai khớp

- Nền sạch 706ec69 trên feat/ohmygame-studio-integration. Kế hoạch 5e41954.
- [QA126](qa/ST-22-126/README.md) thử 9 tỷ lệ. Hai bản qua sàng lọc giữ tiếp đất nhưng vẫn bị chặn ở 12 phép đo. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra, Reviewer độc lập đọc mã. Bổ sung phần dư góc ngoài vùng chỉnh và đo dịch XZ. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo kiểm bảy đỉnh mới và thử tỷ lệ trung gian giữa k=10 và k=25.
