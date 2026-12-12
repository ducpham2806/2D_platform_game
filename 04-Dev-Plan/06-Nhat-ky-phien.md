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

## 2026-12-12 · ST-22-96 · Vận tốc Blender và tiếp tuyến chung của Jump

- Bắt đầu sạch tại `5cf6194` trên nhánh `feat/ohmygame-studio-integration`. [Kế hoạch](qa/ST-22-96/plan.md) chốt ở `89543bb` và `1d1998f` trước khi đo.
- [Kết quả](qa/ST-22-96/README.md) đo hai phía khóa 11 và 12, chênh lệch lớn nhất 0,00271 rad/s. Tiếp tuyến chung trong bộ nhớ loại bỏ bước nhảy vận tốc ở hai khóa.
- Trên 15 mẫu mới, cả 5 mẫu giữa hai khóa tốt hơn nhưng 8 mẫu bên cạnh xấu hơn. Cực đại khoảng 10–11 tăng từ 12,111 lên 13,951 mm. Giữ nguyên GLB nháp, runtime và G1.
- Hai lượt JSON trùng từng byte, 26 đối chứng khớp ST95. Python kiểm lại vận tốc và tiếp tuyến. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo so out10 với Blender và đo độ dài quaternion trước chuẩn hóa trên khoảng 10–11.

## 2026-12-12 · ST-22-95 · Kiểm tra độ liên tục của Jump

- Bắt đầu sạch tại `236ab3e` trên nhánh `feat/ohmygame-studio-integration`. Chốt [kế hoạch](qa/ST-22-95/plan.md) ở `f0eeac2`.
- [Kết quả](qa/ST-22-95/README.md) so 5 cấu hình tại 26 thời điểm. Thay riêng out11 giảm cực đại trên 8 mẫu mới trong khoảng từ 16,729 xuống 0,124 mm nhưng gây bước nhảy vận tốc góc 17,34 rad/s tại khóa 11.
- Thay cả hai giảm còn 0,103 mm nhưng vẫn gây bước nhảy. Sáu mẫu ngoài khoảng không đổi. Giữ nguyên GLB nháp và runtime, G1 mở.
- Hai lượt cho JSON giống từng byte. Python đọc GLB xác nhận cả 10 bước nhảy. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo đo vận tốc Blender hai phía khóa 11 và 12. Nếu nguồn trơn, thử đạo hàm chung trên cả ba khoảng từ khóa 10 đến 13.

## 2026-12-12 · ST-22-94 · Tiếp tuyến Jump của Unit-K

- Bắt đầu sạch tại `eb0fdf8` trên nhánh `feat/ohmygame-studio-integration`. Chốt [kế hoạch](qa/ST-22-94/plan.md) trước khi đo ở `bd7d9b8`.
- Tiếp tuyến ra khóa 11 của Thigh.R trên bản đổi dấu gần như ngược hướng với ước lượng Blender sau phép chiếu.
- [Thử nghiệm](qa/ST-22-94/README.md) thay hai tiếp tuyến trong bộ nhớ giảm sai số đỉnh lớn nhất trên 7 mẫu mới từ 16,363 xuống 0,107 mm. Cả 5 mẫu cũ cũng cải thiện.
- Hai lượt cho JSON giống từng byte. Kiểm lại 24 góc bằng Hermite và 5 đối chứng ST93. Không ghi GLB hoặc thay runtime. G1 mở.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- OWR tuần tự, tra Graphify rồi kiểm mã nguồn. Tự review, chưa xác nhận credit cho review độc lập. Catalog 43110 không kết nối được. Không gửi job hoặc mua gói.
- Tiếp theo thử riêng từng tiếp tuyến, đo hai phía khóa 11–12 và kiểm tra tính liên tục trước khi sửa asset.
