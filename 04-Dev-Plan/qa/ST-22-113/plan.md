# ST-22-113 · Vận tốc cổ chân phải qua biên Run

Nền 75bce11. Kiểm độ nhạy của sai phân ST112 với hai đầu clip bằng sai phân bậc hai dùng ba mẫu bên trong mỗi phía. So thêm bản chỉ chuẩn hóa quaternion ở đầu và cuối trong bộ nhớ. Sáu độ phân giải 64–2048. Giữ đối chứng ST109 và IK ST112.

Thử đưa hai vận tốc cổ chân phải về trung bình bằng hiệu chỉnh bậc ba triệt tiêu sau 1/8 khoảng khóa mỗi bên, ước lượng từ mẫu trong ở 1024. Giữ khóa gốc. Đo cả vận tốc cổ chân và toàn bộ 6.995 đỉnh. Trên 4.609 mẫu kiểm sàn, tiếp đất, Muzzle, sai số mục tiêu và chiều dài ≤ 0,001 mm, độ dịch XZ bổ sung của đỉnh chân đang tiếp đất so với ST112. Chưa có tốc độ mặt đường để kết luận trượt trong game. Không đề xuất tích hợp nếu mất tiếp đất, xuyên sàn hoặc có đỉnh tăng chênh vận tốc trên 1e-6 mm/s. Giữ GLB, runtime và G1.
