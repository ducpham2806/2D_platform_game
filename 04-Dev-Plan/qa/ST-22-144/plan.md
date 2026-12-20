# ST-22-144 · Chuyển trọng số Run sang Idle khi nhảy

Nền 5f476d4. Giữ pha Idle và lịch Jump 85 ms của ST143. Nhân phần Run còn lại với (1 − b × trọng số Jump), chuyển phần giảm sang Idle. Thử b = 0 (đối chứng), 0,25, 0,5 và 1 ở cả hai hệ số nhả. Đo hai khung Idle rồi kiểm đủ sáu khoảng chờ trên Kai và Unit-K. Giữ ngưỡng ST143 và thống kê ca mới trượt. Không đổi runtime, GLB, G1 hoặc gửi job.
