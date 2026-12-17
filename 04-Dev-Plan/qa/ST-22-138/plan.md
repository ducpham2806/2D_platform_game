# ST-22-138 · Chân phải qua nhiều vòng Run

Nền da6cf5f. Dùng KaiActor, PrototypeView.follow và cấu hình gameplay để đo ở 1280×720, 60 Hz, đường thẳng trống tốc độ đều sau khi ổn định. Dùng GLB nháp và đồng hồ Run của actor để chiếu các tư thế ST112, ST128, 8-16 từ ST136. So thêm một pha khởi đầu lệch 1 ms để tránh bỏ sót vùng chỉnh hẹp.

Đo ít nhất ba lần qua điểm nối. So chuyển động cổ chân phải theo pixel giữa hai khung liên tiếp và sai khác giữa các phương án. Kiểm tra thời gian lặp, vị trí trong khung và giữ nguyên kết luận ST136. Đây là phép chiếu QA, không đưa GLB vào runtime, không đổi G1 hay hợp đồng asset.
