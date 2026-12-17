# ST-22-131 · Thử đường nâng bậc năm cho bàn chân phải

**Loại bản thử.** Hàm nâng nối trơn tới đạo hàm bậc hai tại 0 và 1 mm, nhưng mức tăng chênh vận tốc lớn nhất so với ST112 tăng từ 80,57 lên 1.917,51 mm/s. Cả 12 phép đo đều có đỉnh vượt ngưỡng. Chưa đánh giá bằng mắt. Giữ GLB, runtime và G1.

Chỉ đổi độ nâng bàn chân phải trong khoảng 0–1 mm theo [kế hoạch](plan.md). Đạo hàm thứ nhất là −18y²(1−y)². Đạo hàm này và đạo hàm thứ hai đều bằng 0 tại hai đầu. Kiểm tra 10.001 giá trị và sai phân một phía tại hai biên đạt. Điều này chỉ xác nhận tính chất hàm nâng theo cao độ.

Ở phép đo 64 bước chỉ dùng mẫu trong, số đỉnh tăng chênh vận tốc trên 1e-6 mm/s trong 6.995 đỉnh và mức tăng lớn nhất

| Phương án | Nền so sánh | Đỉnh | mm/s |
| --- | --- | ---: | ---: |
| ST128, tâm 21,5% | ST112 | 762 | 80,57 |
| Chỉ đổi hàm nâng | ST112 | 1.252 | 1.836,56 |
| Đổi hàm nâng và chỉnh khớp | ST112 | 1.252 | 1.917,51 |
| Đổi hàm nâng và chỉnh khớp | Chỉ đổi hàm nâng | 771 | 80,96 |

Phần lớn mức tăng đã xuất hiện khi chỉ đổi hàm nâng. Dòng cuối giúp tách ảnh hưởng của chỉnh khớp. Tiêu chí tích hợp vẫn dùng ST112. Ở 2.048 bước chỉ dùng mẫu trong, bản thử có 309 đỉnh vượt ngưỡng so với 156 ở ST128.

Trên 4.609 mẫu, cả hai chân giữ đúng cửa sổ tiếp đất, Y thấp nhất 0,01987 mm. Độ dịch ngang cực đại khi tiếp đất so với ST112 là 0,01346 mm. Các cận hình học gộp đạt. Bước tới giữ đường bậc ba ở phần lớn khoảng và thử nối trơn cục bộ gần 1 mm, so lại với ST112.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node --test curve.test.mjs
node run.mjs | cmp - results.json
python3 check.py
python3 check.py --require-eligible
```

Lệnh cuối trả mã 1 do vượt ngưỡng. Worker viết kiểm tra dữ liệu, Reviewer độc lập rà hàm nâng và nền so sánh, Orchestrator chạy thử. Tái dùng bộ lấy mẫu ST126 cho đối chứng, đối chiếu clampWhenFinished trong Three.js. Tra Graphify xuất sẵn và xác nhận technical-artist trong nguồn asset-pipeline-lead. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
