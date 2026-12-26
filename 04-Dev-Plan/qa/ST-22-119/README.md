# ST-22-119 · Tách vận tốc bàn chân phải tại điểm nối Run

**Với bản bù hướng toàn phần, nên kiểm tra cao độ cổ chân trước IK.** Trong cả 12 phép đo, đỉnh 695 có chênh vận tốc lớn nhất trên bàn chân phải. Dịch chuyển tâm cổ chân sau IK đóng góp 89–93% khi chiếu lên hướng chênh vận tốc tại đỉnh đó. Thành phần dọc đã lớn trước IK. Kết luận chỉ áp dụng tại biên Run của bản nháp. Không thay đổi GLB, runtime hay G1.

## Kết quả

Dùng ba mẫu bên trong mỗi phía ở 2048 bước mỗi khoảng. Đơn vị mm/s. Các cột tâm, xoay và dư là hình chiếu có dấu tại đỉnh cực đại của từng hàng. Chỉ cộng trong cùng hàng. Số đã làm tròn.

| Bản | Đỉnh | Tổng | Tâm sau IK | Xoay | Dư |
|---|---:|---:|---:|---:|---:|
| ST112 | 4813 | 612,54 | 458,42 | 154,12 | 0,002 |
| ST117 cả hai khớp | 695 | 3365,52 | 1299,71 | 2065,81 | <0,01 |
| ST118 bù 50% | 695 | 2452,67 | 1370,88 | 1081,79 | <0,01 |
| ST118 bù 100% | 695 | 1627,70 | 1458,37 | 169,33 | <0,01 |

Ở mức bù 100%, vectơ chênh vận tốc tâm trước IK theo X, Y, Z là (−67,09, −1465,73, −38,44). Riêng Y của ST112 là +178,74. IK cộng khoảng +1,99 theo Y cho bản bù toàn phần ở lưới này. Với mẫu trong 64 bước, độ lớn hiệu chỉnh IK lên tới 810,92 nên không ngoại suy số đo mịn cho mọi lưới.

Trên cả 302 đỉnh ở 2048 bước phía trong, RMS phần xoay giảm từ 2076,76 khi chỉnh hai khớp xuống 212,97 khi bù toàn phần, ngang ST112. RMS tổng của bản bù toàn phần vẫn là 1375,88 so với 517,52 của ST112. Bước tiếp theo thử giữ cao độ cổ chân gốc khi chỉnh hai khớp và bù hướng, rồi đo lại toàn chu kỳ và tiếp đất.

## Cách kiểm

Với mỗi đỉnh có trọng số FootR ≥ 0,9, lấy vectơ từ tâm cổ chân tới đỉnh ở đầu vòng ST112, đổi về hệ quay của bàn chân. Tại từng mẫu, xoay vectơ cố định này theo hướng thế giới của FootR. Phần dư là vị trí thực trừ tâm và vectơ đã xoay, gồm cả biến dạng, tỷ lệ và sai số số học. Dùng cùng phép sai phân tuyến tính ST113 cho từng thành phần, lấy vận tốc đầu trừ cuối. Tách tâm sau IK thành tâm trước IK cộng dịch chuyển do IK.

[48 trường hợp](results.json) gồm bốn bản, sáu lưới và hai cách đo. Node kiểm từng đỉnh với sai số tái dựng lớn nhất dưới 2e-8 mm/s. Python đối chiếu cực đại toàn thân, bàn chân, tâm với ST118 và kiểm vectơ tại đỉnh cực đại. Hai lượt chạy khớp byte.

Từ thư mục này sau khi cài phụ thuộc game, chạy

```sh
sha256sum -c SHA256SUMS
(cd ../ST-22-113 && sha256sum -c SHA256SUMS)
(cd ../ST-22-118 && sha256sum -c SHA256SUMS)
out=$(mktemp)
node run.mjs > "$out"
cmp results.json "$out"
python3 check.py
```

OWR dùng Graphify xuất sẵn, đối chiếu asset-pipeline-lead với technical-artist trong Game Studio Agent và kiểm Vector3.applyQuaternion của Three r170. Worker viết kiểm tra Python, Reviewer độc lập đọc mã, Orchestrator thực hiện phép đo và kiểm tra. OhMyGame ae46534 đạt kiểm tra cục bộ. Catalog 43110 từ chối kết nối, không gửi job.
