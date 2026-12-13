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

## 2026-12-13 · ST-22-107 · Phối hợp chân phải Run

- Nền sạch a096d7a trên feat/ohmygame-studio-integration. Kế hoạch 266c6a4.
- [QA107](qa/ST-22-107/README.md) thử ba khớp ở khóa 24 trong bộ nhớ. Chênh vận tốc đế giảm 26,4% tại 24 nhưng tăng ở 23 và 25. Cực đại cả đoạn giảm 6,3%.
- Lưới 2.305 và 4.609 mẫu giữ nguyên tiếp đất. Python kiểm lại quaternion, cực đại và RMS. Chưa ghi GLB.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối, không gửi job. G1 mở.
- Tiếp theo so hình ảnh và chuyển động toàn thân quanh khóa 23–25 với ST103 bằng thông số phối hợp đã lưu.

## 2026-12-13 · ST-22-106 · Tiếp xúc chân Run

- Nền sạch ea3f091 trên feat/ohmygame-studio-integration. Kế hoạch b1654d1.
- [QA106](qa/ST-22-106/README.md) kiểm 2.305 mẫu mỗi bản. 302 đỉnh mỗi chân ứng với 300 ID nguồn. Hai lượt khớp byte.
- Loại thử nghiệm Shin.R 25% vì chân phải xuyên mặt phẳng sâu hơn (4,54 → 15,95 mm), dịch 30,58 mm khi tiếp đất và chênh vận tốc đế tăng.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job. GLB giữ nguyên, G1 mở.
- Tiếp theo giữ tư thế tiếp đất và thử phối hợp ba khớp chân phải trong pha trên không quanh khóa 24.

## 2026-12-13 · ST-22-105 · Vận tốc qua biên vòng lặp

- Nền sạch 7d77763 trên feat/ohmygame-studio-integration. Kế hoạch 8e27446.
- [QA105](qa/ST-22-105/README.md) kiểm Idle, Run, Fall. 18 lần LoopRepeat đúng pha, sự kiện, vị trí đỉnh và gốc Muzzle.
- Shin.R khi Run chênh 24,9113 rad/s ở biên và 26,2719 rad/s tại khóa 24. Python kiểm lại 13 kênh quay. Hai báo cáo trùng byte.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, không sửa GLB, G1 còn mở.
- Tiếp theo kiểm tiếp xúc bàn chân và tư thế Run quanh biên và khóa 24 trước khi thử chỉnh.
