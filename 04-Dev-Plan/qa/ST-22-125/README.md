# ST-22-125 · Hướng thay đổi vận tốc ở điểm nối Run

**Hai phép đo nhận diện cùng 164 đỉnh** trong 6.995 đỉnh ở 2.048 bước. Có 126 đỉnh thuộc ShinR và 38 thuộc ThighR theo trọng số lớn nhất. Với cả 164 đỉnh, góc giữa hai vector thay đổi có trung vị 0,00361° và lớn nhất 0,03256°. Kết quả áp dụng cho bản nháp relative25 của [ST124](../ST-22-124/README.md) tại độ phân giải này. Chưa duyệt bằng mắt hoặc tích hợp.

Gọi J là vận tốc đầu trừ vận tốc cuối, D là J của relative25 trừ J của ST112. CSV ghi chỉ số toàn lưới từ 0, nhóm xương và hai vector J theo XYZ, đơn vị mm/s. Chỉ giữ các đỉnh tăng độ lớn J hơn 1e-6 mm/s.

| Phép đo | Mức tăng lớn nhất | ShinR có J gốc · D dương | ThighR có J gốc · D dương |
| --- | ---: | ---: | ---: |
| Dùng điểm nối | 65,468 mm/s | 115/126 | 38/38 |
| Chỉ mẫu trong | 65,641 mm/s | 118/126 | 38/38 |

Có 153 đỉnh có tích vô hướng dương trong cả hai phép đo. Vì bình phương độ lớn của J gốc + tD tăng thêm 2t(J gốc · D) + t²|D|², giảm t nhưng vẫn giữ t dương không thể loại hết mức tăng trên các đỉnh này nếu giữ hướng D. Đây là nhận xét về nội suy vector. Giải IK có thể đổi hướng D. Tiếp theo thử thay đổi tỷ lệ chỉnh đùi và cẳng chân quanh mức 25% và đo lại hướng trên nhóm này cùng tiêu chí toàn lưới.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs > /tmp/run125.csv && cmp /tmp/run125.csv vertices.csv
python3 check.py
```

sample.mjs lấy tám mẫu từ cách tính tư thế ST124. Lần đầu đọc ngược từ cuối clip làm LoopOnce dừng tại khung cuối. Đã sửa để thời gian tăng dần rồi đảo mẫu cuối khi tính đạo hàm, và thử xác nhận bộ lấy mẫu từ chối thời gian đi lùi. Đối chiếu AnimationAction.js và AnimationMixer.js của Three.js. Hai lần chạy sau sửa trùng byte. run.mjs kiểm độ lớn từng vector với ST113 và cực đại với ST124. Worker viết kiểm tra CSV, Reviewer độc lập đọc mã và đối chiếu dấu đạo hàm, Orchestrator chạy thử.

Tra Graphify xuất sẵn và xác nhận technical-artist trong nguồn asset-pipeline-lead của Game Studio Agent. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job. Giữ GLB, runtime và G1.
