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

## 2026-12-16 · ST-22-120 · Giữ cao độ cổ chân phải

- Nền sạch 55eef56 trên feat/ohmygame-studio-integration. Kế hoạch bbdf280.
- [QA120](qa/ST-22-120/README.md) giữ đúng tiếp đất. Mẫu trong 2048 bước giảm đỉnh chênh vận tốc bàn chân phải từ 612,54 xuống 503,47 mm/s nhưng 180 đỉnh đùi và cẳng chân xấu hơn ST112.
- Hai lần đo trùng byte, đối chứng ST118 đạt. Cả 12 phép đo chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã IK. OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử chỉnh riêng đùi và cẳng chân khi giữ Y, so các nhóm đỉnh tăng chênh vận tốc.
