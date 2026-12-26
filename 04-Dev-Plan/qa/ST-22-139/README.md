# ST-22-139 · Nhả chạy trong lúc hòa trộn

**Tái hiện lỗi trên KaiActor.** Sau một khung Run ở 60 Hz, trọng số Run là 19,61%. Ở khung đầu tiên trở về Idle, trọng số Run lại tăng lên 80,39%. PrototypeRoom.step xác nhận có thể tạo chuỗi này bằng một bước nhấn tiến rồi nhả. KaiActor gọi fadeOut và reset().fadeIn khi đổi clip. AnimationAction của Three.js bắt đầu hai đường hòa trộn lần lượt từ 1 và 0, kể cả khi lần chuyển trước còn dở.

[Phép thử](plan.md) giữ gốc nhân vật đứng yên, dùng vận tốc đặt trực tiếp để chọn clip, bắt đầu bằng restartPose và 30 khung Idle. Tạm dừng một lần ngay trước lúc nhả và kiểm tra trọng số, vị trí, đồng hồ không đổi. Đo bước dịch lớn nhất trong tám khung trở về Idle, tính từ khung Run cuối. GLB hiện hành thiếu xương cổ chân nên dùng trung bình vị trí 96 đỉnh giày phải Boot001 sau skinning. GLB nháp dùng xương FootR. Chỉ so bên trong từng cặp cột.

| Khung Run | Giày hiện hành (mm) | Giày thử đảo chiều (mm) | FootR nháp (mm) | FootR thử đảo chiều (mm) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 143,20 | 49,51 | 107,41 | 62,23 |
| 2 | 79,36 | 52,17 | 75,76 | 61,39 |
| 3 | 61,09 | 51,52 | 58,52 | 59,52 |
| 4 | 53,78 | 59,63 | 64,28 | 57,03 |
| 5 | 56,85 | 58,30 | 63,99 | 65,06 |
| 36 | 57,11 | 57,11 | 130,03 | 130,03 |

**Chưa tích hợp.** Bản thử điều khiển trực tiếp hai action trong mixer ở bộ đo, đi từ trọng số hiện tại với tốc độ 1/85 ms và giữ pha khi action còn trọng số. Kết quả đối chứng 36 khung trùng nhau ở độ chính xác trong bảng. Bước dịch tăng tại một số thời điểm nhả. Bước dịch còn bao gồm chuyển động chủ đích của clip. Chưa đánh giá bằng mắt hay kiểm tra các clip khác. Giữ nguyên runtime, GLB và G1. Tiếp theo đo thay đổi vectơ vận tốc khi nhả và tách ảnh hưởng của việc giữ pha khỏi tốc độ đảo chiều.

## Tái lập từ thư mục này

Dùng Node 24 và thư viện cài trong game.

```sh
sha256sum -c SHA256SUMS
node --test blend.test.mjs
node run.mjs | cmp - results.json
```

Worker viết hàm đảo chiều trọng số và test. Orchestrator chạy lại trùng từng byte. Reviewer độc lập rà mã. Đối chiếu Graphify xuất sẵn với technical-artist trong asset-pipeline-lead, kiểm tra models.ts, room.ts và AnimationAction.js. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
