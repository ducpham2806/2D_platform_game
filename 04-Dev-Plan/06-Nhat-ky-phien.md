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

## 2026-12-14 · ST-22-112 · IK hai khớp cho Run

- Nền sạch 8d634fc trên feat/ohmygame-studio-integration. Kế hoạch 2ec4608.
- [QA112](qa/ST-22-112/README.md) hết xuyên tại 4.609 mẫu, giữ tiếp đất và chiều dài chân trong dung sai 0,001 mm.
- Chưa tích hợp. Chênh vận tốc chân phải ở biên tăng trên lưới 64, giảm trên lưới 128 nhưng 143 đỉnh toàn thân vẫn tăng.
- OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo thử khớp vận tốc mục tiêu cổ chân qua biên, kiểm từng đỉnh và trượt chân.

## 2026-12-14 · ST-22-111 · Thử chống xuyên sàn Run

- Nền sạch c50a5fa trên feat/ohmygame-studio-integration. Kế hoạch 4f74bb7.
- [QA111](qa/ST-22-111/README.md) nâng riêng Foot trong bộ nhớ. Hết xuyên ở 4.609 mẫu, giữ thời điểm tiếp đất nhưng thay đổi chiều dài cẳng chân tới 4,43 mm.
- Loại bản thử vì chênh vận tốc chân phải ở biên tăng từ 617 lên 1.492 mm/s. Reviewer độc lập lưu ý cực đại toàn thân che hồi quy. Đã đo từng chân và đỉnh.
- OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo thử IK hai khớp giữ chiều dài chân với mục tiêu nâng trơn qua biên, so lại cùng chỉ số.

## 2026-12-14 · ST-22-110 · Kiểm cả chu kỳ Run

- Nền sạch d06aa5a trên feat/ohmygame-studio-integration. Kế hoạch a42a64a.
- [QA110](qa/ST-22-110/README.md) phát lại ST109 trong bộ nhớ trên 2.305 và 4.609 mẫu. Cùng tiếp đất với ST103. Xuyên sàn gốc 4,54 mm còn nguyên.
- Đã xem 10 tư thế WebGL khóa 22–26. Tọa độ CPU Chromium và Node trùng nhau. Reviewer OWR độc lập đọc mã, chưa duyệt art.
- OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo đo xuyên sàn theo pha chống chân và thử hiệu chỉnh trong bộ nhớ, kiểm lại biên vòng lặp.
