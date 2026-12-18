# ST-22-130 · Vận tốc nền trước và sau IK ở điểm nối Run

**Phía cuối vòng chạy ảnh hưởng nhiều hơn phía đầu trong phép đo 64 bước lấy mẫu trong.** Riêng mẫu cách cuối clip ba bước không đóng góp vào thay đổi do IK. Đây là chẩn đoán trên bản nháp ở tâm 21,5%. Không thay GLB, runtime hay G1.

Giữ nguyên vector thay đổi D của ST128 và thay vận tốc nền J. Đếm đỉnh có |J + D| − |J| lớn hơn 1e-6 mm/s trong 6.995 đỉnh. J là vận tốc đầu trừ vận tốc cuối. Các cột thay nền dùng vị trí trước IK ở phía tương ứng, giữ phía còn lại sau IK.

| Bước và cách đo | Sau IK | Thay đầu | Thay cuối | Trước IK cả hai |
| --- | ---: | ---: | ---: | ---: |
| 64 có điểm nối | 191 | 195 | 160 | 164 |
| 64 mẫu trong | 762 | 729 | 295 | 160 |
| 2.048 có điểm nối | 156 | 160 | 156 | 160 |
| 2.048 mẫu trong | 156 | 160 | 160 | 164 |

Ở 64 bước, end0 là cuối clip. Từ end0 đến end3, cổ chân phải được nâng lần lượt 0,60001, 0,38597, 0,05751 và 0 mm. Ở end3, điểm thấp nhất của bàn chân trước IK cao 1,21583 mm, vượt ngưỡng 1 mm. Thay riêng end2 làm số đỉnh vượt ngưỡng trong phép đo mẫu trong tăng từ 762 lên 771, còn thay riêng end3 giữ nguyên mọi chỉ số.

Thay từng mẫu phá tính liên tục nên không dùng số đỉnh giảm để suy ra nên bỏ IK. Phép thử giữ D cố định, chưa mô phỏng một hoạt ảnh mới. Tiếp theo thử đường nâng chân có đạo hàm bậc hai liên tục tại biên 1 mm, kiểm tiếp đất và toàn bộ 12 phép đo.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs | cmp - results.json
node run.mjs --heights | cmp - heights.csv
python3 check.py
```

Các tập đỉnh sau IK và cực đại khớp ST129. Tổng đóng góp từng mẫu tái tạo vector trước IK với sai số dưới 1,4e-10 mm/s. Worker viết kiểm tra Python, Reviewer độc lập rà cách khôi phục tư thế và đạo hàm. Orchestrator kiểm tra thêm độ nâng và phát lại cả hai tệp. Tra Graphify xuất sẵn, đối chiếu technical-artist trong nguồn asset-pipeline-lead và getVertexPosition trong Three.js. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
