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

## 2026-12-16 · ST-22-123 · Đối chứng Run ở 0%

- Nền sạch bfdbfb4 trên feat/ohmygame-studio-integration. Kế hoạch d420afa.
- [QA123](qa/ST-22-123/README.md) kiểm bù hướng và giữ Y riêng rồi kết hợp. Ở 2048 bước, q0 tăng tối đa 29,977 mm/s khi dùng điểm nối và 0,001398 mm/s với mẫu trong. Giữ tiếp đất. Không thay GLB, runtime hay G1.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã đo. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử dùng chênh lệch xoay so với nghiệm 0% để tái tạo ST112 ở biên độ 0 trước khi thử 25%.

## 2026-12-16 · ST-22-122 · Giảm biên độ chỉnh hai khớp

- Nền sạch 9e86bb8 trên feat/ohmygame-studio-integration. Kế hoạch 558c8d6.
- [QA122](qa/ST-22-122/README.md) thử 25%, 50%, 75%. Mẫu trong 2048 bước ở 25% còn 164 đỉnh xấu hơn ST112 so với 180 ở 100%. Giữ tiếp đất nhưng cả ba bản bị chặn. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử 0% có giữ Y và bù hướng để tách ảnh hưởng của giải IK.

## 2026-12-16 · ST-22-121 · Tách chỉnh đùi và cẳng chân

- Nền sạch 713e1e0 trên feat/ohmygame-studio-integration. Kế hoạch 6c6615f.
- [QA121](qa/ST-22-121/README.md) thử riêng từng khớp trước IK. Ở mẫu trong 2048 bước, chỉnh đùi có 1.222 đỉnh xấu hơn ST112, chỉnh cẳng chân có 896, phối hợp ST120 có 180.
- Giữ tiếp đất nhưng cả hai bản thử đều bị chặn ở 12 phép đo. Giữ nguyên GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã đo. Bổ sung đếm phần giao theo nhóm xương. 895 test game và 32 test asset đạt, lint và build đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử giảm đồng thời biên độ hai khớp khi giữ Y, đo lại từng đỉnh.
