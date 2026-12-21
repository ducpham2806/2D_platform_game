# ST-22-156 · Kai đảo hướng chân khi lướt giữa cú nhảy

![Hai chuỗi mười khung hình, hàng trên tiếp tục nhảy, hàng dưới bắt đầu lướt ở bước 1](kai.png)

Chấm vàng theo tâm giày phải. Hai hàng trùng nhau ở bước −1 và 0. Trong hàng Jump, chân vẫn duỗi phía trước. Trong hàng Dash, chân đang đưa lên và ra trước thì đảo hướng ngay khi nhận lệnh. Giày hạ xuống rồi quét ra sau trong năm bước, thân người nghiêng về trước. Bước 6 chân gần dừng lại. Cần xem ở tốc độ chơi trước khi quyết định chỉnh hoạt ảnh.

| Bước | Quan sát từ [tọa độ 3D](frames.json) |
| --- | --- |
| 1 | Độ biến thiên vận tốc đạt 20,95 m/s ở Dash và 7,78 m/s khi tiếp tục Jump. |
| 2 | Giày dịch 223,14 mm ở Dash, lớn nhất trong cửa sổ tám bước. |
| 5 → 6 | Quãng đường mỗi bước giảm từ 209,4 xuống 15,9 mm. Độ biến thiên vận tốc ở bước 6 là 11,64 m/s. |

## Tái hiện

Từ thư mục này, chạy `node run.mjs` với Node 24, phụ thuộc game đã cài và Chromium tại `/usr/bin/chromium` hoặc biến `CHROMIUM`. Lệnh ghi lại ảnh và dữ liệu. Dùng `sha256sum -c SHA256SUMS` để kiểm bản lưu. Pixel có thể khác tùy trình duyệt và phông chữ.

- Dùng GLB Kai mặc định, PrototypeRoom và KaiActor tại 60 Hz. Đứng 30 bước, chạy 1 bước với z = 0,1, đứng 1 bước rồi nhảy 5 bước. Hàng dưới chỉ nhấn Dash một bước. Khớp thời điểm và giá trị bốn đỉnh với [ST155](../ST-22-155/README.md) trong sai số 0,001 mm hoặc mm/s.
- Camera trực giao và ánh sáng QA. Ma trận nghịch đảo của gốc nhân vật loại bỏ tịnh tiến và xoay toàn thân. Số đo lấy từ tâm các đỉnh Boot001 sau biến dạng, trước phép chiếu. Hai góc máy thử cho dữ liệu tọa độ giống từng byte.
- Graphify xuất sẵn dẫn tới vai trò asset-pipeline-lead của Game Studio Agent. Đã đối chiếu nguồn vai trò và mã cập nhật KaiActor. Worker dựng bảng ảnh, Orchestrator chạy mô phỏng và kiểm đỉnh. Reviewer độc lập xem ảnh và tính lại 20 mẫu, xác nhận bốn đỉnh. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.
- Đây là QA tư thế một trường hợp, chưa kiểm camera gameplay, VFX hoặc Unit-K. Giữ nguyên runtime, hợp đồng asset và G1.
