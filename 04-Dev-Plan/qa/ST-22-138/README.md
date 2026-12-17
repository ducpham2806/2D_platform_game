# ST-22-138 · Chân phải qua năm lần nối vòng Run

**Trên đường chạy thử, hai cách chỉnh ST128 và 8-16 lệch nhau tối đa 0,000791 pixel.** Giữ nguyên kết luận chặn tích hợp ST136, GLB và G1. Phép đo này dùng tọa độ chiếu trước khi vẽ, chưa kiểm chứng hình ảnh trong phòng chơi.

Theo [kế hoạch](plan.md), chạy ngang màn hình ở 4,65 m/s trong cảnh trống giả lập, 1280×720, 60 Hz. Gọi trực tiếp KaiActor.update và PrototypeView.follow từ mã game. Dùng camera phối cảnh với góc nhìn 46°, yaw 27°, không va tường. Bỏ ba giây đầu để ổn định, lấy 181 khung mỗi lượt. Ngoài pha gốc và lệch +1 ms, đo thêm pha sớm 1 ms bằng cách dịch lưới lấy mẫu một bước trừ 1 ms để bắt phần cuối vòng.

| Pha danh định | Bước qua điểm nối ST128 (px) | Thay đổi vectơ bước ST128 (px) | Lệch lớn nhất ST128 và 8-16 (px) |
| --- | ---: | ---: | ---: |
| Gốc | 5,64176 | 0,32383 | < 0,000001 |
| +1 ms | 4,76967 | 1,66335 | 0 |
| −1 ms | 5,57222 | 0,32336 | 0,000790 |

Ở pha +1 ms, lần nối thứ năm nằm ở khung cuối nên chỉ có bốn mẫu thay đổi vectơ. Trong game, main.ts dùng thời gian khung hình thực giới hạn ở 80 ms cho phần hiển thị. Nhịp 60 Hz ở đây là giả lập đều.

Hai cột đầu lấy cực đại theo cổ chân phải. Cột thứ hai đo độ dài hiệu giữa bước ngay sau điểm nối và bước qua điểm nối, chỉ tính khi còn khung tiếp theo. Cột cuối lấy cực đại trên 302 đỉnh có trọng số FootR ≥ 0,9. Pha lấy mẫu ảnh hưởng đến phép đo bước nhiều hơn thay đổi thời lượng chỉnh trong thử nghiệm này. Thời lượng clip thực là 0,60000002384 giây nên pha gốc không trùng tuyệt đối với biên vòng.

Trong [dữ liệu](results.json), raw là xương FootR của GLB nháp chạy qua mixer của KaiActor. old, 8 và 16 lần lượt là ST112, ST128 và ST136 8-16 sau IK, lấy tại cùng pha từ bộ đo ngoại tuyến ST136. peakFootPx so hai bản chỉnh với ST112, peakTimingPx so trực tiếp hai bản chỉnh. changed đếm khung có sai khác với ST112 trên 1e-9 pixel. Chưa chạy vật lý, WebGL hay mô phỏng khung bị trễ. Tiếp theo kiểm tra chuyển tiếp Idle → Run → Idle trên actor vì lần này chỉ đo sau khi hòa trộn đã kết thúc.

## Tái lập từ thư mục này

Dùng Node 24 với các gói đã cài trong game.

```sh
sha256sum -c SHA256SUMS
node --test metrics.test.mjs
node run.mjs | cmp - results.json
```

Hai lần chạy cho dữ liệu trùng từng byte. Worker viết phép đo bước, Orchestrator chạy kiểm tra, Reviewer độc lập rà mã. Tra Graphify xuất sẵn và kiểm lại technical-artist trong asset-pipeline-lead. Đối chiếu view.ts, models.ts và prototype3d.json. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
