# ST-22-129 · Tách ảnh hưởng của cửa sổ chỉnh Run

Nền c2f9a20. Lấy tâm 21,5% của ST128. So 64 và 2.048 bước, hai cách tính vận tốc, trên 6.995 đỉnh. Tách bước thời gian n khỏi hệ số suy giảm (1 − 8i/w)² tại mẫu i bằng cách nhân cả hai hệ số khớp với tỷ số suy giảm đích và gốc. Thử chéo w=64 và 2.048 trên cả hai n. Giữ tư thế nền, thời gian và IK tại n. Chỉ dùng phép thay thế này để chẩn đoán.

Đối chiếu n=w với ST128. So tập chỉ số tăng trên 1e-6 mm/s so với ST112, đếm theo xương, phần giao và phần riêng. Kiểm tra liệu đổi suy giảm có tái hiện chênh lệch số đỉnh hay không. Không thay GLB, runtime hoặc G1.
