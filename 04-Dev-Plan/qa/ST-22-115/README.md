# ST-22-115 · Xoay mặt phẳng gối phải của Unit-K

**Chưa tích hợp.** Cả tám bản thử giữ nguyên các khoảng tiếp đất trên 4.609 mẫu Run. Tất cả vẫn có đỉnh tăng chênh vận tốc ở điểm nối so với IK ST112. GLB, runtime và G1 giữ nguyên.

## Phép thử

Giữ hiệu chỉnh XZ của [ST114](../ST-22-114/README.md). Xoay hướng gập gối phải quanh trục từ hông tới mục tiêu cổ chân đã chuẩn hóa. Với t là thời gian tới biên gần nhất, T bằng 1/8 khoảng khóa phía đó, góc xoay là ω × t × (1 − t/T)² khi t < T và bằng 0 ngoài vùng này. Tốc độ ở hai đầu có dấu ngược nhau. Bản XZ có ω = 0.

Y nhỏ nhất toàn thân đạt 0,01987 mm. Gốc Muzzle trùng nền. Sai số vị trí mục tiêu tối đa 0,000185 mm và thay đổi chiều dài xương tối đa 0,000102 mm. Các chỉ số này chỉ áp dụng cho mẫu đo trong bộ nhớ.

## Kết quả

[Hai phép đo trên sáu lưới](results.json) dùng cùng công thức ST113. Tính mức tăng chênh vận tốc của từng đỉnh so với ST112, ngưỡng 1e-6 mm/s. Cột cực đại lấy giá trị lớn nhất trong 12 phép đo, đều rơi vào lưới 64 bước dùng mẫu trong. Hai cột cuối đếm đỉnh tăng trên lưới 2048 bước dùng mẫu trong, nhóm theo xương có trọng số lớn nhất.

| ω (rad/s) | Cực đại (mm/s) | Đùi phải | Cẳng chân phải |
|---:|---:|---:|---:|
| −1 | 464,48 | 42 | 142 |
| −0,5 | 464,65 | 39 | 142 |
| −0,25 | 464,91 | 35 | 138 |
| −0,125 | 465,08 | 35 | 142 |
| 0 | 465,27 | 39 | 142 |
| 0,125 | 465,50 | 39 | 142 |
| 0,25 | 465,75 | 39 | 142 |
| 0,5 | 466,34 | 39 | 142 |
| 1 | 467,84 | 36 | 142 |

Theo [kế hoạch](plan.md), −1 rad/s đứng đầu nhưng chỉ giảm cực đại 0,80 mm/s so với XZ. Trên lưới 2048 dùng mẫu trong, cực đại lại tăng từ 285,59 lên 291,83 mm/s. Mức −0,25 giảm số đỉnh tăng từ 181 xuống 173 trên lưới đó nhưng vẫn có mức tăng tới 286,95 mm/s. Tiếp theo đo độ nhạy từng đỉnh theo X, Z và góc gối để kiểm tra liệu có hướng cùng cải thiện cả ba nhóm chuyển động.

## Tái lập và review

Từ thư mục này với phụ thuộc game đã cài, chạy

```sh
(cd ../ST-22-113 && sha256sum -c SHA256SUMS)
(cd ../ST-22-114 && sha256sum -c SHA256SUMS)
sha256sum -c SHA256SUMS
out=$(mktemp)
node run.mjs > "$out"
cmp results.json "$out"
python3 check.py
```

Hai lượt khớp byte. Python đối chiếu ST112 và XZ với báo cáo ST114. Chế độ `--require-eligible=-1` trả mã 1, tương tự bảy tốc độ còn lại và XZ.

OWR dùng Graphify đã xuất và đối chiếu vai trò asset-pipeline-lead với technical-artist trong Game Studio Agent. Kiểm mã Vector3.applyAxisAngle trong Three r170. Orchestrator thực hiện thử nghiệm, Worker viết kiểm tra Python, Reviewer độc lập đọc mã. OhMyGame ae46534 đạt kiểm tra cục bộ. Catalog 43110 từ chối kết nối, không gửi job.
