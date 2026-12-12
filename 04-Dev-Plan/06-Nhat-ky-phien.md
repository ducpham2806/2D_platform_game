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

## 2026-12-12 · ST-22-93 · Cô lập sai lệch Jump của Unit-K

- Bắt đầu từ nhánh sạch `feat/ohmygame-studio-integration` tại `1652d7d`. Kế hoạch chốt ở `555a24c`.
- [Báo cáo và mã đo](qa/ST-22-93/README.md) so góc quay cục bộ Thigh.R và Pelvis tại năm thời điểm giữa khóa 11–12.
- Ở 95,75 ms, Thigh.R lệch 0,9981° trên bản đổi dấu. Thay riêng góc này trong bộ nhớ làm sai số đỉnh lớn nhất giảm từ 13,75957 xuống 0,06144 mm. Thay Pelvis vẫn lệch 13,75959 mm.
- Hai lượt độc lập về tiến trình cho JSON giống từng byte. Cả 10 đối chứng khớp ST92. Hai GLB nháp, nguồn và runtime nguyên trạng. G1 còn mở.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- OWR tuần tự theo Game Studio Agent, tra đồ thị Graphify đã xuất rồi đối chiếu nguồn. Tự kiểm tra, chờ xác nhận credit cho review độc lập. Catalog cổng 43110 không kết nối được. Không gửi job hoặc mua gói.
- Tiếp theo đối chiếu giá trị và tiếp tuyến quaternion Thigh.R ở hai khóa với Blender, kiểm tra nội suy trên mẫu mới trước khi sửa asset.

## 2026-12-12 · ST-22-92 · Đo giữa các khóa của Unit-K

- Bắt đầu từ nhánh sạch `feat/ohmygame-studio-integration` tại `8f39ecb`. Chốt [kế hoạch](qa/ST-22-92/plan.md) ở `4b0010f`.
- Đo 25 mẫu mới trong năm khoảng đổi dấu của Jump, Land và Pose_Check. Dùng hai GLB ST91 nguyên trạng, không xuất lại.
- [Kết quả](qa/ST-22-92/README.md) cho thấy sai số đỉnh lớn nhất trên tập mới giảm từ 1,735 m xuống 13,76 mm. Mức 0,581 µm chỉ đúng với tập cũ.
- Hai lượt Blender và Three r170 cho JSON giống từng byte. Cảnh báo enum hiển thị của Blender vẫn còn. Không đổi runtime hay VFX.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB hiện hành và OhMyGame project, preview, canvas.
- OWR tuần tự, tự kiểm tra. Review độc lập chờ xác nhận credit. Catalog cổng 43110 không kết nối được. Không gửi job hoặc mua gói.
- Hai GLB vẫn là bản nháp. Chưa duyệt art, hợp đồng runtime hay G1.
- Tiếp theo so góc quay cục bộ Thigh.R và khớp cha của Jump quanh khóa 11–12, ưu tiên thời điểm 95,75 ms.

## 2026-12-12: Lượt giờ · ST-22-91 full action bundle study

- Nhánh `feat/ohmygame-studio-integration` bắt đầu sạch tại `5121bd4`. Kế hoạch `f39dd86` được chốt trước khi xuất. PR #18 vẫn là bản nháp.
- Em kiểm tra bộ lọc trong bộ nhớ, giữ 11 bản sao và loại 12 action nguồn. Dữ liệu trở về trạng thái ban đầu sau khi dọn.
- Blender xuất một GLB đủ 11 clip, dùng Shoot ZeroTangent. Em tạo thêm một bản thử đổi dấu quaternion. Không lưu lại nguồn hoặc xuất lần hai.
- Hai bản giữ 6.995 đỉnh xuất tương ứng 6.832 ID nguồn, 3.626 tam giác, 13 khớp và 6 vật liệu. Bản thử đổi 2.520 bit dấu trên 210 khóa của 4 kênh.
- Trên 75 dòng ở 74 thời điểm phân theo clip, sai số đỉnh lớn nhất giảm từ 1,342 m xuống 0,581 µm. Sai số vị trí Muzzle lớn nhất của bản thử là 0,630 µm.
- Shoot có 45 dòng. Mỗi clip khác chỉ đo đầu, giữa và cuối. Năm khoảng đổi dấu trong Jump, Land và Pose_Check chưa được đo bên trong.
- Hai lượt chỉ đọc khớp 10 báo cáo. Ba ảnh Three r170 cho thấy tư thế Shoot, Run và Land. Cả hai GLB vẫn là bản nháp.
- Canvas thêm 2 tham chiếu, tổng cộng 211 nút trên 3 bảng và 128 asset. Giữ nguyên runtime, VFX, nguồn và 3.995 tệp được bảo vệ. Đã lưu trữ nguyên mục ST-22-88.
- Đạt 895 kiểm thử game, 15 kiểm thử animation, 17 kiểm thử asset, lint, format, build, kiểm tra 5 GLB hiện hành, tài liệu và bộ kiểm tra OhMyGame.
- OWR thực hiện tuần tự và tự kiểm tra. Review độc lập ST-22-89 đến 91 còn chờ xác nhận credit. Catalog cục bộ không kết nối được. Không gửi job hay mua gói.
- [Hồ sơ QA](qa/ST-22-91/README.md) và [hai GLB nháp](../05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study/README.md) lưu kết quả và giới hạn.
- Tiếp theo, chốt mẫu giữa và sát biên cho năm khoảng còn thiếu, rồi đo chỉ đọc. Còn phải kiểm rig, socket, controller, VFX, hai phòng, art và G1 trước khi tích hợp.
