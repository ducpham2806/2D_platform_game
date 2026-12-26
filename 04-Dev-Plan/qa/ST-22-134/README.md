# ST-22-134 · Hướng giảm chênh vận tốc ở điểm nối Run

**Đã đo được một hướng cải thiện cả 2.551 lượt vượt ngưỡng, nhưng cả 12 phép đo vẫn chặn tích hợp.** Mỗi lượt là một cặp đỉnh và phép đo. Một đỉnh có thể được tính nhiều lần. GLB nháp chỉ chạy trong bộ nhớ, chưa kiểm tra toàn vòng hay đánh giá bằng mắt. Giữ runtime và G1.

Theo [kế hoạch](plan.md), lấy độ lớn chênh vận tốc đầu và cuối vòng của từng đỉnh trừ giá trị ST112. Tái lập số lượt tăng trên 1e-6 mm/s và cực đại ST128 trên 6.995 đỉnh ở mỗi phép đo. Dùng sai phân trung tâm theo trọng số ThighR và ShinR trước IK. Khoảng trống lớn nhất giữa các hướng gradient là 180,22618° và 180,22588°. Phần vượt 180° cho biết khoảng góc có thể giảm đồng thời theo xấp xỉ bậc nhất.

Ngoài tám hướng đã định, chạy thêm hướng giữa làm tròn (−0,70999, −0,70421) và kiểm tra tích vô hướng âm với mọi gradient ở cả hai bước. Cộng từng thành phần nhân với bước vào trọng số tương ứng 21,61% và 21,39%. Kết quả đo trực tiếp trên cùng tập mẫu như sau.

| Bước (điểm phần trăm) | Lượt giảm trên 1e-6 mm/s | Lượt mới vượt | Mức giảm nhỏ nhất (mm/s) | Cực đại còn vượt ST112 (mm/s) |
| --- | ---: | ---: | ---: | ---: |
| 0,010 | 2.551 | 0 | 0,000103 | 80,54351 |
| 0,005 | 2.551 | 0 | 0,000051 | 80,55734 |

ST128 có cực đại 80,57117 mm/s. Giảm đều hai trọng số chỉ cải thiện 2.539 lượt ở mỗi bước. Tiếp theo tăng dần bước theo hướng đã đo, theo dõi lượt mới vượt ngưỡng và kiểm tra lại tiếp đất, sai số IK cùng hiệu quả chỉnh chân trên toàn vòng trước khi cân nhắc tích hợp.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node --test cone.test.mjs
node run.mjs | cmp - results.json
```

Worker viết phép kiểm tra góc và test. Orchestrator chạy hai lần trùng từng byte. Reviewer độc lập rà phép đo. Tra Graphify xuất sẵn và kiểm lại technical-artist trong asset-pipeline-lead, thứ tự ThighR và ShinR trong ST126. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
