# ST-22-139 · Ngắt hòa trộn Idle → Run → Idle

Nền 122abf2. Chạy KaiActor với GLB nháp Unit-K và GLB hiện hành riêng biệt ở 60 Hz. So trả Idle sau 1–5 khung Run với đối chứng chạy đủ 36 khung. Đo bước thay đổi trọng số, vị trí cổ chân tại lần trả Idle, kiểm tra trạng thái cuối và tạm dừng.

Nếu có nhảy trọng số, thử trong bộ nhớ một cách đảo chiều từ trọng số hiện tại, giữ pha clip khi chưa tắt hẳn. Dùng thời gian hòa trộn 85 ms như KaiActor. Không đổi GLB, runtime, G1 hay hợp đồng asset. Kiểm tra lại bằng test và review độc lập.
