# ST-22-132 · Độ nâng chân phải sát ngưỡng tiếp đất khi Run

**Loại bản nháp.** Cả 12 phép đo tại điểm nối vòng lặp đều có đỉnh tăng chênh vận tốc trên 1e-6 mm/s so với ST112. Giữ GLB, runtime và G1. Chưa đánh giá bằng mắt.

Theo [kế hoạch](plan.md), chỉ đổi hàm nâng ở chân phải trong khoảng 0,75–1 mm. Với x = 1−y và u = x/0,25, đạo hàm theo x là x²(61,2−86,4u+36u²) ≥ 0. Phần hiệu chỉnh triệt tiêu đến bậc hai tại 0,75 mm và hàm mới có thừa số x³ tại 1 mm. Kiểm tra 22.001 giá trị và sai phân hai phía tại hai biên đạt.

Ở 64 bước, chỉ dùng mẫu trong, kết quả trên 6.995 đỉnh như sau.

| Bản đo | Nền so sánh | Đỉnh vượt ngưỡng | Mức tăng lớn nhất (mm/s) |
|---|---|---:|---:|
| ST128 | ST112 | 762 | 80,57 |
| Chỉ đổi hàm nâng | ST112 | 1.246 | 39,92 |
| Đổi hàm nâng và chỉnh khớp | ST112 | 1.129 | 120,50 |
| Đổi hàm nâng và chỉnh khớp | Chỉ đổi hàm nâng | 762 | 80,58 |

Dòng cuối tách ảnh hưởng của hai khớp. Quyết định tích hợp dùng nền cố định ST112. Từ 128 tới 2.048 bước, số đỉnh vượt ngưỡng và mức tăng cực đại của bản thử trùng ST128 ở cả 10 phép đo. Trên 4.609 mẫu, cửa sổ tiếp đất hai chân giữ nguyên, Y thấp nhất 0,01987 mm, dịch ngang cực đại khi tiếp đất 0,01346 mm. Các cận hình học đạt. Tiếp theo giữ hàm nâng gốc và đo hướng thay đổi vận tốc khi chỉnh riêng từng khớp tại các đỉnh vượt ngưỡng.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node --test curve.test.mjs
node run.mjs | cmp - results.json
python3 check.py
python3 check.py --require-eligible
```

Hai lần đo cho JSON giống từng byte. Lệnh cuối trả mã 1 vì bản thử vượt ngưỡng. Orchestrator chạy thử, Worker viết kiểm tra đường cong, Reviewer độc lập rà tĩnh hàm nâng và nền đo. Đối chiếu Graphify xuất sẵn với technical-artist trong asset-pipeline-lead và kiểm tra clampWhenFinished trong Three.js. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
