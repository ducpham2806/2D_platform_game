# ST-22-06 · Không giành phím đang có nơi nhận

- Trạm phản lực và Verdant, khi dùng IME hoặc nơi nhận phím đã gọi `preventDefault()`: bỏ qua phím bắt đầu/tạm dừng/tiếp tục và hướng/bắn/nhảy đi qua trình nghe toàn cửa sổ.
- Phím mới bình thường vẫn chạy. Luôn đọc phím thả để không giữ hướng cũ. Không đổi pointer, trạng thái phòng, tốc độ, asset, rig, animation hay VFX.
- Tái hiện qua HTML/Vite và logic thật qua bộ nhận WebGL thay thế: exact 12/38 → 38/38, bản nối qua 22h 12/38 → 38/38. Sau nhả hướng có tính quãng giảm tốc trước khi kiểm đã đứng yên.
- Sự kiện DOM JSDOM mô phỏng quyền sở hữu phím. Chưa xác nhận IME thật, GPU, điện thoại hay người chơi; không mở cổng Prototype.
