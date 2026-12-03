# ST-22-06/08 · Đồng hồ HUD không đọc chen thông báo

Hai phòng dùng chung đồng hồ đếm thời gian đã chơi. `<output>` mặc định có vai
trò `status` và vùng đọc tự động lịch sự; đồng hồ lại đổi sau mỗi giây. Chỉ phần
tử đồng hồ dùng vai trò `timer` và lấy tên từ nhãn **ĐỒNG HỒ** có sẵn.
`timer` mặc định không phát bản cập nhật tự động. Không đổi cách tính thời gian,
kiểu trình bày, điều khiển, tiêu điểm, thông báo checkpoint, máu hay tổng kết.

- [ARIA in HTML: vai trò của output](https://www.w3.org/TR/html-aria/#el-output).
- [WAI-ARIA 1.2: timer và mức thông báo](https://www.w3.org/TR/wai-aria-1.2/#timer).
- Vào HTML gốc qua Vite và thực hiện Trạm phản lực/Verdant, mỗi phòng GLB và khối
  xám; DOM, Web Audio và đích vẽ mô phỏng. Dùng trạng thái sát đích/sát thua
  tổng hợp để vẫn đi qua quy tắc kết quả của phòng.
- Kiểm đồng hồ ẩn khi sẵn sàng, tích tắc khi chơi, giữ khi dừng, đếm tiếp sau
  **Tiếp tục**, bằng dòng thời gian khi kết thúc và về 00:00 khi **Chơi lại**.
  Giữ khác biệt giữa đồng hồ và kênh báo sự kiện; không đổi đầu ra khác.
- Mỗi nền: 50/62 trước sửa, 62/62 sau sửa. Chạy lại bằng
  `node replay-hud-timer.mjs REPO JSDOM_PACKAGE_JSON` trong gói bàn giao.

Chưa kiểm hành vi trình đọc màn hình thật, giao diện đồ họa, GPU, thiết bị thật
hoặc người chơi. Đây không phải xác nhận hoàn thành cổng.
