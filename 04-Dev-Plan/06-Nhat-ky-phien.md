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

## 2026-12-13 · ST-22-105 · Vận tốc qua biên vòng lặp

- Nền sạch 7d77763 trên feat/ohmygame-studio-integration. Kế hoạch 8e27446.
- [QA105](qa/ST-22-105/README.md) kiểm Idle, Run, Fall. 18 lần LoopRepeat đúng pha, sự kiện, vị trí đỉnh và gốc Muzzle.
- Shin.R khi Run chênh 24,9113 rad/s ở biên và 26,2719 rad/s tại khóa 24. Python kiểm lại 13 kênh quay. Hai báo cáo trùng byte.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, không sửa GLB, G1 còn mở.
- Tiếp theo kiểm tiếp xúc bàn chân và tư thế Run quanh biên và khóa 24 trước khi thử chỉnh.

## 2026-12-13 · ST-22-104 · Hồi quy 11 clip Unit-K

- Nền sạch 4da23f1 trên feat/ohmygame-studio-integration. Chốt kế hoạch 1f98e3d.
- [QA104](qa/ST-22-104/README.md) kiểm 402 mẫu ở 60 Hz, phát lại 517 mẫu cũ trên ST103. Chỉ 10 mẫu khác ST91 trong vùng sửa.
- 13 điểm nối giữ độ lệch cũ. Cả 26 lần so với rig mới khớp. Hai báo cáo trùng byte, phép thử sai bước thời gian bị phát hiện.
- OWR tự review. Catalog OhMyGame cổng 43110 từ chối kết nối. Không gửi job. GLB vẫn nháp, G1 mở.
- Tiếp theo kiểm LoopRepeat và vận tốc khi Idle, Run, Fall qua biên vòng lặp.

## 2026-12-13 · ST-22-103 · GLB nháp Pose_Check

- Nền sạch 762d4ea trên feat/ohmygame-studio-integration. Kế hoạch 13d398f.
- [QA103](qa/ST-22-103/README.md) kiểm 250 thời điểm. Cực đại giảm từ 1,414249 xuống 0,003884 mm trên toàn tập. Gốc Muzzle giữ nguyên.
- Hai báo cáo thử và báo cáo đọc GLB trùng byte. Kiểm 18 tiếp tuyến, preflight và hai ảnh trực giao đạt. Đã thêm tham chiếu OhMyGame.
- OWR tự review. Catalog cổng 43110 từ chối kết nối. Không gửi job. Hợp đồng runtime, art và G1 còn mở.
- Tiếp theo kiểm hồi quy 11 clip và các điểm chuyển trên GLB ST103, giữ nguyên các bản cũ.
