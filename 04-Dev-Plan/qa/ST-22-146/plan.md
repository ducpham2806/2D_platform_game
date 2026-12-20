# ST-22-146 · Giảm trọng số Jump ban đầu

Nền c2be830. Dùng a = b = 0, giữ tỷ lệ Run và Idle. Thử J = u − c × u × (1 − u) với u là tiến độ 85 ms, c = 0 (đối chứng), 0,25, 0,5, 0,75 và 1. Kiểm cả tám khung Jump, phân bố khung đỉnh, ca trượt mới và hết trượt theo ST143 trên 30 chuỗi Kai và 30 chuỗi Unit-K nháp. Không thay đổi thời gian clip, GLB, runtime hoặc G1. Chưa tích hợp khi còn trượt.
