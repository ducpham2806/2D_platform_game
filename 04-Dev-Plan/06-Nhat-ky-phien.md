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

## 2026-12-21 · ST-22-153 · Ngắt Jump sớm

- Nền sạch 7c01227 trên feat/ohmygame-studio-integration. Kế hoạch db9528a.
- [QA153](qa/ST-22-153/README.md) khôi phục từng trọng số sửa 500 ca phát lại trong bản thử. Còn 260/600 chuỗi ngắt sớm vượt ngưỡng chuyển động. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. Reviewer độc lập xác nhận 720 chuỗi. 895 test game, 32 test asset, 5 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo kiểm tra thời điểm có thể thoát Jump bằng đầu vào trong PrototypeRoom trước khi chỉnh các ca chuyển sang Run.

## 2026-12-21 · ST-22-152 · Hòa trộn Jump và phát lại

- Nền sạch 6997bd9 trên feat/ohmygame-studio-integration. Kế hoạch 221ab34.
- [QA152](qa/ST-22-152/README.md) sửa 50 ca phát lại thiếu trọng số trong bản thử. Kai còn trượt 18/30 và Unit-K nháp 10/30 khi chuyển động. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm chuẩn bị và test. Reviewer độc lập xác nhận 60 chuỗi và nhóm 13 ca ST151. 895 test game, 32 test asset, 6 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo kiểm tra ngắt Jump sau 1–5 bước khi chưa hòa trộn xong.

## 2026-12-21 · ST-22-151 · Vận tốc giày trước Jump

- Nền sạch 09e4ca4 trên feat/ohmygame-studio-integration. Kế hoạch d79f8d1.
- [QA151](qa/ST-22-151/README.md) ghép vận tốc trước Jump của KaiActor đưa 99/117 phép đo khung đầu về ngưỡng. Chỉ chẩn đoán, giữ nguyên runtime, GLB và G1.
- Worker viết phép tính và test. Reviewer độc lập xác nhận 13 chuỗi và 117 phép thử. 895 test game, 32 test asset, 7 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo giữ cách nhả Run của KaiActor đến hết Idle rồi thử chuyển trọng số khi nhảy trên cả hai mẫu.
