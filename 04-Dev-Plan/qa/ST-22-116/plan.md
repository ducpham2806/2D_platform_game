# ST-22-116 · Độ nhạy tại điểm nối Run

Nền 033f13b. Tuyến tính hóa quanh IK ST112. Dùng ba hệ số nhân X, Z của ST114 và tốc độ xoay gối ST115 tính theo rad/s. Sai phân trung tâm với bước 0,01 và 0,005. Đo 6.995 đỉnh trên sáu lưới, hai công thức ST113. Tái lập đối chứng ST112 và XZ. Chỉ đo biên trong bộ nhớ, không xuất GLB, không đổi runtime hay G1.

Tìm bốn vectơ độ nhạy độc lập affine có tổ hợp lồi dương bằng 0 ở cả hai bước trong cùng phép đo. Nếu tìm thấy, mọi hướng khác 0 đều làm tăng ít nhất một giá trị trong mô hình tuyến tính đó. Kiểm riêng các hướng ±X, ±Z, ±gối bằng phép đo IK thực. Không suy ra bất khả thi cho thay đổi hữu hạn hoặc mọi cách làm mượt. Nếu không có chứng cứ, ghi chưa kết luận.
