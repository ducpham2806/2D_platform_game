# ST-22-127 · Bảy đỉnh mới trên chân phải của Kai

**Không có tỷ lệ đạt tiêu chí chọn của [kế hoạch](plan.md).** So với k=10, k=11 giảm mức tăng cực đại qua 12 phép đo từ 98,41 xuống 96,70 mm/s nhưng vẫn có 160 đỉnh vượt ngưỡng ở cả hai phép đo 2.048 bước. Từ k=12 đến 25, ít nhất một phép đo có đỉnh mới ngoài tập 164 của ST125.

Đã thử k=10 đến 25 theo bước nguyên và đối chứng k=0. Hệ số đùi là (2500+k)/10000, cẳng chân là (2500−k)/10000. So độ lớn chênh vận tốc ở mỗi đỉnh với ST112, ngưỡng tăng 1e-6 mm/s. Ở k=25 hai cách đo nhận diện đúng cùng bảy chỉ số. Bảng ghi k đầu tiên trong tập đã thử.

| Nhóm | Chỉ số toàn lưới | Chỉ số nguồn ST88 | Dùng điểm nối | Chỉ mẫu trong |
| --- | --- | --- | ---: | ---: |
| ShinR | 3108–3111 | 3052–3055 | 16 | 12 |
| ThighR | 577–579 | 577–579 | 24 | 24 |

Mỗi nhóm có chung tọa độ cục bộ trong cùng mesh và cùng trọng số 100% trên một xương. Vẫn kiểm đủ 6.995 đỉnh riêng biệt. Các vị trí trùng nhau chưa đủ để kết luận lưới lỗi. Tiếp theo thử thay đổi tổng biên độ quanh k=11, theo dõi hai nhóm và kiểm lại toàn lưới. Đây là phép đo điểm nối trên bản nháp, chưa đo tiếp đất cả chu kỳ cho các tỷ lệ mới. Giữ GLB, runtime và G1.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs | cmp - results.json
node sources.mjs | cmp - sources.json
python3 check.py
```

Dùng lại bộ lấy mẫu ST126 theo thứ tự thời gian, đối chiếu clampWhenFinished trong AnimationAction.js. Hai lần chạy khớp từng byte. Worker viết kiểm tra Python, Reviewer độc lập rà mã, Orchestrator đối chiếu các kết quả với ST125 và ST126. Tra Graphify xuất sẵn và xác nhận technical-artist trong nguồn asset-pipeline-lead. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
