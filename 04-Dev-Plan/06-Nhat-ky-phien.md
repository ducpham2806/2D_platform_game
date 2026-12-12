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

## 2026-12-12 · ST-22-93 · Cô lập sai lệch Jump của Unit-K

- Bắt đầu từ nhánh sạch `feat/ohmygame-studio-integration` tại `1652d7d`. Kế hoạch chốt ở `555a24c`.
- [Báo cáo và mã đo](qa/ST-22-93/README.md) so góc quay cục bộ Thigh.R và Pelvis tại năm thời điểm giữa khóa 11–12.
- Ở 95,75 ms, Thigh.R lệch 0,9981° trên bản đổi dấu. Thay riêng góc này trong bộ nhớ làm sai số đỉnh lớn nhất giảm từ 13,75957 xuống 0,06144 mm. Thay Pelvis vẫn lệch 13,75959 mm.
- Hai lượt độc lập về tiến trình cho JSON giống từng byte. Cả 10 đối chứng khớp ST92. Hai GLB nháp, nguồn và runtime nguyên trạng. G1 còn mở.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- OWR tuần tự theo Game Studio Agent, tra đồ thị Graphify đã xuất rồi đối chiếu nguồn. Tự kiểm tra, chờ xác nhận credit cho review độc lập. Catalog cổng 43110 không kết nối được. Không gửi job hoặc mua gói.
- Tiếp theo đối chiếu giá trị và tiếp tuyến quaternion Thigh.R ở hai khóa với Blender, kiểm tra nội suy trên mẫu mới trước khi sửa asset.
