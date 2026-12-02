# ST-22-06/08 · Giữ Enter trên nút thao tác

- Trong Trạm phản lực hoặc Verdant, trên bố cục thấy nút cảm ứng, dùng bàn phím đưa focus lần lượt tới Nhảy, Lướt và Bắn. Bấm Enter hoặc Enter bàn phím số: mỗi lần bấm mới tạo một lệnh đúng nút. Giữ phím: phím lặp không tạo click hay lệnh mới. Nhả rồi bấm lại vẫn hoạt động.
- Space trên nút chỉ kích hoạt nút khi nhả, không phát thêm lệnh Nhảy toàn màn. Space ở sân vẫn nhảy. Nút tiếp nhận kích hoạt không có pointer; chạm lần đầu vẫn tác động, click từ cùng pointer không nhân đôi. Tạm dừng không giữ thao tác sang lần tiếp tục.
- Bài kiểm lấy điểm vào từ HTML thật, nạp Vite, Three.js, GLTFLoader và bước mô phỏng thật, quan sát lệnh ở đúng bước mô phỏng. Thay WebGL bằng điểm nhận không vẽ. JSDOM không tự tạo click theo bàn phím: bài kiểm mô phỏng Enter khi keydown không bị chặn và Space khi keyup.
- Hai phòng, mỗi phòng GLB và khối xám: main sạch 28/112 → 112/112, nền nối 88/112 → 112/112. Main sạch chưa có đường kích hoạt nút không qua pointer; bản độc lập mang cả điều kiện đó, bản nối chỉ chặn Enter lặp. Không đổi hình, âm thanh, dữ liệu, tốc độ hay nhịp giữ Bắn bằng chạm.
- Chưa xác nhận bằng Chrome native, thiết bị thật, trình đọc màn hình, kết xuất GPU hay nghiệm thu G1. Bài kiểm được lưu cùng bản vá.
