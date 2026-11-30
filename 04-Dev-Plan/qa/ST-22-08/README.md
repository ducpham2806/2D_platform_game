# Kiểm asset Thorna trong demo Verdant 2.5D

Ngày 30/11/2026. Nhánh `codex/asset-thorna-3d`, nền `8a3ca7f`. Điều phối theo O-W-R. Orchestrator chọn phạm vi và tiêu chí. Hai Worker dựng model và nối lớp vẽ. Reviewer `studio_qa` kiểm bản build độc lập.

## Kết quả trong game

| Ca | Kết quả |
| --- | --- |
| [PC, vào đấu trường](pc-01-thorna-dau-truong.png) | Chromium, 960 × 576 CSS px, DPR 2. Thorna đứng đúng chân sàn, thấy rõ rễ, mắt và lõi. Bục phải che một phần tán khi boss đứng bên dưới. |
| [Báo Gai Quạt, Pixel 7 ngang giả lập](touch-01-thorna-bao-don.png) | 863 × 360 CSS px, DPR 2,625, `q=low`. GLB trả 200 từ đường dẫn con. Ở giây mô phỏng 6,40, lõi hổ phách và vạch đỏ trên sàn đọc được. Tự chơi hạ boss rồi khởi tạo lượt mới với đúng một `ThornaGLB`, dùng lại cùng mô hình. |
| [Tệp GLB bị chặn, PC](pc-02-thorna-du-phong.png) | 960 × 576 CSS px, DPR 1, `q=low`. Ép đường dẫn GLB trả 404. Hình khối dự phòng xuất hiện, vào trận và báo Gai Quạt cùng nhịp. Console ghi 404 và cảnh báo dự kiến. |
| [Kiểm tán lá giữa hai bục, PC](pc-03-thorna-vi-tri-kiem-thu.png) | 960 × 576 CSS px, DPR 1, `q=low`. Reviewer dời riêng tâm boss từ 552,64 px sang 472 px và giữ camera. Khung kiểm cho thấy trọn tán, dây leo và chân ở tỉ lệ trong game. |

Không có ngoại lệ JavaScript chưa xử lý ở các ca tải, phát lại và dự phòng. Ảnh dùng bước thời gian do kịch bản điều khiển. Số FPS hiện trong ảnh là của chế độ quay. ST-22-07 vẫn chờ số đo trên thiết bị thật.

[Ảnh xem riêng Thorna](thorna-goc-3-4.png) dùng cùng GLB, render ở góc trực giao 3/4 trong Three.js để xem tạo hình ngoài đấu trường.

## Quy cách và cách kiểm lại

- GLB 109.636 byte (107,1 KiB), 1.668 tam giác, 17 primitive, 7 vật liệu. Gốc chân `Y=0`, cao 3,15 đơn vị. Đạt ngân sách thử 250 KiB và 2.500 tam giác.
- SHA-256 của GLB `d1ff86bced51b6ef730c55a100f8c6082c5a957863121383b84d7eb3af190c91`. SHA-256 của bundle demo `dc571107e86848a15b223c96d389846d8c1d16844462ac251d2fff8e1fed09be`.
- Từ `game/`, chạy `npm run build` rồi `npm run preview`. Mở `/demo-25d.html?auto=1`, xem từ lúc vào đấu đến khi tự chơi lại. Reviewer dùng Chromium với Playwright và `&capture=1` để chụp ở nhịp cố định. Kiểm bản dự phòng bằng cách trả 404 cho `assets/prototype3d/thorna.glb` rồi tải lại trang.
- `tests/demo25d.test.ts` đọc GLB thật, kiểm gốc chân, phản hồi khi Hoa Nở và phục hồi dáng, sáng lõi, vị trí khi đổi thực thể boss.
