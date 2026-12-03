# ST-22-06/08 · Nút chính ở điều khiển trỏ 3D

- Nút phải, nút giữa của chuột và nút hông bút không được lái cần ảo, Nhảy, Lướt, Bắn, bắt ID hoặc ngăn thao tác mặc định của con trỏ. Cả hai phòng: mỗi loại sự kiện kiểm riêng trên cả bốn điều khiển.
- Nút chính nhận ngay. Ngón thứ hai vẫn bắn khi ngón thứ nhất điều hướng. Mỗi điều khiển giải phóng đúng ID; nhả nhầm ID không dừng bắn, hủy/lost capture đúng ID thì dừng. Space ngoài nút vẫn Nhảy; điều khiển đang ẩn khi tạm dừng không tác động.
- Kiểm bằng HTML và Vite thực, JSDOM cho DOM, lớp không vẽ thay WebGL, dùng logic phòng và dữ liệu repo. Trạm phản lực và Verdant mỗi phòng 22 ca, tổng 44/44 mỗi nền. Hai nền chưa sửa 16/44; đối chứng chỉ Bắn còn nhận nút phụ 34/44.
- Chỉ đo đường nhận sự kiện mô phỏng và trạng thái phòng; không chứng minh tác vụ mặc định trình duyệt thật, ảnh, âm thanh, chuột/bút/cảm ứng thật, đọc màn hình hoặc G1.
