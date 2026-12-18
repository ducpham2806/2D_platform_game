# ST-22-133 · Tách ảnh hưởng của đùi và cẳng chân phải trong Run

**Giữ cả hai khớp trong lần thử tiếp theo.** Tại đỉnh tăng mạnh nhất của bản phối hợp trong mỗi phép đo, thay đổi do chỉnh riêng đùi chiếu ngược hướng chênh vận tốc ST112, còn chỉnh riêng cẳng chân chiếu cùng hướng. Cả 12 phép đo của bản phối hợp vẫn vượt ngưỡng. Đây là chẩn đoán trên GLB nháp trong bộ nhớ, chưa đánh giá bằng mắt hay kiểm lại tiếp đất toàn vòng. Giữ nguyên runtime, GLB và G1.

Theo [kế hoạch](plan.md), dùng độ nâng gốc ST126. Chỉ thay trọng số đầu vào của ThighR và ShinR. Bù bàn chân và IK vẫn có thể làm cả hai xương chuyển động. Đếm đỉnh có độ lớn chênh vận tốc đầu và cuối vòng tăng trên 1e-6 mm/s so với ST112 trong 6.995 đỉnh.

| Phép đo | Chỉ đùi | Chỉ cẳng chân | Cả hai | Mức tăng lớn nhất khi phối hợp (mm/s) |
| --- | ---: | ---: | ---: | ---: |
| 64 bước, mẫu trong | 531 | 1.091 | 762 | 80,57 |
| 2.048 bước, mẫu trong | 1.158 | 608 | 156 | 47,21 |

Trong 762 đỉnh ở dòng đầu, khi thử riêng có 725 đỉnh chỉ vượt với cẳng chân, 9 chỉ vượt với đùi và 28 vượt với cả hai lần thử riêng. Tại đỉnh 665, hình chiếu lần lượt là −1.787,75 mm/s cho đùi và +1.888,52 mm/s cho cẳng chân. Khi phối hợp, hình chiếu là +80,50 mm/s. Độ lớn phần dư vectơ so với cộng hai tác động riêng là 20,43 mm/s. Tại 2.048 bước dùng mẫu trong, đỉnh tăng mạnh nhất chuyển sang 4758 và phần dư còn 0,017 mm/s.

Bước tới đo độ nhạy khi thay đổi nhỏ từng trọng số quanh 21,61% và 21,39% trên các đỉnh vượt ngưỡng. Dùng cả 12 phép đo để kiểm tra xem có hướng chỉnh chung hay không.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node --test vector.test.mjs
node run.mjs | cmp - results.json
```

Orchestrator đối chiếu số đỉnh và mức tăng cực đại với ST128. Worker viết phép chiếu và kiểm thử. Reviewer độc lập xác nhận 12 phép đo và chạy lại trùng từng byte. Tra Graphify xuất sẵn, kiểm lại technical-artist trong asset-pipeline-lead và clampWhenFinished trong Three.js. WhiteTowerAI/ohmygame ae46534 đạt studio:check ngoại tuyến. Catalog cổng 43110 từ chối kết nối. Không gửi job.
