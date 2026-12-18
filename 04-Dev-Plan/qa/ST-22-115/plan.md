# ST-22-115 · Hướng gập gối phải khi chạy

Nền bb41a91. Giữ XZ của ST114 và xoay mặt phẳng gối quanh trục hông → mục tiêu cổ chân. Góc bằng tốc độ có dấu nhân cùng hàm thời gian bậc ba với XZ. Đối chứng tốc độ 0 và thử ±0,125, ±0,25, ±0,5, ±1 rad/s. Chỉ thử trong bộ nhớ.

Lặp 4.609 mẫu, hai phép đo ở sáu độ phân giải, giữ tiêu chí ST114 so với ST112 (sàn, tiếp đất, Muzzle, dung sai IK 0,001 mm và không đỉnh nào tăng trên 1e-6 mm/s). Với các bản đạt hình học, so mức tăng lớn nhất trên cả 12 phép đo, hòa thì lấy số đỉnh tăng tệ nhất nhỏ hơn rồi trị tuyệt đối tốc độ nhỏ hơn. Báo thêm từng nhóm ở 2048 bước và so XZ. Không tự duyệt GLB, runtime hay G1.
