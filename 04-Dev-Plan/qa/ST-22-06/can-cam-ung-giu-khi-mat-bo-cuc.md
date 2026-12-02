# ST-22-06 · Giữ yên ngón khi vùng cần cảm ứng biến mất

Giữ cần lệch tâm. Sau khi trình quan sát kích thước thông báo vùng cần về 0,
game phải đọc hướng 0 ở bước mô phỏng tiếp theo ngay cả khi không có sự kiện
trỏ. Khi vùng hiện lại, không tự phát lại hướng đã xóa. Ngón còn giữ quyền
điều khiển chỉ lái tiếp sau lần di mới; nếu mất quyền giữ, ngón cũ không
được lái, bàn phím và một lần chạm mới vẫn hoạt động. Vùng hợp lệ đổi kích
thước mà không bị mất không ngắt hướng đang giữ.

- **Phạm vi:** Trạm phản lực và Verdant qua `index.html`, Vite và cảnh Three.
  Giả lập hộp kích thước, thời điểm gửi thông báo và quyền giữ con trỏ. Thay
  đầu xuất GPU, không thay mô phỏng. Kiểm cả đầu vào mô phỏng và vị trí Kai.
- **Đối chứng:** 66/66 trên cả hai bản; trước sửa 30/66 trên main và 46/66
  trên chuỗi 9h. Bỏ riêng bước nhả quyền giữ đã mất: 60/66. Không có trình
  quan sát: 30/30 mỗi bản cho đường sự kiện trỏ; không hứa bắt ca giữ yên.
- **Chi phí:** không đọc bố cục trong `read()`; kiểm số lần đọc không đổi
  trong tám bước giữ yên ở hộp hợp lệ và khi thông báo mà không có ngón giữ.
- **Chạy lại:** `node replay-stationary-stick.mjs REPO JSDOM_PACKAGE_JSON`;
  dùng `--no-observer` cho kiểm đường dự phòng.

Không xác nhận xoay máy, thứ tự sự kiện hay quyền giữ native, sau ẩn-hiện trước
thông báo, WebGL, phần cứng, trình đọc màn hình, tải/FPS hay nghiệm thu người
chơi. Không đổi asset, hoạt ảnh, hiệu ứng, bố cục, luật di chuyển hoặc G1.
