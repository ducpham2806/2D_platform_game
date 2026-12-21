# ST-22-159 · Đường cong Dash → Jump

**Giữ cách hòa trộn hiện tại cho Kai.** Cả hai bản thử smoothstep đều giảm đỉnh biến thiên vận tốc nhưng làm giày đi xa hơn trong một bước ở cả 150 chuỗi Kai. Trên Unit-K nháp, bản 85 ms giảm cả hai đỉnh và giảm biến thiên vận tốc ở bước 19. Nên xem riêng chuyển động toàn thân của bản này trước khi cân nhắc thay đổi.

| Mẫu | Hòa trộn | Dịch chuyển lớn nhất (mm) | Đỉnh biến thiên vận tốc (m/s) | Biến thiên vận tốc bước 19 lớn nhất (m/s) |
|---|---|---:|---:|---:|
| Kai | Hiện tại 85 ms | 216,0 | 12,57 | 1,22 |
| Kai | Smoothstep 85 ms | 308,5 | 9,32 | 0,09 |
| Kai | Smoothstep 100 ms | 257,9 | 7,26 | 4,55 |
| Unit-K nháp | Hiện tại 85 ms | 75,8 | 4,55 | 1,26 |
| Unit-K nháp | Smoothstep 85 ms | 43,8 | 3,45 | 1,12 |
| Unit-K nháp | Smoothstep 100 ms | 47,0 | 2,58 | 1,73 |

Hai cột đỉnh lấy cực đại ở bước 13–18 trên 150 chuỗi mỗi rig. Bước 19 kiểm riêng vì vận tốc còn phụ thuộc vị trí ở bước 17. Bản 100 ms tăng biến thiên vận tốc ở bước 19 trong cả 300 chuỗi. Cả ba phương án đạt trọng số Jump bằng 1 lần đầu ở bước 18. Bản 100 ms thay đổi cả thời lượng lẫn đường cong.

## Phạm vi và tái hiện

- Phát lại [ST158](../ST-22-158/README.md) ở 60 Hz với cùng GLB và đầu vào. Chỉ trên bản sao QA, đặt trọng số Jump bằng t²(3−2t) và Dash bằng phần còn lại trước khi mixer cập nhật. t là tỷ lệ thời gian đã trôi qua, tối đa 1. Chỉ kiểm chuyển tiếp liên tục, chưa kiểm lệnh ngắt, camera, VFX hoặc chất lượng hình ảnh. Không thay runtime, asset hay G1.
- [Dữ liệu](results.json) đo tâm Boot001 của Kai hoặc FootR của Unit-K trong hệ tọa độ nhân vật. Chỉ đối chiếu trong cùng rig. mm là dịch chuyển mỗi bước, dv là độ lớn hiệu hai vector vận tốc liên tiếp theo mm/s. lowerMM và lowerDV đếm số chuỗi giảm đỉnh hơn 0,001 theo đơn vị dữ liệu.
- Từ thư mục này với Node 24 và phụ thuộc game đã cài, chạy `node run.mjs | cmp - results.json`, `node --test results.test.mjs` và `sha256sum -c SHA256SUMS`.
- Worker viết test, Orchestrator chạy 900 lượt, Reviewer độc lập tính lại sáu thống kê. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead trong Game Studio Agent. Kiểm cách KaiActor gọi fadeIn, fadeOut và cách Three.js dừng fade khi đặt trọng số. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.
