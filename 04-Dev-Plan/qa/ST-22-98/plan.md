# ST-22-98 · Toàn kênh Jump Thigh.R

Nền 3f25c75. Đọc hai GLB ST91 theo SHA ST92, so từng bộ ba quaternion ở 29 khóa để xác định các khóa đổi dấu. Đo tư thế Blender tại khóa và ở 1%, 2%, 4% mỗi phía theo độ dài khoảng tương ứng. Tại hai đầu chỉ dùng phía có dữ liệu. Chiếu tiếp tuyến GLB và đạo hàm bậc hai Blender lên mặt phẳng tiếp tuyến, căn dấu theo giá trị khóa bản đổi dấu. Ghi cosin cho 56 phía có sử dụng. Bỏ phân loại hướng nếu độ lớn một trong hai dưới 0,001 mỗi giây.

Thử trên bản sao track Three r170 trong bộ nhớ. Chỉ thay cả hai tiếp tuyến của khóa trong đã đổi dấu nếu cả hai cosin âm và bốn chênh lệch vận tốc ST96 dưới 0,02 rad/s. Dùng trung bình hai phía bước 2%. Không đổi giá trị hoặc thời gian khóa. Kiểm độ nhảy vận tốc ở tất cả khóa trong. Đo góc cục bộ ở 13%, 29%, 50%, 73%, 89% của 28 khoảng, tách khỏi mẫu ước lượng. Kiểm Hermite riêng và tái lập hai lần. Không xuất GLB, không duyệt mesh, runtime, art hay G1.
