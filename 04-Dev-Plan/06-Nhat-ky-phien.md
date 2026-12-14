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

## 2026-12-14 · ST-22-114 · Khớp vận tốc ngang cổ chân Run

- Nền sạch b8f98c8 trên feat/ohmygame-studio-integration. Kế hoạch f2557a0.
- [QA114](qa/ST-22-114/README.md) thử XZ, X và Z. Cùng tiếp đất và không xuyên ở 4.609 mẫu.
- Chưa tích hợp. Ở 2048 bước, mẫu trong XZ tăng chênh vận tốc tại 39 đỉnh đùi và 142 đỉnh cẳng chân phải.
- Worker kiểm đối chứng Python, Reviewer độc lập đọc mã. Catalog OhMyGame 43110 từ chối kết nối, không gửi job. GLB và G1 giữ nguyên.
- Tiếp theo thử điều chỉnh hướng gập gối đồng thời với XZ để giảm chênh vận tốc tại đùi và cẳng chân phải.

## 2026-12-14 · ST-22-113 · Khớp vận tốc cổ chân Run

- Nền sạch 75bce11 trên feat/ohmygame-studio-integration. Kế hoạch e3f9895.
- [QA113](qa/ST-22-113/README.md) dùng mẫu trong để giảm độ nhạy của phép đo nền. Khớp vận tốc cổ chân phải trong bộ nhớ, đối chiếu với ST112.
- Loại bản thử vì xuyên 0,0058 mm, chân phải chạm sớm một mẫu và 73 đỉnh tăng chênh vận tốc ở bước 1/2048.
- Worker viết phép đo, Reviewer độc lập đọc mã. Đã lọc từng đỉnh tiếp đất. OhMyGame 43110 từ chối kết nối. Không gửi job. G1 mở.
- Tiếp theo thử chỉ khớp XZ, giữ mục tiêu Y của ST112, đối chiếu tiếp đất và vận tốc từng đỉnh.

## 2026-12-14 · ST-22-112 · IK hai khớp cho Run

- Nền sạch 8d634fc trên feat/ohmygame-studio-integration. Kế hoạch 2ec4608.
- [QA112](qa/ST-22-112/README.md) hết xuyên tại 4.609 mẫu, giữ tiếp đất và chiều dài chân trong dung sai 0,001 mm.
- Chưa tích hợp. Chênh vận tốc chân phải ở biên tăng trên lưới 64, giảm trên lưới 128 nhưng 143 đỉnh toàn thân vẫn tăng.
- OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo thử khớp vận tốc mục tiêu cổ chân qua biên, kiểm từng đỉnh và trượt chân.
