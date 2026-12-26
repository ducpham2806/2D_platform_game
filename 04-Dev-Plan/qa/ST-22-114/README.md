# ST-22-114 · Khớp vận tốc ngang của cổ chân Unit-K

**Chưa tích hợp cả ba bản thử.** Giữ mục tiêu Y của ST112 đã khắc phục lỗi tiếp đất của bản XYZ ở ST113. Chênh vận tốc vẫn tăng tại một số đỉnh của chân phải. GLB, runtime và G1 giữ nguyên.

## Kết quả trên 4.609 mẫu Run

Thử công thức bậc ba của [ST113](../ST-22-113/README.md) trên XZ, sau đó tách hai trục. Chỉ đổi mục tiêu cổ chân phải trong bộ nhớ. Các mẫu ngoài phạm vi hiệu chỉnh dùng lại tư thế ST112. Mỗi bản giữ cửa sổ tiếp đất trái 2300–3715 và phải 0–1411, 4604–4608. Y thấp nhất toàn thân là 0,01987 mm. Gốc Muzzle trùng nền. Sai số mục tiêu tối đa 0,000185 mm, thay đổi chiều dài tối đa 0,000102 mm.

Bảng dùng phép đo từ các mẫu bên trong ở 2048 bước mỗi khoảng khóa, đơn vị chênh vận tốc là mm/s. Cột cuối đo trên toàn chu kỳ tại các đỉnh bàn chân có trọng số ≥ 0,9 và Y nền ≤ 1 mm. Đây là độ dịch so với ST112, chưa đo trượt so với mặt đường trong game.

| Bản | Cổ chân phải | Cực đại bàn chân phải | Đỉnh tăng trên 6.995 | Dịch XZ lớn nhất (mm) |
|---|---:|---:|---:|---:|
| ST112 | 545,61 | 612,54 | — | 0 |
| XZ | 177,14 | 516,02 | 181 | 0,0794 |
| X | 518,65 | 593,24 | 844 | 0,0261 |
| Z | 245,09 | 537,90 | 176 | 0,0750 |

Ở bản XZ, 39 đỉnh thuộc nhóm ThighR và 142 thuộc ShinR tăng hơn 1e-6 mm/s. Mức tăng lớn nhất là 285,59 mm/s. Nếu tính cả khóa biên, có 177 đỉnh tăng (39 và 138). Nhóm dựa vào xương có trọng số lớn nhất, lấy xương đầu tiên khi bằng nhau. [Cả sáu độ phân giải](results.json) đều ghi nhận đỉnh tăng theo cả hai cách đo. Tiếp theo thử thay đổi hướng gập gối cùng với XZ và đo lại hai nhóm này.

## Tái lập

Từ thư mục này với phụ thuộc game đã cài, chạy

```sh
(cd ../ST-22-113 && sha256sum -c SHA256SUMS)
sha256sum -c SHA256SUMS
out=$(mktemp)
node run.mjs > "$out"
cmp results.json "$out"
python3 check.py
```

Hai lượt chạy khớp byte. Python kiểm đối chứng và in kết luận. Dùng thêm `--require-eligible XZ`, `X` hoặc `Z` để yêu cầu bản tương ứng đủ điều kiện. Cả ba trả mã 1 như dự kiến.

OWR dùng đồ thị Graphify xuất sẵn, đối chiếu asset-pipeline-lead với technical-artist trong Game Studio Agent và kiểm mã Vector3.setY của Three. Orchestrator chạy thử, Worker viết phép kiểm Python, Reviewer độc lập đọc mã. Đã bổ sung chế độ trả mã lỗi theo từng bản sau review. OhMyGame ae46534 đạt kiểm tra cục bộ. Catalog 43110 từ chối kết nối, không gửi job.
