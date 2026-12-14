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

## 2026-12-15 · ST-22-118 · Bù hướng bàn chân phải

- Nền sạch 3535b3f trên feat/ohmygame-studio-integration. Kế hoạch 1608e7d.
- [QA118](qa/ST-22-118/README.md) bù hướng thế giới 50% và 100% sau chỉnh hai khớp. Không xuyên ở 4.609 mẫu nhưng chân phải chạm sớm lần lượt một và hai mẫu.
- Bù 100% đạt dung sai góc. Chênh vận tốc bàn chân ở lưới 2048 phía trong giảm từ 3366 xuống 1628 mm/s, vẫn cao hơn 613 mm/s của ST112. Chưa tích hợp.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo đo riêng chuyển động tâm cổ chân và chuyển động do xoay bàn chân qua biên, xác định thành phần gây sai lệch trước khi chỉnh tiếp.

## 2026-12-15 · ST-22-117 · Xoay chân phải trước IK

- Nền sạch 4178349 trên feat/ohmygame-studio-integration. Kế hoạch 32f53dd.
- [QA117](qa/ST-22-117/README.md) thử đùi, cẳng chân và cả hai. Chỉ bản phối hợp giữ tiếp đất trên 4.609 mẫu. Không bản nào đạt vận tốc từng đỉnh.
- Tái hiện sai lệch ép IK khi chân trên không của ST116. Đối chứng không chỉnh khớp ST112. Worker viết kiểm tra và Reviewer độc lập đọc mã.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Giữ GLB và G1 mở.
- Tiếp theo thử bù hướng bàn chân trong hệ thế giới sau chỉnh hai khớp, trước IK. Đo lại tiếp đất và chênh vận tốc bàn chân.

## 2026-12-14 · ST-22-116 · Độ nhạy điểm nối Run

- Nền sạch 033f13b trên feat/ohmygame-studio-integration. Kế hoạch 3f29609.
- [QA116](qa/ST-22-116/README.md) xác nhận trên 11 phép đo tuyến tính quanh ST112, mọi hướng X/Z/gối khác 0 đều tăng chênh vận tốc tại ít nhất một đỉnh.
- Loại phép đo mẫu trong 64 bước do ép IK khi chân trên không làm lệch đối chứng 0,26949 mm/s. Reviewer độc lập kiểm lại, Worker viết tìm tổ hợp lồi.
- OhMyGame 43110 từ chối kết nối, không gửi job. Giữ GLB và G1 mở.
- Tiếp theo thử làm mượt trực tiếp vận tốc xoay đùi và cẳng chân qua điểm nối trước IK. Kiểm riêng sai số khi bật IK trên không, rồi kiểm tiếp đất.
