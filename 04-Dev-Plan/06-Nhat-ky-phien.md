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

## 2026-12-13 · ST-22-101 · GLB nháp Land Arm.L

- Nền sạch 8ca53ad, kế hoạch 808d5a9, nhánh feat/ohmygame-studio-integration.
- [QA101](qa/ST-22-101/README.md) kiểm 177 thời điểm. Trên 45 mẫu mới trong vùng, cực đại giảm từ 0,790 xuống 0,00993 mm. Gốc Muzzle giữ nguyên.
- Chuẩn hóa dấu số 0 khi so JSON. Hai lượt thử và lượt đọc GLB nháp trùng báo cáo. Kiểm byte và preflight đạt. Cập nhật canvas OhMyGame.
- OWR tự review, chưa có review độc lập. Catalog 43110 từ chối kết nối, không gửi job. Runtime, art và G1 mở.
- Tiếp theo kiểm Pose_Check Thigh.L tại 68–69 và 171–172 trên bản sao, giữ các GLB cũ.

## 2026-12-13 · ST-22-100 · Land Arm.L

- Nền sạch c77d40c trên feat/ohmygame-studio-integration. Chốt phép đầu ở 87a6656 và phép bổ sung ở 5480b2f.
- [QA100](qa/ST-22-100/README.md) cho thấy điều kiện đổi dấu của Jump bỏ sót khóa 31–38. Thử riêng hướng tiếp tuyến trong bộ nhớ.
- Cả 45 mẫu trong vùng giảm sai số, 595 ngoài vùng giữ nguyên. Hai lượt mỗi chế độ trùng byte. Kiểm chéo Hermite và vận tốc đạt.
- OWR tự review. OhMyGame catalog 43110 từ chối kết nối, chưa xác minh credit. Không gửi job. G1 mở.
- Tiếp theo kiểm mesh và Muzzle trên nền ST99 với trialValues từ direction.json. Chưa lưu GLB Land.

## 2026-12-12 · ST-22-99 · GLB nháp Jump Thigh.R

- Nền sạch 88f5304, chốt kế hoạch dcae7c5 trên feat/ohmygame-studio-integration.
- [QA99](qa/ST-22-99/README.md) kiểm 6.995 đỉnh trên 90 thời điểm Jump. Hai lượt thử và lượt đọc GLB riêng cho báo cáo trùng byte.
- Trên 25 mẫu mới trong vùng sửa, cực đại 16,44 → 0,2092 mm. Gốc Muzzle giữ nguyên cả 90 mẫu. Đổi ảnh sang trực giao để so cùng góc.
- Đạt 895 test game, 15 animation, 17 asset, lint, build, assets-check. Đã thêm hai tham chiếu OhMyGame.
- OWR tuần tự, tự review. Catalog 43110 từ chối kết nối, chưa xác minh credit. Không gửi job. Hợp đồng runtime, art và G1 mở.
- Tiếp theo kiểm Land Arm.L khóa 38–39, giữ nguyên các bản nháp. Chờ review độc lập.
