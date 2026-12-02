# ST-22-06/08 · QB-90, tạm dừng khi rời trang 3D

Nền kiểm: `main` `6cc38d3`, lối vào Vite và cùng HTML cho Trạm phản lực (`/`) và Verdant (`/?arena=thorna`).

| Ca kiểm | Kết quả mong đợi |
| --- | --- |
| `pagehide` khi đang chơi, không gửi mất tiêu điểm/ẩn trang trước đó | Hiện Tạm dừng, ẩn cụm điều khiển. Vòng lặp không tăng thời gian hay số phát bắn. |
| Mô phỏng `pageshow` của lần trở về từ lịch sử | Vẫn tạm dừng. Chỉ bấm **Tiếp tục** mới chạy; phím bắn, nhảy, lướt đã dồn không chạy lại. |
| Nhấn bắn mới sau tiếp tục | Số phát bắn tăng bình thường. |
| `pagehide` không lưu trang, mất tiêu điểm và ẩn trang thông thường | Cùng đường tạm dừng, không tự tiếp tục khi trang hiện lại. |
| Rời trang từ màn chờ Bắt đầu | Không tự vào trận khi quay lại. |

Kịch bản bàn giao đọc HTML và chạy entry gốc thông qua Vite/JSDOM; render và Web Audio là lớp thay thế để kiểm trình tự gọi, không kiểm đồ họa hay âm thanh. Kiểm trên trình duyệt mục tiêu và quay lại bằng nút lịch sử là bước riêng, chưa thực hiện ở đây. Không đổi điều khiển cảm ứng, model, thời lượng hoạt ảnh hoặc hiệu ứng.
