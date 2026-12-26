# ST-22-117 · Khớp vận tốc xoay trước IK

Nền 4178349. Thử ThighR, ShinR và cả hai, không cộng XZ hay xoay mặt phẳng gối. Lấy vận tốc góc cục bộ theo cung ngắn của từng khoảng khóa đầu và cuối. Nhân bên phải quaternion hiện tại với hiệu chỉnh nửa chênh lệch vận tốc cuối trừ đầu, dùng hàm thời gian ST115 trong 1/8 khoảng khóa. Đo lại độ cao chân sau xoay rồi chạy IK ST112. Nhánh không nâng chân phải bỏ qua IK. Kiểm đối chứng hệ số 0 và tái hiện riêng sai lệch ép IK ST116.

Kiểm 4.609 mẫu, Muzzle, Y ≥ 0, cùng cửa sổ tiếp đất và sai số IK ≤ 0,001 mm. Đo hai công thức ST113 trên sáu lưới. Chưa đề xuất tích hợp nếu bất kỳ đỉnh nào trong 6.995 đỉnh tăng chênh vận tốc hơn 1e-6 mm/s so với ST112. Chỉ thử trong bộ nhớ. Giữ GLB, runtime và G1.
