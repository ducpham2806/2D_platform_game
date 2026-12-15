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

## 2026-12-16 · ST-22-120 · Giữ cao độ cổ chân phải

- Nền sạch 55eef56 trên feat/ohmygame-studio-integration. Kế hoạch bbdf280.
- [QA120](qa/ST-22-120/README.md) giữ đúng tiếp đất. Mẫu trong 2048 bước giảm đỉnh chênh vận tốc bàn chân phải từ 612,54 xuống 503,47 mm/s nhưng 180 đỉnh đùi và cẳng chân xấu hơn ST112.
- Hai lần đo trùng byte, đối chứng ST118 đạt. Cả 12 phép đo chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã IK. OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử chỉnh riêng đùi và cẳng chân khi giữ Y, so các nhóm đỉnh tăng chênh vận tốc.

## 2026-12-15 · ST-22-119 · Tách vận tốc bàn chân phải

- Nền sạch 97694ce trên feat/ohmygame-studio-integration. Kế hoạch 8dddfc6.
- [QA119](qa/ST-22-119/README.md) tách dịch tâm cổ chân, xoay và phần dư trên 302 đỉnh. Đối chiếu 48 trường hợp với ST118 đạt.
- Bản bù toàn phần, mẫu trong 2048 bước, chênh vận tốc Y tâm trước IK là −1465,73 mm/s. IK chỉ cộng 1,99 mm/s theo Y ở phép đo này.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo thử giữ cao độ cổ chân gốc trong lúc chỉnh hai khớp và bù hướng bàn chân. Đo lại cả chu kỳ, tiếp đất và vận tốc từng đỉnh.

## 2026-12-15 · ST-22-118 · Bù hướng bàn chân phải

- Nền sạch 3535b3f trên feat/ohmygame-studio-integration. Kế hoạch 1608e7d.
- [QA118](qa/ST-22-118/README.md) bù hướng thế giới 50% và 100% sau chỉnh hai khớp. Không xuyên ở 4.609 mẫu nhưng chân phải chạm sớm lần lượt một và hai mẫu.
- Bù 100% đạt dung sai góc. Chênh vận tốc bàn chân ở lưới 2048 phía trong giảm từ 3366 xuống 1628 mm/s, vẫn cao hơn 613 mm/s của ST112. Chưa tích hợp.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo đo riêng chuyển động tâm cổ chân và chuyển động do xoay bàn chân qua biên, xác định thành phần gây sai lệch trước khi chỉnh tiếp.
