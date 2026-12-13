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

## 2026-12-13 · ST-22-103 · GLB nháp Pose_Check

- Nền sạch 762d4ea trên feat/ohmygame-studio-integration. Kế hoạch 13d398f.
- [QA103](qa/ST-22-103/README.md) kiểm 250 thời điểm. Cực đại giảm từ 1,414249 xuống 0,003884 mm trên toàn tập. Gốc Muzzle giữ nguyên.
- Hai báo cáo thử và báo cáo đọc GLB trùng byte. Kiểm 18 tiếp tuyến, preflight và hai ảnh trực giao đạt. Đã thêm tham chiếu OhMyGame.
- OWR tự review. Catalog cổng 43110 từ chối kết nối. Không gửi job. Hợp đồng runtime, art và G1 còn mở.
- Tiếp theo kiểm hồi quy 11 clip và các điểm chuyển trên GLB ST103, giữ nguyên các bản cũ.

## 2026-12-13 · ST-22-102 · Pose_Check Thigh.L

- Nền sạch e7a64da trên feat/ohmygame-studio-integration. Kế hoạch dcecb8d.
- [QA102](qa/ST-22-102/README.md) thử chín cặp tiếp tuyến khóa 65–68 và 167–171 trong bộ nhớ. Cực đại góc trên 900 mẫu giảm từ 0,094320° xuống 0,000027°.
- 55 mẫu cải thiện, 845 giữ nguyên. Hai báo cáo trùng byte. Python kiểm chéo tiếp tuyến, vận tốc và Hermite đạt.
- OWR tự review, chưa có review độc lập. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, không đổi GLB hay G1.
- Tiếp theo kiểm mesh và Muzzle với trialValues ST102 trên GLB ST101 tại mẫu mới, gồm khoảng 64–65 và 166–167.

## 2026-12-13 · ST-22-101 · GLB nháp Land Arm.L

- Nền sạch 8ca53ad, kế hoạch 808d5a9, nhánh feat/ohmygame-studio-integration.
- [QA101](qa/ST-22-101/README.md) kiểm 177 thời điểm. Trên 45 mẫu mới trong vùng, cực đại giảm từ 0,790 xuống 0,00993 mm. Gốc Muzzle giữ nguyên.
- Chuẩn hóa dấu số 0 khi so JSON. Hai lượt thử và lượt đọc GLB nháp trùng báo cáo. Kiểm byte và preflight đạt. Cập nhật canvas OhMyGame.
- OWR tự review, chưa có review độc lập. Catalog 43110 từ chối kết nối, không gửi job. Runtime, art và G1 mở.
- Tiếp theo kiểm Pose_Check Thigh.L tại 68–69 và 171–172 trên bản sao, giữ các GLB cũ.
