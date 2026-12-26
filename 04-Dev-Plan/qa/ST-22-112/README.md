# ST-22-112 · IK hai khớp cho Run

**Giữ bản thử ngoài game.** IK xử lý xuyên sàn tại các mẫu và giữ chiều dài chân trong dung sai. Chênh vận tốc ở điểm nối vẫn tăng tại một số đỉnh trên mọi lưới. GLB ST103, runtime và G1 giữ nguyên.

## Phép thử

Dùng bản ST109 trong bộ nhớ như [ST111](../ST-22-111/README.md). Ở hai phía điểm nối, độ cao chân phải cách biên một bước 1/128 khóa lần lượt khoảng 0,20 và −0,14 mm. Chọn mức nâng 0,6 mm để bao phủ độ sâu bốn bước đầu (0,55 mm) và còn dư dưới ngưỡng tiếp đất 1 mm. Khi chân cao từ 0 đến 1 mm, giảm dần bằng đa thức bậc ba. Khi chân thấp, chuyển trơn sang bù độ sâu cộng 0,02 mm. Hàm nâng theo độ cao có đạo hàm bằng 0 ở Y=0. Điều này chưa bảo đảm vận tốc của chân liên tục theo thời gian.

Giải tam giác hông, gối, cổ chân theo hướng gập gối hiện có. Xoay đùi và cẳng chân, bù hướng bàn chân rồi khôi phục quaternion sau từng mẫu. Mức nâng lớn nhất 4,557 mm. Sai số mục tiêu cổ chân tối đa 0,000185 mm, thay đổi chiều dài đoạn xương tối đa 0,000102 mm. Gốc Muzzle giữ nguyên. Chưa đo sai số góc bàn chân, trượt chân hay xem chuyển động trong game.

## Đối chiếu

Hai lưới toàn chu kỳ 2.305 và 4.609 mẫu giữ nguyên cửa sổ tiếp đất của từng chân. Y thấp nhất tăng từ −4,537 lên 0,01987 mm. Chênh vị trí lớn nhất giữa hai đầu vòng giảm từ 0,000300 xuống 0,000298 mm.

[Chênh vận tốc ở biên](results.json) đo bằng sai phân một phía bậc hai như ST111, đơn vị mm/s. Đếm trên 6.995 đỉnh toàn thân với mức tăng lớn hơn 1e-6 mm/s. Bốn hàng cuối chỉ đo ở biên.

| Bước mỗi khoảng | Chân phải gốc | Chân phải IK | Số đỉnh tăng | Tăng lớn nhất |
|---:|---:|---:|---:|---:|
| 64 | 615,24 | 777,50 | 272 | 445,76 |
| 128 | 616,65 | 567,26 | 143 | 94,93 |
| 256 | 619,49 | 598,26 | 75 | 25,72 |
| 512 | 625,19 | 619,21 | 50 | 15,60 |
| 1024 | 636,64 | 636,08 | 47 | 13,69 |
| 2048 | 659,64 | 660,45 | 352 | 13,22 |

Ngay cả đối chứng cũng thay đổi khi thu nhỏ bước. Không suy ra vận tốc tức thời từ lưới cuối. Tiếp theo kiểm độ ổn định số của phép đo và thử khớp vận tốc mục tiêu cổ chân qua biên.

## Tái lập và review

Từ thư mục này với phụ thuộc game đã cài, chạy

```sh
sha256sum -c SHA256SUMS
out=$(mktemp)
node run.mjs > "$out"
cmp results.json "$out"
python3 check.py
```

Python kiểm báo cáo và phát cảnh báo hồi quy. Hai lượt chạy khớp các số đo toàn chu kỳ trước và sau khi thêm bốn phép đo biên. OWR dùng Graphify đã xuất và đối chiếu vai trò asset-pipeline-lead với technical-artist trong Game Studio Agent, kiểm Quaternion.setFromUnitVectors và AnimationMixer.setTime của Three r170. Orchestrator thực hiện IK, Worker viết kiểm tra Python, Reviewer độc lập đọc kế hoạch và mã IK. OhMyGame ae46534 kiểm cục bộ, catalog 43110 từ chối kết nối. Không gửi job.
