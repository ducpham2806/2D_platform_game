# ST-22-127 · Tìm ngưỡng xuất hiện đỉnh mới trong Run

Nền 5224cf5. Thử mọi k nguyên từ 10 đến 25 theo công thức ST126, đối chứng k=0, 10, 25. So hai phép đo 2.048 bước ở 6.995 đỉnh với ST112, ghi chỉ số, nhóm xương và mức tăng của đỉnh ngoài tập 164 ST125. Kiểm bảy đỉnh tại k=25 có trùng giữa hai phép đo không và xuất hiện lần đầu khi nào.

Đo đủ 12 phép đo điểm nối cho mọi k. Chọn k không sinh đỉnh mới ở 2.048 bước, giảm số đỉnh và giảm mức tăng lớn nhất so với k=10 ở cả hai cách đo. Ưu tiên giá trị lớn nhất trong các mức tăng qua 12 phép đo thấp nhất, hòa chọn k nhỏ hơn. Ngưỡng tăng 1e-6 mm/s. Sàng lọc trong bộ nhớ, giữ GLB, runtime và G1.
