# ST-22-106 · Run và mặt phẳng Y=0

Nền ea3f091. Đọc ST103 theo SHA, giữ root gốc. Theo ST46–47, mỗi bên kiểm 300 đỉnh Foot trọng số ≥0,9 và 30 điểm trong dải 4 mm thấp nhất ở bind pose. Lấy 64 phần bằng nhau mỗi khoảng khóa trên cả chu kỳ. Đo vị trí đế, chênh vận tốc và tư thế quanh biên 36/0 cùng khóa 24. Đối chiếu với LoopRepeat.

Sau khi đo nền, thử trên bản sao trong bộ nhớ. Đưa quaternion Shin.R tại hai điểm về phía trung điểm hai khóa lân cận bằng SLERP 25%, giữ dấu gần khóa gốc. Đo lại góc, vận tốc đế, độ thấp và độ dịch chân. Loại nếu tăng xuyên mặt phẳng, đổi tư thế tiếp xúc quá 1 mm hoặc tăng chênh vận tốc tại điểm thử. Đây là tiêu chí sàng lọc cục bộ. Không ghi GLB, không duyệt runtime, art hay G1.
