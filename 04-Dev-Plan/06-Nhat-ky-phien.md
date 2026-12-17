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

## 2026-12-18 · ST-22-138 · Chân phải qua năm lần nối vòng Run

- Nền sạch da6cf5f trên feat/ohmygame-studio-integration. Kế hoạch bc45c1b.
- [QA138](qa/ST-22-138/README.md) ba pha 60 Hz giả lập, lệch ST128 và 8-16 dưới 0,001 pixel ở chân phải. Chưa xác minh trong phòng chơi. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo bước, Reviewer độc lập rà tĩnh. 4 test bước, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo kiểm tra chuyển tiếp Idle → Run → Idle trên KaiActor.

## 2026-12-18 · ST-22-137 · Quay chậm Unit-K Run

- Nền sạch 199c3ae trên feat/ohmygame-studio-integration. Kế hoạch 7badfb4.
- [Video QA137](qa/ST-22-137/README.md) 205 khung, chênh ST128 và 8-16 tối đa 14,65 µm trên tập mẫu. Không đủ để chọn bằng mắt. Giữ GLB, runtime và G1 mở.
- Worker viết bộ vẽ, Reviewer độc lập giải mã và kiểm tra số đo. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo đo chân qua nhiều vòng ở tốc độ và góc máy gameplay.

## 2026-12-18 · ST-22-136 · Thời lượng chỉnh hai đầu vòng Run

- Nền sạch 1b6834d trên feat/ohmygame-studio-integration. Kế hoạch b883d72.
- [QA136](qa/ST-22-136/README.md) cả 9 cặp giữ tiếp đất trên 4.609 mẫu. Năm cặp giảm cực đại đều làm chênh vận tốc cổ chân tăng. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà mã. 2 test thời lượng, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo dựng đoạn xem chậm so ST112, ST128 và 8-16 ở cùng góc máy.
