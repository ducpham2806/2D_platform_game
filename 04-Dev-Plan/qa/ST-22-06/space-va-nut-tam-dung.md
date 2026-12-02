# ST-22-06 và ST-22-08 · Phím Space trên nút Tạm dừng

- **Mục tiêu:** khi nút **Tạm dừng** đang được chọn bằng bàn phím, Space dành cho nút. Space trên phần chơi vẫn cho Kai nhảy.
- **Quan sát trước sửa:** toàn bộ Space trong phiên chơi đều bị chặn hành vi mặc định và đưa vào điều khiển nhân vật, kể cả Space trên nút đang được chọn.
- **Sửa:** giữ hành vi mặc định trên riêng nút **Tạm dừng**, không chuyển Space từ nút đến bộ điều khiển toàn trang. Không đổi Enter, P, Esc, nhấn chuột, cảm ứng hay phần mô phỏng.
- **Kiểm cục bộ:** dùng HTML, entry Vite, bàn phím, bước mô phỏng và cấu hình thật ở hai phòng; bỏ WebGL và dùng chế độ không Web Audio. JSDOM kiểm focus, cờ hủy mặc định, Kai không nhảy khi giữ nút, và handler tạm dừng thực tế. Do JSDOM không phát thao tác bàn phím tin cậy, bước chuyển mặc định thành click được mô phỏng và kiểm riêng.
- **Đối chứng:** bản cũ hủy hành vi nút và làm Kai nhảy. Bản đối chứng chỉ bỏ hủy mặc định vẫn đưa lệnh nhảy vào mô phỏng.
- **Chưa nghiệm thu:** kích hoạt bàn phím thật và trình đọc màn hình trong trình duyệt, thiết bị, trình bày và âm thanh không thuộc lần kiểm này.
