# ST-22-152 · Giữ quá trình nhả Run của KaiActor

Nền 6997bd9. Giữ nguyên KaiActor đến hết Idle. Ngay trước lần cập nhật Jump đầu, nếu còn Run, chốt tỷ lệ Run và Idle hiện tại rồi cho cả hai giảm trong 85 ms cùng lúc Jump tăng bằng Three.js. Nếu Run đã hết, giữ nguyên. Đo 60 chuỗi và hai cửa sổ ST143, kiểm riêng 13 chuỗi ST151. Chỉ thử ngoại tuyến, không đổi runtime, GLB, G1.
