# ST-22-113 · Khớp vận tốc cổ chân phải qua biên Run

**Loại bản thử XYZ.** So với ST112, chân phải chạm sớm một mẫu (4603 thay vì 4604), Y nhỏ nhất giảm từ 0,01987 xuống −0,00580 mm. Trên lưới 4.609 mẫu, chân trái giữ cửa sổ tiếp đất. GLB, runtime và G1 giữ nguyên.

## Độ nhạy của phép đo

Dùng cùng sai phân bậc hai ở hai phía, với bước h mang dấu âm tại cuối clip. Công thức ST112 dùng ba điểm 0, h, 2h với hệ số (−3, 4, −1)/(2h). Phép đo bổ sung dùng h, 2h, 3h với hệ số (−5, 8, −3)/(2h). Cả hai cùng ước lượng vận tốc tại biên.

Trên ST109, cực đại chênh vận tốc chân phải thay đổi từ 615,24 đến 659,64 mm/s khi dùng khóa biên, còn mẫu trong cho 613,88 đến 613,80 mm/s. Chuẩn hóa quaternion đầu và cuối trong Float64 vẫn cho 659,64 mm/s khi dùng khóa biên ở 2048. Độ nhạy tập trung ở việc đưa khóa biên vào sai phân, nơi sai số vị trí bị khuếch đại theo 1/h. Chưa cô lập nguồn sai số trong quá trình phát clip.

## Phép thử IK

Ước lượng vận tốc ST112 từ mẫu trong tại 1024 bước mỗi khoảng. Đặt D bằng nửa hiệu vận tốc cuối trừ vận tốc đầu. Cộng D × t × (1 − t/T)² vào mục tiêu cổ chân phải với t là khoảng thời gian đến biên gần nhất và T bằng 1/8 khoảng khóa phía đó. Chỉ áp dụng khi t < T. Hiệu chỉnh bằng 0 ở hai đầu clip, có đạo hàm trái dấu theo thời gian ở hai phía.

[Chênh vận tốc từ mẫu trong](results.json) tính bằng mm/s. Số đỉnh tăng tính trên 6.995 đỉnh so với ST112, ngưỡng 1e-6 mm/s.

| Bước | Cổ chân ST112 | Cổ chân thử | Bàn chân ST112 max | Bàn chân thử max | Đỉnh tăng |
|---:|---:|---:|---:|---:|---:|
| 64 | 3953,75 | 4059,70 | 4098,93 | 4217,39 | 1188 |
| 128 | 828,69 | 809,04 | 945,60 | 976,53 | 520 |
| 256 | 516,66 | 190,80 | 576,61 | 381,24 | 102 |
| 512 | 531,99 | 37,91 | 586,68 | 334,34 | 88 |
| 1024 | 542,58 | 0,36 | 605,11 | 364,29 | 73 |
| 2048 | 545,61 | 9,59 | 612,54 | 371,99 | 73 |

1024 là lưới dùng để chọn D. Ở 2048, cách tính có khóa biên cho 582,94 → 49,28 mm/s tại cổ chân. Cả hai cách đều phát hiện đỉnh xấu đi. Không suy ra độ mượt trong game từ một lưới.

Độ dịch XZ bổ sung lớn nhất 0,0794 mm ở mẫu 5 khi chỉ lấy đỉnh có trọng số bàn chân ≥ 0,9 và Y nền ST112 ≤ 1 mm. Chưa đo trượt so với mặt đường. Gốc Muzzle trùng nền, sai số mục tiêu và thay đổi chiều dài dưới 0,001 mm. Bước tiếp theo chỉ khớp XZ và giữ Y của ST112.

## Tái lập

Từ thư mục này sau khi cài phụ thuộc game, chạy

```sh
sha256sum -c SHA256SUMS
out=$(mktemp)
node run.mjs > "$out"
cmp results.json "$out"
python3 check.py
```

Cảnh báo hồi quy là kết quả dự kiến. Python kiểm đối chứng và dung sai IK. Worker viết metrics.mjs, Orchestrator chạy thử, Reviewer độc lập đọc mã và đề nghị lọc từng đỉnh tiếp đất. Chạy lại sau điều chỉnh chỉ thay đổi peakXZmm. Đã đối chiếu Graphify xuất sẵn với asset-pipeline-lead và technical-artist của Game Studio Agent, kiểm mã QuaternionLinearInterpolant, Quaternion.slerpFlat và PropertyMixer của Three r170. OhMyGame ae46534 kiểm cục bộ, catalog 43110 từ chối kết nối. Không gửi job.
