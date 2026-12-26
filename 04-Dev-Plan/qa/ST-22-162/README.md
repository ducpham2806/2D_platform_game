# ST-22-162 · Chớp lửa khi bắn sau Dash

**Unit-K nháp vẫn chĩa súng xuống khi đạn đã bay ngang.** Quan sát này rõ nhất khi bắn ngay bước 13. Cần kiểm trục nòng súng và thời điểm nâng tay trước khi duyệt. Chưa đổi game, GLB hay G1.

[Ảnh Kai](runtime.png) · [Ảnh Unit-K nháp](draft.png) · [Dữ liệu](results.json)

| Bước bắn | Kai có đạn / ẩn đạn | Unit-K có đạn / ẩn đạn |
| --- | ---: | ---: |
| 13 | 329 / 330 | 96 / 96 |
| 14 | 333 / 334 | 242 / 247 |
| 19 | 329 / 329 | 207 / 229 |

Bảng đếm số điểm ảnh thay đổi khi bật chớp lửa ở khung bắn. Với Unit-K bước 13, ẩn viên đạn vẫn cho 96 điểm ảnh. Không thể quy số điểm ảnh thấp này cho riêng viên đạn. Đếm điểm ảnh không đo độ sáng cảm nhận hoặc xác định nguyên nhân lệch hướng.

## Cách kiểm

- Ba lần bắn riêng sau 30 Idle, 1 Run, 1 Idle, 5 Jump rồi Dash. Bước 13 chuyển thẳng sang Shoot, bước 14 ngắt hòa trộn và bước 19 đã về Jump. So sánh ở 60 Hz, sáu khung từ lúc bắn. Muzzle, tâm đạn và độ mờ khớp [ST161](../ST-22-161/README.md).
- Dùng KaiActor và updateBolts của PrototypeView. Giữ ánh sáng và vật liệu hiệu ứng, bỏ địa hình và sương mù, dùng camera trực giao bám nhân vật. Mỗi ô 420 × 260. So hai lượt WebGL cùng tư thế khi bật và tắt chớp lửa, đếm pixel có ít nhất một kênh RGB lệch từ 4/255. Lặp lại khi ẩn đạn. Cả 30 khung bật đều thay đổi, 6 khung tắt đều bằng 0. Camera gameplay và các góc khác chưa kiểm.
- Worker dựng bảng ảnh. Reviewer độc lập kiểm hình và dữ liệu 36 khung có đạn. Orchestrator kiểm thêm nhánh ẩn đạn và đối chiếu nhánh có đạn giữa hai lần chạy. Đã đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead trong Game Studio Agent và kiểm đường cập nhật VFX ở models.ts, view.ts. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.
- Từ thư mục này với Node 24, phụ thuộc game đã cài và Chromium tại /usr/bin/chromium hoặc biến CHROMIUM, chạy `node run.mjs` để dựng lại rồi `node --test results.test.mjs`. Dùng `sha256sum -c SHA256SUMS` để kiểm bản lưu. Kết quả raster có thể thay đổi theo trình duyệt và GPU.
