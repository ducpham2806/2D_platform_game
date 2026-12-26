# ST-22-122 · Giảm biên độ chỉnh cả hai khớp khi chạy

Nền 9e86bb8. Thử 25%, 50%, 75% của locked ST120 trên cả ThighR và ShinR, giữ Y và bù hướng toàn phần. So với old, both, locked, zero của ST121. Đo chênh tốc độ góc trước IK, số đỉnh xấu hơn ST112, phần giao với locked và mức tăng lớn nhất.

Giữ tiêu chí ST121 trên 4.609 mẫu và 12 phép đo điểm nối. Muzzle không đổi, Y mọi đỉnh ≥ 0, cùng cửa sổ tiếp đất ở ngưỡng 1 mm. Sai số đích IK, cao độ và độ dài xương ≤ 0,001 mm, lệch hướng chân ≤ 1e-5 rad. Không đỉnh nào trong 6.995 đỉnh tăng chênh vận tốc quá 1e-6 mm/s so với ST112. Thử trong bộ nhớ, giữ GLB, runtime và G1.
