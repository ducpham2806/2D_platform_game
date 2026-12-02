# ST-22-07 · Kích thước của mẫu FPS trong báo cáo 3D

- **Tái hiện:** trong Trạm phản lực hoặc Verdant với `measure=1`, chơi đủ hai khung tại 1280×720 (DPR 1,5). Tạm dừng, báo kích thước mới 720×1280 (DPR 2), mở **Kết quả đo**, bấm lưu và đọc JSON.
- **Mong đợi:** báo cáo giữ 1280×720 (DPR 1,5) đến khi thật sự đếm mẫu mới ở bố cục hợp lệ. Khung đầu sau **Tiếp tục** và dấu thời gian RAF trùng không tính. Khi canvas co lại, không gán kích thước mới chưa biết cho mẫu. **Chơi lại** bỏ mốc lượt cũ; nếu chưa có mẫu gắn bố cục hợp lệ, lấy kích thước lúc mở.
- **Ý nghĩa trường:** `viewport` là kích thước cửa sổ theo CSS và DPR trình duyệt, không phải kích thước pixel của bộ đệm GPU. Khi có nhiều bố cục trong lượt, FPS vẫn là tổng hợp của cả lượt và `viewport` chỉ chỉ ra bố cục hợp lệ mới nhất đã gắn mẫu; muốn so riêng từng bố cục cần đo thành lượt riêng. Không đổi cấu trúc V1, mã gửi, dữ liệu báo cáo đã lưu, thời gian chơi hay điều khiển.
- **Giới hạn:** kiểm qua HTML/Vite, dữ liệu game và Three với điểm nhận WebGL giả lập. Không đo FPS vật lý, thiết bị, xoay màn hình thật hoặc nghiệm thu ST-22-07.
- **Kết quả:** mỗi nền 6/14 trước sửa, 14/14 sau sửa; gồm tạm dừng rồi đổi bố cục, tiếp tục với khung đầu chưa được đếm, resize hợp lệ, canvas co, lượt mới và dấu thời gian trùng.
