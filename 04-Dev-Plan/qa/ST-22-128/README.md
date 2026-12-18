# ST-22-128 · Tổng biên độ chỉnh chân tại k=11

**Chỉ mức tâm 21,5% qua sàng lọc. Cả 12 phép đo vận tốc vẫn chặn tích hợp.** Bản nháp chỉnh đùi 21,61% và cẳng chân 21,39%. Giữ GLB, runtime và G1. Chưa đánh giá chuyển động bằng mắt.

Thử 21 mức tâm từ 20% đến 30% theo [kế hoạch](plan.md). Đối chiếu 6.995 đỉnh với ST112. Mỗi đỉnh tăng độ lớn chênh vận tốc trên 1e-6 mm/s được tính một lần trong từng phép đo.

| Chỉ số | Tâm 25% (ST127 k=11) | Tâm 21,5% |
| --- | ---: | ---: |
| Đỉnh vượt ngưỡng ở 2.048 bước, cả hai cách đo | 160 | 156 |
| Đỉnh vượt ngưỡng ở 64 bước, chỉ mẫu trong | 762 | 762 |
| Mức tăng lớn nhất qua 12 phép đo (mm/s) | 96,70 | 80,57 |
| Dịch XZ tối đa so với ST112 khi tiếp đất (mm) | 0,01608 | 0,01346 |

Ở 2.048 bước, cả bảy đỉnh theo dõi đều dưới ngưỡng tại 21,5%. Bốn đỉnh ShinR vượt ngưỡng khi chỉ lấy mẫu trong ở 20%, 20,5% và 21%. Trong lần đo lại trên 4.609 mẫu, hai mức trong bảng giữ nguyên cửa sổ tiếp đất. Các giới hạn hình học gộp đạt. Không phép đo nào có đỉnh mới ở 21,5% so với 25% (trường added). Trường newIds của lần sàng lọc dùng tập 164 của ST125. Tiếp theo đối chiếu các đỉnh vượt ngưỡng ở 64 và 2.048 bước với cửa sổ hiệu chỉnh để giải thích chênh lệch số lượng.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs | cmp - results.json
node cycle.mjs | cmp - cycle.json
python3 check.py
```

Hai lần sàng lọc trùng byte. Mỗi mức phát lại khớp cả 12 phép đo. Worker viết kiểm tra sàng lọc, Reviewer độc lập đọc mã và Orchestrator kiểm tra chu kỳ. Dùng bộ lấy mẫu ST126, đối chiếu clampWhenFinished trong AnimationAction.js. Tra Graphify xuất sẵn và xác nhận technical-artist trong nguồn asset-pipeline-lead. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
