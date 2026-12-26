# ST-22-135 · Tăng bước chỉnh Run theo hướng ST134

Nền 860a55a. Từ ST128, thử h = 0, 0,01 rồi nhân đôi tới 20,48 điểm phần trăm theo hướng (−0,70999, −0,70421). So với ST112 ở 6.995 đỉnh × 12 phép đo, ngưỡng 1e-6 mm/s. Chọn bước lớn nhất giảm cả 2.551 lượt vượt của ST128 trên 1e-6 mm/s mà không thêm lượt mới. Báo cả chi phí nếu giảm hiệu quả làm mượt ở cổ chân.

Đo lại ST128 và bước chọn trên 4.609 mẫu theo ST128, giữ cửa sổ tiếp đất, Muzzle, Y không âm, sai số IK, độ dài và cao độ ≤ 0,001 mm, góc ≤ 1e-5 rad. Chỉ thử trong bộ nhớ, giữ GLB, runtime và G1. Mọi lượt còn vượt đều chặn tích hợp.
