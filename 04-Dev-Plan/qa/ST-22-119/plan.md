# ST-22-119 · Phân tích vận tốc bàn chân phải

Nền 97694ce. Trên 302 đỉnh FootR của ST118, phân rã vị trí thành tâm cổ chân, vectơ cục bộ cố định tại mẫu đầu xoay theo quaternion thế giới và phần dư (kể cả biến dạng, tỷ lệ, sai số). So ST112, ST117 both, ST118 partial và full. Tách thêm dịch tâm trước IK và hiệu chỉnh IK.

Giữ hai công thức ST113 và sáu độ phân giải. Tái lập cực đại toàn thân, bàn chân và tâm của ST118. Kiểm tổng vectơ trên từng đỉnh trong 1e-6 mm/s, báo RMS và chiếu lên hướng chênh vận tốc tại cùng đỉnh cực đại. Không cộng độ lớn riêng. Chỉ phân tích biên trong bộ nhớ, giữ GLB, runtime và G1.
