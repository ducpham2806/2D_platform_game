# ST-22-100 · Land Arm.L của Unit-K

**Thử nghiệm trong bộ nhớ.** Chưa ghi GLB hay thay runtime. Đo góc quay cục bộ so với Blender 4.3.2 trên cả 128 khoảng của Land, khóa đếm từ 0. Mỗi phép thử dùng 897 thời điểm để ước lượng và 640 thời điểm riêng để kiểm. Hai tập kiểm không trùng nhau.

| Phép thử trên bản SignGuard ST91 | Khóa sửa | Góc lệch lớn nhất trước | Sau |
|---|---|---:|---:|
| [Điều kiện Jump](plan.md) | Không có | 0,088827° | 0,088827° |
| [Thử theo hướng](followup.md) | 31–38 | 0,087590° | 0,000089° |

[Phép đầu](results.json) cho thấy khóa 39 đã đổi dấu và tiếp tuyến cùng hướng Blender. Ở khóa 31–38, cả hai tiếp tuyến ngược hướng dù giá trị khóa không đổi dấu. Do đó điều kiện đổi dấu của Jump bỏ sót cả tám khóa. Đã lưu kết quả này trước khi thử tiếp tại 5480b2f.

[Phép bổ sung](direction.json) giữ nguyên giá trị khóa và thời gian. Sai số giảm trên 45/45 mẫu thuộc chín khoảng từ 30–31 đến 38–39, RMS từ 0,040953° xuống 0,000038°. 595 mẫu còn lại giữ nguyên. Cực đại ban đầu tại 27% khoảng 38–39, sau thử tại 47% khoảng 34–35. Chưa suy rộng sang clip khác.

## Tái lập từ gốc repo

```sh
d=04-Dev-Plan/qa/ST-22-100
node "$d/measure.mjs" | cmp - "$d/results.json"
node "$d/measure.mjs" --direction | cmp - "$d/direction.json"
python "$d/check.py"
(cd "$d" && sha256sum -c SHA256SUMS)
```

Hai lượt mỗi chế độ trùng byte. Kiểm Python đọc GLB trực tiếp, tính Hermite và vận tốc, chênh góc với Three r170 dưới 0,000005°. Có cảnh báo RNA View3DShading khi mở nguồn. Kiểm SHA và trạng thái sau đo đạt.

Game Studio Agent OWR tuần tự, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md và bộ nội suy quaternion trong GLTFLoader.js. OhMyGame ae46534 kiểm canvas cục bộ. Catalog 43110 từ chối kết nối, chưa xác minh provider và credit. Không gửi tác vụ tạo asset.

Tiếp theo dùng trialValues trong direction.json để kiểm toàn mesh và Muzzle ở mẫu mới trên nền ST99. Chưa kiểm phản hồi toàn thân, hợp đồng runtime, art hay G1.
