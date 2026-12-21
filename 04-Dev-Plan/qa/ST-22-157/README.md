# ST-22-157 · Kai khi nhảy và lướt trên không

[Xem video MP4](kai.mp4) · [Tọa độ và số đo](frames.json) · [Ảnh đối chiếu ST156](../ST-22-156/kai.png)

Bên trái Kai tiếp tục nhảy, bên phải nhận lệnh lướt ở bước 1. Chấm vàng đánh dấu tâm giày phải. Camera và gốc nhân vật được giữ cố định để tách chuyển động của chân khỏi quãng đường lướt.

| Thời gian | Nội dung |
| --- | --- |
| 0–3 giây | Ba lần phát ở 60 bước/giây. Mỗi lượt gồm các bước −36 đến 23. |
| 3–7 giây | Bước −6 đến 13, mỗi tư thế giữ 12 khung hình. |
| 5,2–5,4 giây | Bước 5, giày đi 209,4 mm. |
| 5,4–5,6 giây | Bước 6, giày đi 15,9 mm. |

## Dựng lại

Chạy `node run.mjs` từ thư mục này với Node 24, phụ thuộc game đã cài, Chromium tại `/usr/bin/chromium` hoặc biến `CHROMIUM`, FFmpeg có libx264 và ffprobe. Lệnh ghi lại video và JSON. Kiểm bản lưu bằng `sha256sum -c SHA256SUMS`. Phông chữ, trình duyệt và bộ mã hóa có thể làm thay đổi byte của video.

Dùng GLB Kai mặc định với PrototypeRoom và KaiActor. Đứng 30 bước, chạy 1 bước, đứng 1 bước rồi nhảy 5 bước trước lệnh. Cả hai tốc độ dùng chung tư thế Three.js. Kiểm hai nhánh trước lệnh và 20 mẫu giao với ST156. Video H.264, 960 × 720, 420 khung ở 60 fps. Đây là QA tư thế trên một chuỗi, chưa nghiệm thu gameplay, VFX, Unit-K hay G1.

Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead trong Game Studio Agent và kiểm mã KaiActor. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.

## Kết quả xem lại

Chân phải quét ra sau rồi gần dừng ở bước 6. Cả hai bước 5 và 6 vẫn trong Dash. Lúc thoát Dash, giày đi 6,5 mm ở bước 12 rồi 216,0 mm ở bước 13 khi trở về Jump. Các khung 48–54 (đếm từ 0) của lượt đầu cho thấy chân quét về trước đến bước 17 và giảm còn 18,3 mm ở bước 18. Lượt chậm kết thúc ở bước 13. Tiếp theo kiểm độ lặp của chuyển tiếp này trên nhiều tiền tố và hai rig trước khi chỉnh hòa trộn.

Worker dựng bảng so sánh. Orchestrator kiểm video giải mã và dữ liệu. Reviewer độc lập kiểm 120 mẫu và các khung 41, 42, 312, 324 tương ứng bước 5–6 ở hai tốc độ. Kết quả khớp ST156.
