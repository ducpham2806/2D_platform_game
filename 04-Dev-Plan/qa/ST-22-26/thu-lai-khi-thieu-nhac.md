# ST-22-26 · Thử lại khi thiếu nhạc

Nền: `main` `6cc38d3`. Dùng HTML và entry Vite hiện hành của Trạm phản lực và Verdant. Lấy cấu hình, tên và tệp nhạc từ nguồn đã ghim. Chỉ lớp Web Audio, WebGL và phản hồi tải tệp được mô phỏng cục bộ.

| Ca kiểm | Kết quả mong đợi |
| --- | --- |
| Một lớp nhạc trả 404 | Vào chơi và thời gian trận vẫn chạy; không mở lớp nhạc lẻ. |
| Tạm dừng rồi Tiếp tục khi nguồn đã hoạt động lại | Không tải lại; không đổi nhạc giữa lượt. |
| Tạm dừng rồi chủ động Chơi lại | Thử tải đủ lớp đúng một lần; hai lần bấm nhanh không tạo thêm yêu cầu khi đang chờ. |
| Tải xong sau Chơi lại | Mỗi lớp tạo một nguồn; chung thời điểm phát và độ dài vòng lặp. Verdant bắt đầu chỉ lớp đầu có mức dương. |
| Chơi lại sau khi đã tải thành công | Dùng bộ đệm thành công, không gọi tải lại, vẫn khởi động đúng một nguồn mỗi lớp. |

Kịch bản tách khỏi ứng dụng, không thêm thư viện thời gian chạy. Không nghiệm thu codec, âm nghe thực tế, đồ họa, bộ nhớ đệm lịch sử hay điện thoại. Không đổi thiết lập nhạc, file âm, hoạt ảnh hoặc điều khiển.
