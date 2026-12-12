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

## 2026-12-12 · ST-22-99 · GLB nháp Jump Thigh.R

- Nền sạch 88f5304, chốt kế hoạch dcae7c5 trên feat/ohmygame-studio-integration.
- [QA99](qa/ST-22-99/README.md) kiểm 6.995 đỉnh trên 90 thời điểm Jump. Hai lượt thử và lượt đọc GLB riêng cho báo cáo trùng byte.
- Trên 25 mẫu mới trong vùng sửa, cực đại 16,44 → 0,2092 mm. Gốc Muzzle giữ nguyên cả 90 mẫu. Đổi ảnh sang trực giao để so cùng góc.
- Đạt 895 test game, 15 animation, 17 asset, lint, build, assets-check. Đã thêm hai tham chiếu OhMyGame.
- OWR tuần tự, tự review. Catalog 43110 từ chối kết nối, chưa xác minh credit. Không gửi job. Hợp đồng runtime, art và G1 mở.
- Tiếp theo kiểm Land Arm.L khóa 38–39, giữ nguyên các bản nháp. Chờ review độc lập.

## 2026-12-12 · ST-22-98 · Đối chiếu toàn kênh Jump Thigh.R

- Bắt đầu sạch tại `3f25c75` trên nhánh `feat/ohmygame-studio-integration`. [Kế hoạch](qa/ST-22-98/plan.md) chốt ở `2a3677d`.
- [Kết quả](qa/ST-22-98/README.md) so 29 khóa. Trong 11 khóa đổi dấu, chỉ khóa 8–11 có cả hai tiếp tuyến ngược hướng với Blender và đủ điều kiện thử.
- Thử đồng bộ trong bộ nhớ giảm sai số góc lớn nhất từ 1,207398° xuống 0,008808° trên 140 mẫu. Cả 25 mẫu chịu tác động cải thiện, 115 mẫu khác giữ nguyên. Không thêm bước nhảy vận tốc. GLB nháp và runtime giữ nguyên, G1 mở.
- Hai lượt JSON trùng từng byte. Python kiểm 280 góc và 54 độ nhảy. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo dùng trialValues ST98 để kiểm toàn mesh và Muzzle ở khoảng 7–12, hai khoảng kề và mẫu hồi quy trước khi tạo GLB nháp mới.

## 2026-12-12 · ST-22-97 · Hướng tiếp tuyến Jump tại khóa 10–11

- Bắt đầu sạch tại `e5e87fd` trên nhánh `feat/ohmygame-studio-integration`. [Kế hoạch](qa/ST-22-97/plan.md) chốt ở `73fffd1`.
- [Kết quả](qa/ST-22-97/README.md) cho thấy cả out10 và in11 sau phép chiếu đều gần như ngược hướng so với Blender. Chỉ bỏ thành phần dọc vẫn lệch tới 11,484 mm trên 10 mẫu mới.
- Thay cả hai trong bộ nhớ giảm cực đại từ 12,374 xuống 0,124 mm nhưng tạo bước nhảy vận tốc ở hai khóa. Giữ nguyên GLB nháp, runtime và G1.
- Hai lượt JSON trùng từng byte. Python kiểm lại độ dài quaternion, 90 góc và 12 bước nhảy. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo đối chiếu hướng tiếp tuyến toàn kênh Jump Thigh.R với các khóa đã đổi dấu ST91 trước khi thử sửa đồng bộ.
