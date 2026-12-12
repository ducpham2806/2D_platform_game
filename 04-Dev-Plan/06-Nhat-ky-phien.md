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

## 2026-12-12 · ST-22-96 · Vận tốc Blender và tiếp tuyến chung của Jump

- Bắt đầu sạch tại `5cf6194` trên nhánh `feat/ohmygame-studio-integration`. [Kế hoạch](qa/ST-22-96/plan.md) chốt ở `89543bb` và `1d1998f` trước khi đo.
- [Kết quả](qa/ST-22-96/README.md) đo hai phía khóa 11 và 12, chênh lệch lớn nhất 0,00271 rad/s. Tiếp tuyến chung trong bộ nhớ loại bỏ bước nhảy vận tốc ở hai khóa.
- Trên 15 mẫu mới, cả 5 mẫu giữa hai khóa tốt hơn nhưng 8 mẫu bên cạnh xấu hơn. Cực đại khoảng 10–11 tăng từ 12,111 lên 13,951 mm. Giữ nguyên GLB nháp, runtime và G1.
- Hai lượt JSON trùng từng byte, 26 đối chứng khớp ST95. Python kiểm lại vận tốc và tiếp tuyến. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo so out10 với Blender và đo độ dài quaternion trước chuẩn hóa trên khoảng 10–11.
