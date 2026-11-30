# ST-22-08 · Thorna trong đấu trường Verdant 3D

Kiểm ngày 30/11/2026 trên nhánh `codex/asset-thorna-3d`, nền `27516fb`. Orchestrator chọn đấu trường và nối điểm vào. Hai Worker đảm nhiệm mô phỏng và lớp vẽ. Reviewer theo vai `studio_qa` kiểm độc lập trong Chromium trên bản build đặt dưới thư mục con.

[Bộ đo trận trên điện thoại qua LAN](do-lan.md).

## Kết quả

| Ca | Bằng chứng và kết quả |
| --- | --- |
| [Gai Quạt trên PC](pc-02-gai-quat.png) | Chân GLB tại Y=0, trục mặt xoay theo Kai. Tán, dây và lõi đổi từ tư thế chờ sang báo đòn. Năm đường báo giữ nguyên tọa độ khi Kai đi ngang, sau đó phát năm gai. Khoảng giữa hai mẫu chuyển trạng thái là 0,667 s mô phỏng. |
| [Dây Quất trên Pixel 7 ngang giả lập](touch-02-day-quat-lech-ben.png) | 863 × 360 CSS px, DPR 2,625, `q=low`. Cần ảo dịch Kai sang bên. Dải quét đổi hướng khi đòn mới được chuẩn bị. Nút chạm Bắn làm Thorna từ 250 xuống 246 máu. |
| [Rễ Trồi](pc-05-re-troi.png) | Ba vòng báo trên sàn. Trong ca khác, Reviewer dùng bàn phím và nhảy đáp lên bục đông tại Y=0,85. Rễ Trồi đánh dấu sàn bên dưới, máu Kai giữ 88/100 qua đòn. Test logic xác nhận bục cao cũng tránh được Hoa Nở. |
| [Hoa Nở](pc-06-hoa-no.png) và [choáng](pc-07-choang.png) | Ở pha 3 có 12 vòng trong bố trí được kiểm. Lõi chuyển tím và tán co khi báo. Lõi xanh lúc choáng. HUD trên bên trái để trống vùng báo gần Kai. Chuỗi phím kiểm thử hạ Thorna qua ba pha bằng Arc Cannon. |
| Tạm dừng và chơi lại | Thời gian mô phỏng, vùng báo và dáng Thorna đứng yên trong menu tạm dừng. Chơi lại đưa Kai về vị trí ban đầu và Thorna về pha 1 với 250 máu. |
| Đường dự phòng và phòng mặc định | Ép GLB trả 404 vẫn có hình dự phòng và năm vùng Gai Quạt. Trang gốc vào Trạm phản lực và nhận đầu vào như trước. Route đấu trường và nút quay lại giữ tùy chọn chất lượng. |

PC dùng 960 × 576 CSS px, DPR 2. Sáu ca độc lập đạt, với 0 lỗi JavaScript chưa xử lý. Riêng ca dự phòng có lỗi tải 404 và cảnh báo có chủ đích. Kịch bản dùng đầu vào bàn phím và cảm ứng của trình duyệt, điều khiển đồng hồ để lấy khung hình ổn định. Kết quả trên thiết bị thật và cân bằng với người chơi vẫn chờ xác nhận.

## Cách kiểm lại

- Từ `game/`, chạy `npm run build` và `npm run preview`. Mở `/?arena=thorna`, bấm **Bắt đầu**. WASD hoặc cần ảo để đổi vị trí, giữ J hoặc **Bắn** để hạ boss.
- `?arena=thorna&debug=1` cho phép đọc `cv3d()` trong DevTools để so trạng thái, dáng model và số vùng báo. Dùng `q=low` cho ca màn hình nhỏ. Khi ép URL model trả 404, kiểm trận vẫn vào được.
- Thời gian báo trong cấu hình của bốn đòn lần lượt là 0,65 s, 0,72 s, 0,8 s và 1,25 s. Bộ đọc cấu hình yêu cầu ít nhất 0,5 s. Các test kiểm va chạm, độ cao bục, đổi pha, kết quả trận và trả dáng khi chơi lại.

Build kiểm dùng `index-BB4sC3Xg.js` (SHA-256 `3859ccad5d140dc969e29b18736c0b1c77c7fac8878c68e2bd372935742c4cd2`). GLB `d1ff86bced51b6ef730c55a100f8c6082c5a957863121383b84d7eb3af190c91`, 1.668 tam giác, khoảng 107 KiB. [Dấu vân tay tệp nguồn](stamp.txt).
