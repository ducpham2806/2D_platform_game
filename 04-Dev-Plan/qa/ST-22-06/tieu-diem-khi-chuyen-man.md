# ST-22-06/08 · Giữ tiêu điểm bàn phím khi chuyển qua lại

Vào qua HTML/Vite gốc ở Trạm phản lực và Đấu trường Verdant. Sau khi nút đang có focus bị ẩn:

- Bắt đầu, Tiếp tục hoặc Chơi lại từ menu đưa focus vào sân. Sân có tabindex -1, không thêm một điểm dừng Tab. Space mới vẫn nhảy.
- Tạm dừng trong trận bằng nút có focus hoặc P từ sân đưa focus tới Tiếp tục. Tiếp tục giữ elapsed, Chơi lại đặt lại elapsed.
- Tạm dừng do mất tiêu điểm cửa sổ không giành focus; không đẩy focus ra khỏi phần tử không liên quan hoặc hộp thoại đang mở.
- Verdant có tên sân đúng và kiểm thua do đòn thật trong mô phỏng; Trạm phản lực kiểm đường Thử lại với sự kiện mất ngữ cảnh giả lập.
- Phát lại 28/28 cả exact/carry; stock 13/28. Bỏ ngoại lệ mất tiêu điểm còn 26/28; đặt focus vào Tạm dừng thay vì sân còn 20/28. Renderer thay bằng lớp thử, không kiểm hình, hành vi mặc định trình duyệt, công nghệ hỗ trợ hoặc thiết bị thật.
