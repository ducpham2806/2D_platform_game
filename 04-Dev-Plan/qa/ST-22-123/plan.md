# ST-22-123 · Kiểm tra đường xử lý Run ở biên độ 0%

Nền bfdbfb4. Tắt chỉnh cả hai khớp trước IK. So bốn trường hợp zero (ST112), orient (chỉ bù hướng), height (chỉ giữ Y sau IK của ST112), q0 (cả hai). Giữ các đối chứng old, forced, both, locked và zero của ST122. So từng đỉnh giữa q0 và từng trường hợp riêng để tránh suy diễn từ số lượng.

Đo 4.609 mẫu và 12 phép đo điểm nối như ST122. Muzzle không đổi, Y mọi đỉnh ≥ 0, cùng cửa sổ tiếp đất ở ngưỡng 1 mm. Sai số đích IK, cao độ và độ dài xương ≤ 0,001 mm, lệch hướng chân ≤ 1e-5 rad. Ghi nhận mọi mức tăng chênh vận tốc trên 1e-6 mm/s trong 6.995 đỉnh so với ST112. Chỉ chẩn đoán trong bộ nhớ, giữ GLB, runtime và G1.
