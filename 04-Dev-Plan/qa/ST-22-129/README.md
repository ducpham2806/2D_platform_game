# ST-22-129 · Độ nhạy của phép đo Run theo bước thời gian

**Khi giữ bước thời gian, đổi hệ số suy giảm giữa hai cấu hình không làm đổi chỉ số đỉnh vượt ngưỡng.** Mức tăng lớn nhất vẫn thay đổi. Kết quả chỉ áp dụng cho các mẫu thử của bản nháp ST128 tại tâm 21,5%. Không thay GLB, runtime hay G1.

Mỗi ô ghi số đỉnh tăng trên 1e-6 mm/s so với ST112 và mức tăng lớn nhất (mm/s). n quyết định thời gian lấy mẫu. w quyết định hệ số suy giảm tại từng mẫu theo [kế hoạch](plan.md). Hai hàng n = w khớp số lượng và cực đại của ST128.

| n | w | Dùng điểm nối | Chỉ mẫu trong |
| ---: | ---: | ---: | ---: |
| 64 | 64 | 191 / 42,26 | 762 / 80,57 |
| 64 | 2048 | 191 / 43,42 | 762 / 96,27 |
| 2048 | 64 | 156 / 45,61 | 156 / 39,06 |
| 2048 | 2048 | 156 / 47,09 | 156 / 47,21 |

Khi chỉ lấy mẫu trong, hai độ phân giải có 53 đỉnh chung. Trong 709 đỉnh chỉ xuất hiện ở 64 bước, 489 thuộc ShinR và 220 thuộc ThighR. 103 đỉnh chỉ xuất hiện ở 2.048 bước đều thuộc ShinR. Khi dùng điểm nối, hai tập có 129 đỉnh chung.

## Phép kiểm tra bổ sung

Với từng đỉnh, J là vector vận tốc đầu trừ cuối của ST112. D là thay đổi của J do bản thử ở cấu hình n = w. Giữ J và thay D bằng kết quả từ độ phân giải kia rồi tính lại |J + D| − |J|. Đây là phép tính trên vector, chưa tạo tư thế mới.

Giữ J ở 64 bước và lấy D ở 2.048 bước làm số đỉnh vượt ngưỡng giảm từ 762 xuống 759 khi chỉ dùng mẫu trong, từ 191 xuống 183 khi dùng điểm nối. Giữ J ở 2.048 bước và thay D không làm đổi tập 156 đỉnh ở cả hai cách đo. Bước tới nên tách phần thay đổi của J trước và sau IK ở 64 bước, nhất là mẫu thứ ba phía cuối clip. Chưa đủ bằng chứng kết luận IK gây giật nhìn thấy trong game.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs | cmp - worse.csv
node run.mjs --exchange | cmp - exchange.jsonl
python3 check.py
```

Worker viết kiểm tra tập đỉnh. Reviewer độc lập rà phần thử chéo, Orchestrator kiểm tra thêm phép hoán đổi vector và tái lập cả hai tệp dữ liệu. Đối chiếu bộ lấy mẫu ST126, đạo hàm ST113 và clampWhenFinished của Three.js. Tra Graphify xuất sẵn và xác nhận technical-artist trong nguồn asset-pipeline-lead. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
