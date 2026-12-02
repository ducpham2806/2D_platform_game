# ST-22-06 · Hủy chạm Nhảy và Lướt (3D)

- Mở Trạm phản lực hoặc đấu trường Verdant, bấm Bắt đầu. Chạm Nhảy hoặc Lướt, gửi hủy chạm hoặc mất giữ con trỏ trước lần đọc đầu. Kai không nhảy/lướt. Khi đã đọc và bắt đầu di chuyển, hủy tiếp xúc không tua lại.
- Chạm rồi thả hợp lệ trong cùng khung phải còn một thao tác; giữ lâu không kích hoạt lại. Một mã chạm khác không xóa thao tác này. Thao tác bàn phím và kích hoạt nút đã có trên bản nối không bị hủy theo.
- Tạm dừng, tiếp tục hoặc chơi lại phải loại thao tác chưa đọc. Sự kiện thả cũ không chạy lại; chạm mới hoạt động.
- JSDOM với HTML/Vite, phòng mô phỏng và cảnh Three.js thật, thay đầu xuất GPU. Exact 60/60 so với nền 44/60; carry 64/64 so với nền 52/64. Đối chứng coi hủy là thả 56/64; đối chứng làm rơi chạm-thả nhanh 52/64. Bắn 30/30 và cửa relay 12/12 trên carry.
- Không đo thiết bị, native Pointer Events/AT, hình GLB, WebGL, âm thanh, người chơi hoặc G1. Không đổi physics, timing, asset, animation/VFX hay dữ liệu.
