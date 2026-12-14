# ST-22-117 · Làm mượt chuyển động xoay trước IK

**Chưa tích hợp.** Chỉnh cùng lúc đùi và cẳng chân phải giảm chênh vận tốc góc cục bộ, nhưng làm tăng chênh vận tốc bàn chân sau IK. GLB, runtime và G1 giữ nguyên.

## Trước IK

Tính vận tốc góc theo cung ngắn từ hai quaternion ở mỗi đầu Run. Nhân bên phải quaternion đang phát với phép xoay có vectơ góc bằng nửa hiệu vận tốc cuối trừ đầu nhân hàm thời gian bậc ba ST115. Phép chỉnh bằng 0 ở hai đầu và ngoài 1/8 khoảng khóa mỗi bên. Không thêm dịch XZ hay xoay mặt phẳng gối.

Từ quaternion quan sát ở biên và cách biên 1/2048 khoảng khóa, ước lượng một phía cho thấy chênh vận tốc góc giảm từ 12,836 xuống 0,100 rad/s ở đùi và từ 24,911 xuống 0,194 rad/s ở cẳng chân khi chỉnh cả hai. Đây là phép đo trong hệ cục bộ trước khi giải IK.

## Sau IK

Đo lại độ cao chân sau xoay rồi dùng IK ST112. Y thấp nhất 0,01987 mm trên 4.609 mẫu ở cả ba bản. Gốc Muzzle không đổi, sai số mục tiêu và chiều dài dưới 0,001 mm. Bảng dùng mẫu trong ở 2048 bước mỗi khoảng, chênh vận tốc tính bằng mm/s. Đếm các đỉnh tăng trên 1e-6 mm/s so với ST112.

| Bản | Mẫu đầu tiếp đất phải cuối vòng | Cực đại toàn thân | Cực đại bàn chân phải | Đỉnh tăng |
|---|---:|---:|---:|---:|
| ST112 | 4604 | 4570 | 613 | 0 |
| Đùi | 4600 | 12161 | 12161 | 850 |
| Cẳng chân | 4607 | 14581 | 14581 | 899 |
| Cả hai | 4604 | 3366 | 3366 | 601 |

Trong 601 đỉnh có 293 thuộc nhóm bàn chân, 213 cẳng chân và 95 đùi. Chỉ bản phối hợp giữ nguyên các khoảng tiếp đất. [Cả 12 phép đo](results.json) vẫn ghi nhận đỉnh tăng. Tiếp theo thử bù hướng bàn chân trong hệ thế giới sau chỉnh hai khớp, trước IK.

## Kiểm tra

Đối chứng hệ số 0 trùng nền. Khi cố ý ép IK chân phải dù không cần nâng, phép đo mẫu trong 64 bước tái hiện sai lệch 0,26949 mm/s của ST116. Ba bản thử đều bỏ qua IK khi không cần nâng.

Từ thư mục này sau khi cài phụ thuộc game, chạy

```sh
sha256sum -c SHA256SUMS
out=$(mktemp)
node run.mjs > "$out"
cmp results.json "$out"
python3 check.py
```

Hai lượt trùng mọi trường chung trước và sau khi thêm đo góc cục bộ. Chế độ --require-eligible với thigh, shin hoặc both đều trả mã 1 như dự kiến.

OWR dùng Graphify xuất sẵn, đối chiếu asset-pipeline-lead với technical-artist trong Game Studio Agent và kiểm Quaternion.multiply trong Three r170. Worker viết kiểm tra Python, Reviewer độc lập đọc mã và phát hiện kiểm tra ban đầu chưa nhận trường rates. Đã sửa và chạy lại. OhMyGame ae46534 đạt kiểm tra cục bộ, catalog 43110 từ chối kết nối. Không gửi job.
