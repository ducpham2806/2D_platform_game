# ST-22-126 · Tỷ lệ chỉnh đùi và cẳng chân trong Run

**Hai bản nháp qua bước sàng lọc, cả hai vẫn vượt ngưỡng vận tốc ở 12/12 phép đo.** Chưa thay GLB, runtime hoặc G1. Chưa duyệt bằng mắt.

Đã thử chín tỷ lệ theo [kế hoạch](plan.md). Ở 2.048 bước, mỗi cặp số dưới đây lần lượt dùng điểm nối và chỉ dùng mẫu bên trong. So từng đỉnh với ST112, đếm đỉnh mới ngoài tập 164 của ST125.

| Đùi / cẳng chân | Đỉnh vượt ngưỡng | Đỉnh mới | Mức tăng lớn nhất (mm/s) | Tích vô hướng dương trong nhóm 153 |
| --- | ---: | ---: | ---: | ---: |
| 25% / 25% | 164 / 164 | 0 / 0 | 65,47 / 65,64 | 153 / 153 |
| 25,1% / 24,9% | 160 / 160 | 0 / 0 | 57,19 / 57,33 | 153 / 153 |
| 25,25% / 24,75% | 156 / 159 | 7 / 7 | 44,78 / 44,86 | 145 / 145 |

Trên 4.609 mẫu, hai bản giữ đúng cửa sổ tiếp đất và Y thấp nhất 0,01987 mm. Độ dịch XZ lớn nhất so với ST112 tại các đỉnh đang tiếp đất lần lượt là 0,01632 và 0,01269 mm. Cận góc gộp cả chu kỳ là 0,00000320 rad khi làm tròn lên. Ở các độ phân giải khác, số đỉnh vượt ngưỡng lên tới 765 và 759. Lần tới đối chiếu bảy đỉnh mới theo xương và thử các tỷ lệ trung gian giữa hai mức đã chọn.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs | cmp - results.json
node cycle.mjs | cmp - cycle.json
python3 check.py
```

Worker viết kiểm tra sàng lọc. Reviewer độc lập rà mã và phát hiện thiếu phần dư góc ngoài vùng chỉnh. Orchestrator đã bổ sung, đo lại góc và độ dịch XZ, xác nhận số liệu vận tốc không đổi. Kiểm tra dữ liệu đạt không đồng nghĩa với duyệt tích hợp. Đối chứng khớp các vector ST125 và số đo ST124.

Tra Graphify xuất sẵn và xác nhận technical-artist trong nguồn asset-pipeline-lead của Game Studio Agent. Đối chiếu clampWhenFinished trong AnimationAction.js. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
