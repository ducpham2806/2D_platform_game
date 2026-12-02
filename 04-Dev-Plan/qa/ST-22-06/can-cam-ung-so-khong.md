# ST-22-06 · Cần cảm ứng khi mất vùng hiển thị

Khi người chơi di ngón đang giữ cần qua lúc vùng hiển thị tạm không có chiều rộng
hoặc chiều cao, cần về giữa và không đưa giá trị không hợp lệ vào mô phỏng.
Hoàn cảnh thử là kích thước điều khiển bằng 0, không phải một xác nhận lỗi
xoay máy trên điện thoại cụ thể. Cùng ngón tiếp tục lái khi có lần di mới
trên vùng hợp lệ; ngón khác không nhận quyền lái, và hủy/ngắt tiếp xúc
trả quyền cho bàn phím. Nhảy vẫn dùng khi cần đang giữa.

- **Phạm vi:** kiểm cả Trạm phản lực và Verdant qua `index.html`/Vite, cảnh Three,
  khóa bước thật và đường đọc DOM/Pointer Events đang dùng. Dùng kích thước
  điều khiển và sự kiện giả lập, đầu xuất GPU thay thế, không đo hình hay thiết bị.
- **Đối chứng:** mã cũ 14/30 mỗi nền, bản vá 30/30 mỗi nền. Kiểm riêng hộp 0×0,
  chiều cao bằng 0 và chiều rộng bằng 0; bản chỉ chặn chiều rộng phải trượt ca
  chiều cao bằng 0.
- **Khôi phục:** giữ ngón, lấy lại bố cục, chỉ nhận lượt di mới của đúng ngón; mất
  quyền giữ thì thao tác từ ngón cũ không được phát lại. Bàn phím và ngón mới
  tiếp tục hoạt động. Không đổi ngưỡng cần, điều khiển khác, camera hay G1.
- **Chạy lại:** dùng `replay-stick-layout.mjs` trong gói bàn giao với thư mục
  mã nguồn của game và đường dẫn `package.json` của JSDOM.

Không xác nhận việc trình duyệt phát chuỗi sự kiện nào khi xoay máy thật. Không
thử capture native, WebGL, phần cứng, AT, tải/FPS, hay nghiệm thu người chơi.
