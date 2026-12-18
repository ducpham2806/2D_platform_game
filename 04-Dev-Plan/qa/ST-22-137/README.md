# ST-22-137 · Unit-K Run quay chậm

[Xem video nháp](run.mp4) · [Kế hoạch](plan.md)

Ba cột từ trái sang phải là ST112, ST128 và ST136 8-16. Chiếu trực giao từ phía chân phải, cùng camera giữa ba cột. Lưới 6.995 đỉnh sau IK lấy từ ST136, tô màu vật liệu gốc với ánh sáng đơn giản. Đây là bản dựng QA ngoại tuyến. Chưa kiểm chứng trong runtime.

- Từ đầu tới 3,6 giây, một vòng chậm 6 lần. Khoảng lấy mẫu 5,56 ms lớn hơn cửa sổ hiệu chỉnh. Ba lưới trùng nhau tại mọi mẫu của đoạn này.
- Từ 3,6 giây, cận chân phải chậm khoảng 512 lần trong khoảng ±3,125 ms. Mốc 0 ms là điểm nối. Thanh dưới mỗi cột biểu diễn độ lệch 3D lớn nhất trên toàn lưới so với ST112 tại mẫu đó, thang 0–20 µm.

Cả hai bản chỉnh lệch tối đa 16,77 µm so với ST112 trên tập mẫu. Giữa ST128 và 8-16, chênh lớn nhất 14,65 µm tương ứng tối đa 0,013 pixel ở tỷ lệ cận 880 pixel/m. Không thể chọn bản mượt hơn bằng mắt từ video này. Sai khác vị trí nhỏ vẫn có thể đi kèm chênh vận tốc. Giữ kết luận chặn tích hợp của ST136, giữ GLB và G1. Tiếp theo đo chuyển động chân ở tốc độ và góc máy gameplay trên nhiều vòng để tách giật do phát lại khỏi sai khác giữa các bản chỉnh.

## Tái lập từ thư mục này

Cần thư viện game, g++, Python với NumPy, Pillow, phông DejaVu Sans và FFmpeg có libx264.

```bash
set -eo pipefail
sha256sum -c SHA256SUMS
tmp=$(mktemp -d)
node sample.mjs "$tmp"
g++ -O3 -std=c++17 -shared -fPIC raster.cpp -o "$tmp/raster.so"
python3 render.py "$tmp" | ffmpeg -loglevel error -f rawvideo -pix_fmt rgb24 -s 1440x810 -r 30 -i - -c:v libx264 -crf 14 -threads 4 -pix_fmt yuv420p -movflags +faststart "$tmp/replay.mp4"
python3 -B check.py "$tmp"
```

check.py đối chiếu video đã commit với khung dựng lại. Đủ 205 khung ở 30 fps, sai số RGB trung bình lớn nhất theo khung 1,66 trên 255. Worker viết bộ vẽ tam giác, Orchestrator dựng và kiểm tra video, Reviewer độc lập giải mã và đối chiếu lưới. Tra Graphify xuất sẵn, kiểm lại technical-artist trong asset-pipeline-lead và getVertexPosition trong Three.js. WhiteTowerAI/ohmygame ae46534 đạt studio:check, catalog cổng 43110 từ chối kết nối. Không gửi job.
