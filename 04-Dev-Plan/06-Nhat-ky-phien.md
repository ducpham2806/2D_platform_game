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

## 2026-12-14 · ST-22-116 · Độ nhạy điểm nối Run

- Nền sạch 033f13b trên feat/ohmygame-studio-integration. Kế hoạch 3f29609.
- [QA116](qa/ST-22-116/README.md) xác nhận trên 11 phép đo tuyến tính quanh ST112, mọi hướng X/Z/gối khác 0 đều tăng chênh vận tốc tại ít nhất một đỉnh.
- Loại phép đo mẫu trong 64 bước do ép IK khi chân trên không làm lệch đối chứng 0,26949 mm/s. Reviewer độc lập kiểm lại, Worker viết tìm tổ hợp lồi.
- OhMyGame 43110 từ chối kết nối, không gửi job. Giữ GLB và G1 mở.
- Tiếp theo thử làm mượt trực tiếp vận tốc xoay đùi và cẳng chân qua điểm nối trước IK. Kiểm riêng sai số khi bật IK trên không, rồi kiểm tiếp đất.

## 2026-12-14 · ST-22-115 · Hướng gập gối phải

- Nền sạch bb41a91 trên feat/ohmygame-studio-integration. Kế hoạch fc5d9e3.
- [QA115](qa/ST-22-115/README.md) thử tám tốc độ xoay gối cùng XZ. Giữ tiếp đất và không xuyên trên 4.609 mẫu. Chưa bản nào đạt vận tốc từng đỉnh.
- Mức −1 rad/s đứng đầu theo cực đại của 12 phép đo, nhưng ở 2048 bước phía trong có 184 đỉnh tăng, so với 181 của XZ.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. OhMyGame 43110 từ chối kết nối, không gửi job. GLB và G1 giữ nguyên.
- Tiếp theo kiểm tra độ nhạy từng đỉnh theo X, Z và góc gối để tìm hướng điều chỉnh khả thi trước khi thử thêm.

## 2026-12-14 · ST-22-114 · Khớp vận tốc ngang cổ chân Run

- Nền sạch b8f98c8 trên feat/ohmygame-studio-integration. Kế hoạch f2557a0.
- [QA114](qa/ST-22-114/README.md) thử XZ, X và Z. Cùng tiếp đất và không xuyên ở 4.609 mẫu.
- Chưa tích hợp. Ở 2048 bước, mẫu trong XZ tăng chênh vận tốc tại 39 đỉnh đùi và 142 đỉnh cẳng chân phải.
- Worker kiểm đối chứng Python, Reviewer độc lập đọc mã. Catalog OhMyGame 43110 từ chối kết nối, không gửi job. GLB và G1 giữ nguyên.
- Tiếp theo thử điều chỉnh hướng gập gối đồng thời với XZ để giảm chênh vận tốc tại đùi và cẳng chân phải.
