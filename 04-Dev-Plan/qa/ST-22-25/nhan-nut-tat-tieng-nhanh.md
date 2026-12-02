# ST-22-25 · Nhãn nút tắt tiếng nhanh

Khi tạm dừng trong Trạm phản lực hoặc Verdant, **Tắt tiếng** là nhãn
nhìn thấy và cũng là tên của nút. Phần Có/Không hiển thị trạng thái;
nút vẫn thông báo trạng thái bằng `aria-pressed` và cùng giá trị với ô
Tắt tiếng trong bảng Âm thanh. Đọc/ghi `cv.audio` và âm lượng không đổi.

- Vào HTML gốc qua Vite, bấm Bắt đầu và Tạm dừng trong hai phòng 3D.
- So nhãn hiển thị với nhãn từ cấu trúc nút. Bấm nút hai lần, rồi dùng ô
  trong bảng Âm thanh; kiểm nút, ô, nhãn, âm lượng Nhạc đã chọn và
  giá trị lưu luôn khớp. Tiếp tục và tạm dừng lại không đổi giá trị.
- Bản sửa 28/28 mỗi nền. Hai nền trước sửa 20/28. Đối chứng vẫn hiện
  Có/Không nhưng thêm trạng thái vào tên nút: 20/28.
- Chạy lại: `node replay-quick-mute.mjs REPO JSDOM_PACKAGE_JSON`.

Phép chạy dùng DOM và bộ nhận hình giả, không kiểm bố cục, âm nghe được,
công nghệ hỗ trợ, GPU hoặc thiết bị thật. Không đổi tiêu chí G1.
