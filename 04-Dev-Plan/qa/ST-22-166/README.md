# ST-22-166 · Nâng tay cuối Dash và rút ngắn nhịp Shoot

**Giữ bản gốc.** Cả 28 lượt Shoot 4 bước đều đạt góc dưới 10° sau 66,67 ms, sớm hơn một bước so với 28 lượt Shoot gốc. Thay đổi mức nâng tay không rút ngắn thêm thời gian này. Đỉnh Δv tăng ở cả 21 lượt kết hợp so với bản gốc cùng thời điểm bắn, từ 0,41 đến 2,27 m/s.

![Đỉnh thay đổi vận tốc theo thời điểm bắn](peaks.svg)

Trong 28 lượt Shoot 4 bước, 21 lượt đạt đỉnh Δv ở bước thứ 5 sau khi bắn. Nên thử làm mềm chuyển động tay ở bước 4–5 của Shoot rồi kiểm lại cả bước bắn 14–15, nơi đỉnh có thể xuất hiện sớm hơn.

| Nâng tay | Góc khi bắn bước 13 với Shoot 4 bước | Đường đi khi không bắn | Đỉnh Δv khi không bắn |
|---|---:|---:|---:|
| 0% | 81,95° | 409 mm | 4,17 m/s |
| 12,5% | 76,23° | 465 mm | 3,84 m/s |
| 25% | 70,48° | 534 mm | 3,66 m/s |
| 37,5% | 64,72° | 618 mm | 3,68 m/s |

Gốc không nâng tay và giữ nhịp Shoot ban đầu lệch 83,21° ở bước bắn 13. Khi không bắn, hai nhịp Shoot cho cùng chuyển động, không có đạn hay chớp lửa.

## Cách kiểm

- Thử trên bản sao GLB nháp trong bộ nhớ. Dùng retime của [ST164](../ST-22-164/README.md) và cách nâng tay của [ST165](../ST-22-165/README.md) với trọng số thấp hơn. Bốn mức nâng × hai nhịp × tám đầu vào (không bắn hoặc bắn bước 13–19). Không đổi runtime, GLB, hợp đồng asset hay G1.
- 60 Hz, góc giữa +Y của Muzzle và vận tốc đạn. Trong hệ tọa độ nhân vật, cộng độ dài từng bước và lấy đỉnh độ lớn hiệu hai vectơ vận tốc liên tiếp từ bước 7 tới 10 bước sau khi bắn hoặc bước 29 nếu không bắn. Chưa đánh giá bằng mắt.
- Orchestrator chạy lại GLB khớp từng byte. Worker viết test. Reviewer độc lập đối chiếu 64 trường hợp từ mẫu lưu với ST164 và ST165. Đã kiểm vai trò asset-pipeline-lead từ bản xuất Graphify với nguồn Game Studio Agent và đối chiếu shotCue, fadeIn, flashTime trong room.ts và models.ts. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Daemon 43110 từ chối kết nối, không gửi job.

Tái lập tại đây bằng Node 24 với phụ thuộc game đã cài.

```sh
node run.mjs | cmp - results.json
node --test results.test.mjs
node chart.mjs
sha256sum -c SHA256SUMS
```
