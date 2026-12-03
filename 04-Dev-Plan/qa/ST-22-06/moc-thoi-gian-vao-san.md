# ST-22-06/08 · Đặt mốc thời gian khi vào sân 3D

Qua điểm vào HTML/Vite gốc của cả Trạm phản lực lẫn Verdant, bộ thử đưa các dấu thời gian RAF xác định:

- Sau một khoảng chờ chưa có RAF ở menu hoặc màn Tạm dừng, Bắt đầu, Tiếp tục và Chơi lại không đưa thời gian chờ vào trò chơi.
- Khoảng ngắn sau thao tác vẫn tích lũy đủ một bước; lần nhảy đầu sau Tiếp tục không mất. RAF có timestamp cũ hơn thao tác không tạo delta âm hoặc hạ mốc. Các khung chơi liên tục và giới hạn bù khi RAF chơi chậm không đổi.
- Mất tiêu điểm vẫn tạm dừng; sau lệnh Tiếp tục, thời gian thực trong pha chơi vẫn được tính. Không đo RAF, hình, âm, thiết bị hay hiệu suất thật.
- 28/28 exact và carry; đối chứng gốc 16/28, chỉ neo khi rời Tạm dừng 26/28, timestamp cũ hạ mốc 24/28. JSDOM dùng renderer thay thế.
