# ST-22-160 · Unit-K nháp khi lướt xong

[Xem video 7 giây](unit-k.mp4) · [Dữ liệu 120 mẫu](frames.json) · [Thử nghiệm ST159](../ST-22-159/README.md)

**Giữ smoothstep trong QA.** Khi chuyển Dash → Jump, chân phải và mũ có cả hai đỉnh nhỏ hơn. Đổi lại, ở bước 15, nòng súng và hông dịch xa hơn trong một bước. Chân trái cũng có biến thiên vận tốc lớn hơn. Cần kiểm tra khi bắn trước khi cân nhắc áp dụng cho toàn thân.

| Mốc | Dịch chuyển tuyến tính (mm) | Smoothstep (mm) | Biến thiên vận tốc tuyến tính (m/s) | Smoothstep (m/s) |
| --- | ---: | ---: | ---: | ---: |
| Chân phải | 75,85 | 43,77 | 4,55 | 3,45 |
| Chân trái | 70,92 | 68,88 | 1,93 | 2,30 |
| Mũ | 63,59 | 59,39 | 3,82 | 1,96 |
| Nòng súng | 82,17 | 115,73 | 4,17 | 3,44 |
| Hông | 19,67 | 29,12 | 1,18 | 0,84 |

Đỉnh tính riêng cho từng đại lượng từ bước 13 đến 19, kể cả bước sau khi hòa trộn xong. Đo gốc từng nút trong hệ tọa độ nhân vật. Biến thiên vận tốc là độ lớn hiệu hai vector vận tốc liên tiếp. Video ghi mm/s, bảng dùng m/s.

## Xem lại

Bên trái dùng tuyến tính, bên phải dùng smoothstep. Cả hai dài 85 ms. Chấm vàng chỉ FootR. Ba lượt tốc độ thực chiếm 3 giây đầu. Lượt chậm 12 lần giữ mỗi bước 0,2 giây. Tại 4,8 giây (bước 13) trọng số Jump lần lượt là 19,6% và 10,0%. Đến 5,4 giây (bước 16), tay cầm súng ở bên phải đã đưa ra trước nhiều hơn. Từ 5,8 giây (bước 18), cả năm mốc trùng nhau trong sai số 0,001 mm. Bước 19 bắt đầu ở giây thứ 6.

Một chuỗi 30 Idle, 1 Run, 1 Idle, 5 Jump rồi nhấn Dash một bước. Dùng PrototypeRoom, KaiActor và GLB Unit-K Pose Thigh nháp. Khóa camera và gốc nhân vật. Không bắn trong chuỗi này nên chưa xác minh căn chỉnh VFX. Giữ nguyên game, GLB và G1.

## Tái hiện

Từ thư mục này với Node 24, phụ thuộc game đã cài, Chromium tại /usr/bin/chromium hoặc biến CHROMIUM, FFmpeg có libx264 và ffprobe, chạy `node run.mjs` để ghi lại video và JSON. Chạy `node --test landmarks.test.mjs` để tính lại bảng. Kiểm bản lưu bằng `sha256sum -c SHA256SUMS`. Pixel có thể khác tùy môi trường.

Worker làm bảng so sánh. Orchestrator kiểm 16 mẫu FootR và trọng số theo ST159, giải mã các khung 49, 288, 324 và 360. Reviewer độc lập xác nhận video, 16 mẫu và cả năm mốc đo. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead trong Game Studio Agent và kiểm KaiActor trong mã nguồn. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.
