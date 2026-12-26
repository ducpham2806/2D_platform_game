# ST-22-140 · Ảnh hưởng của pha Idle và tốc độ nhả Run

**Chưa có phương án đạt cả hai tiêu chí.** Giữ pha Idle và giảm tuyến tính trong đủ 85 ms (keepFull) cho ít chỉ số xấu đi nhất. Chỉ thử trong bộ nhớ, giữ GLB, runtime và G1.

Theo [kế hoạch](plan.md), chạy ở 60 Hz, giữ gốc đứng yên như ST139. Đo tâm đỉnh giày phải trên GLB hiện hành và xương FootR trên bản nháp. Mỗi rig có năm ca nhả sau 1–5 khung Run. So riêng với KaiActor trên cùng rig, cùng nhịp nhả. Đo cực đại độ dịch chuyển một bước và độ lớn hiệu hai vectơ vận tốc liên tiếp trong tám bước kể từ khi nhả.

| Phương án | Số ca tăng dịch chuyển | Số ca tăng chênh vận tốc | Số ca tăng ít nhất một chỉ số |
| --- | ---: | ---: | ---: |
| Giữ pha, tốc độ cố định | 4 | 4 | 4 |
| Đặt lại pha, tốc độ cố định | 4 | 4 | 4 |
| Giữ pha, đủ 85 ms | 1 | 2 | 3 |
| Đặt lại pha, đủ 85 ms | 2 | 3 | 3 |
| Giữ pha, đủ 85 ms, đường cong bậc ba | 2 | 2 | 4 |

Hai phương án tuyến tính đủ 85 ms cùng có ba ca xấu đi. Giữ pha làm tăng tổng cộng ba chỉ số, đặt lại pha tăng năm. Tốc độ cố định giảm mỗi khung khoảng 0,196 điểm trọng số. Phương án đủ 85 ms giảm từ trọng số lúc nhả về 0 trong sáu khung. Dòng cuối là phép thử bổ sung sau bốn tổ hợp, dùng hàm 3u²−2u³ với u là phần thời gian còn lại.

Ở keepFull, nhả sau một khung giảm bước dịch giày lớn nhất từ 143,20 xuống 12,34 mm. Nhả sau năm khung lại tăng từ 56,85 lên 57,84 mm. Chênh vận tốc tăng ở giày sau bốn khung và FootR sau ba khung. Đề xuất thử tiếp cách làm chậm riêng bước đầu khi nhả, kiểm tra cả hai cực đại và chuyển sang Jump hoặc Dash giữa lúc nhả.

KaiActor điều khiển đến lúc ngắt. Bản thử điều khiển trực tiếp mixer khi Run chưa đạt trọng số 1. Sau 36 khung, cả hai đi qua nhánh KaiActor gốc. Kiểm tra tạm dừng ngay trước và sau bước nhả đầu tiên. Chưa kiểm chứng bằng mắt hay trong phòng chơi. Sai khác ở thang số thực rất nhỏ khi tự mô phỏng cả chuyển tiếp đã hoàn tất được tránh bằng cách chỉ can thiệp vào chuyển tiếp bị ngắt.

## Tái lập từ thư mục này

Dùng Node 24 với thư viện cài trong game.

```sh
sha256sum -c SHA256SUMS
node --test velocity.test.mjs
node run.mjs | cmp - results.json
node run.mjs --require-candidate
```

Lệnh cuối trả mã 1 vì không có phương án đạt. Worker viết phép đo vectơ và test. Reviewer độc lập rà tĩnh bốn tổ hợp chính. Orchestrator kiểm tra thêm đường cong và tạm dừng lúc nhả. Đối chiếu Graphify xuất sẵn với technical-artist trong asset-pipeline-lead, kiểm tra fadeOut và fadeIn trong models.ts và AnimationAction.js. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
