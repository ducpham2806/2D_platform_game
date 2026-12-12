# ST-22-96 · Vận tốc nguồn và tiếp tuyến chung của Jump

Nền 5cf6194. Khóa 10–13 của Jump Thigh.R theo ST95. Với mỗi khóa 11, 12, lấy mẫu Blender tại khóa và hai phía cách 1%, 2%, 4% thời lượng 11–12. Căn dấu theo quaternion GLB. Dùng thời gian Blender thực để ước lượng đạo hàm bậc hai một phía với bước 1% và 2%. Chiếu đạo hàm lên mặt phẳng tiếp tuyến. So chênh lệch vận tốc góc trái/phải và giữa hai bước trên từng phía.

Chỉ thử tiếp tuyến chung nếu cả bốn chênh lệch tại mỗi khóa dưới 0,02 rad/s. Đây là điều kiện thăm dò số học (khoảng 1,15°/s), không phải ngưỡng nghiệm thu hay chứng minh C1. Dùng trung bình trái/phải bước 2% cho cả in và out tại mỗi khóa, không đổi giá trị hoặc thời gian. Nếu không đạt, chỉ báo số đo nguồn và đối chứng.

Tách mẫu ước lượng khỏi 26 đối chứng ST95 và 15 mẫu bổ sung tại 7%, 23%, 44%, 71%, 93% mỗi khoảng. So sai số đỉnh lớn nhất, góc Thigh.R và bước nhảy tại khóa 10–13. Chạy hai lần chỉ đọc trên GLB đổi dấu ST91. Không điều chỉnh sau đo, không ghi nguồn, GLB hoặc runtime.

## Làm rõ trước khi chạy

Hai dòng ST95 1-1 và 1-99 trùng mẫu bước 1% dùng để kiểm tra độ ổn định. Giữ đủ 26 dòng để đối chiếu baseline, gắn nhãn trùng theo đồng hồ thực và loại khỏi thống kê độc lập. Chỉ dùng 15 mẫu mới để đánh giá ngoài tập ước lượng.
