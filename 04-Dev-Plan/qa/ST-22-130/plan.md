# ST-22-130 · Đóng góp của IK vào vận tốc nền Run

Nền ad69001. Đo hai phía vòng chạy ở 64 và 2.048 bước với tâm 21,5%. Lấy vị trí trước IK từ tư thế đã khôi phục của ST126, kiểm độ nâng cổ chân phải với công thức clearance và đối chiếu các phép đo gốc với ST129.

Giữ D là thay đổi vector chênh vận tốc do bản thử. So |J+D| − |J| trên 6.995 đỉnh khi J dùng nền sau IK, trước IK hoặc chỉ thay một mẫu sau IK bằng mẫu trước IK. Dùng ngưỡng 1e-6 mm/s cho cả hai phép đo. Đo riêng tác động của mẫu thứ ba từ cuối và kiểm tổng các đóng góp. Chỉ phân tích số học, giữ GLB, runtime và G1.
