# ST-22-124 · Bù phần xoay dư của Run

Nền 008f567. Lấy góc xoay cục bộ sau IK theo công thức ST112 × nghịch đảo nghiệm 0% × nghiệm thử cho ba khớp chân phải. Khi hai nghiệm trùng nhau, giữ nguyên quaternion ST112 để tránh làm tròn. Kiểm tra 0% tái tạo chính xác toàn bộ đỉnh và cổ chân trước khi thử 25%. Đối chiếu nghiệm thô với ST123 q0 và ST122 q25.

Giữ 4.609 mẫu, 12 phép đo điểm nối và Muzzle. Y mọi đỉnh ≥ 0, cùng cửa sổ tiếp đất ở ngưỡng 1 mm. Sai số đích IK, cao độ và độ dài xương ≤ 0,001 mm, lệch hướng chân ≤ 1e-5 rad. Không đỉnh nào trong 6.995 đỉnh tăng chênh vận tốc quá 1e-6 mm/s so với ST112. Thử trong bộ nhớ, giữ GLB, runtime và G1.
