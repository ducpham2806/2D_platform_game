# ST-22-06/08 · Không lặp Enter trên nút đổi pha

Ở bản nối, bấm Enter lúc nút Tạm dừng có focus sẽ mở màn tạm dừng và chuyển focus tới Tiếp tục. Hệ điều hành có thể gửi Enter lặp cho nút vừa nhận focus; không để thao tác đó tự bỏ tạm dừng. Điều tương tự áp dụng với Enter bàn phím số và khi focus ở Bắt đầu/Chơi lại. Trên main sạch chưa có tự chuyển focus giữa các pha, nhưng Enter lặp trên nút có focus vẫn không phải một thao tác mới.

- Chỉ ba nút đổi pha chặn hành vi mặc định của `keydown` lặp có `key=Enter`; không thêm listener toàn cục. Nhả rồi bấm Enter lại, Space, P/Esc, pointer và click không qua pointer giữ cách hoạt động của nền đã chọn. Không đổi focus, nhạc, vật lý, thời lượng hoặc dữ liệu đo.
- Mở Trạm phản lực và Verdant, đưa focus tới Tạm dừng, bấm giữ Enter và đợi: phòng phải đứng yên. Nhả phím rồi Enter trên Tiếp tục: trở lại cùng lượt. Kiểm Chơi lại phải bắt đầu lượt mới chỉ khi bấm mới.
- Kịch bản dùng HTML/Vite, Three, bộ đếm mô phỏng thật, GLB/khối xám và JSDOM. Mô hình mặc định click sau Enter không bị chặn, vì JSDOM không tự phát hành vi này. Chưa xác nhận native, thiết bị, trình đọc màn hình, hiển thị WebGL hoặc nghiệm thu G1.
