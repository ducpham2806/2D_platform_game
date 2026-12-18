# ST-22-93 · Cô lập sai lệch Jump tại khớp đùi phải

Ở 95,75 ms, góc quay cục bộ Thigh.R của bản thử lệch 0,9981° so với Blender. Thay riêng góc quay này bằng giá trị Blender trong bộ nhớ làm sai số đỉnh lớn nhất giảm từ **13,75957 mm xuống 0,06144 mm**. Thay riêng góc quay Pelvis cho kết quả 13,75959 mm. Vì vậy nên kiểm tra kênh quay Thigh.R trước. Phép đo chưa xác định lỗi nằm ở tiếp tuyến, cách xuất hay cách nội suy.

## Sai số đỉnh lớn nhất trên toàn mesh (mm)

| Mẫu ST92 | Bản gốc | Bản đổi dấu | Đổi dấu và thay Pelvis | Đổi dấu và thay Thigh.R |
|---|---:|---:|---:|---:|
| 1-1 | 1,14620 | 1,12131 | 1,12131 | 0,00939 |
| 1-49 | 1022,04053 | 13,75957 | 13,75959 | 0,06144 |
| 1-50 | 522,50074 | 13,45105 | 13,45107 | 0,05835 |
| 1-51 | 337,97976 | 13,13312 | 13,13314 | 0,05521 |
| 1-99 | 0,02928 | 0,00927 | 0,00926 | 0,00298 |

[Chi tiết hai bản](results.json) ghi khoảng cách theo mét và góc theo độ. Trên cả hai bản, thay Thigh.R cho cùng sai số cực đại ở từng mẫu. Sai lệch góc Pelvis đo được tối đa khoảng 0,000003°. Giá trị góc 0 có thể do làm tròn số.

## Kiểm tra và tái lập

- [Kế hoạch 555a24c](plan.md) chốt trước năm thời điểm của [ST92](../ST-22-92/README.md) giữa khóa 11 và 12. [Blender](source.py) dùng pose đã đánh giá, đổi hệ trục theo tree.py và joints.py của bộ xuất glTF 4.3.2. Kiểm tra đồng hồ, vị trí Muzzle, trạng thái sau khôi phục và SHA nguồn. Blender vẫn cảnh báo enum View3DShading.
- [Three r170](measure.mjs) kiểm SHA hai GLB và quan hệ cha con, tạo 30 rig độc lập mỗi lượt. Mỗi lần đo so 6.995 đỉnh với 6.832 ID nguồn. Mười đối chứng khớp ID đỉnh cực đại và sai số ST92 trong 10⁻¹² m. Đây là dung sai tái lập phép tính, chưa đặt ngưỡng chất lượng hoạt ảnh.
- Hai lượt chạy cho JSON giống từng byte. Chạy từ gốc repo với Blender, Node và thư viện game hiện có.

```sh
node 04-Dev-Plan/qa/ST-22-93/measure.mjs | cmp - 04-Dev-Plan/qa/ST-22-93/results.json
```

OWR tuần tự theo Game Studio Agent 4bb7c55. Tra graphify-out/graph.json rồi đối chiếu vai trò technical-artist trong asset-pipeline-lead.md. Cấu trúc xương lấy trực tiếp từ Blender và GLB. Tác giả tự kiểm tra, review độc lập chờ xác nhận credit. Catalog cổng 43110 không kết nối được.

Hai GLB vẫn là bản nháp. Các lần thay góc chỉ tác động đến bản sao trong bộ nhớ. Chưa sửa runtime, chưa duyệt art hay G1. Tiếp theo đối chiếu giá trị và tiếp tuyến quaternion Thigh.R trong GLB với Blender ở hai đầu khoảng và kiểm tra nội suy trên mẫu mới.
