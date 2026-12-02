# ST-22-07 · Ghi mốc tải ngay ở khung 3D đầu tiên

## Yêu cầu
- Chỉ chốt mốc một lần, sau khi hàm render 3D đầu tiên trả về, không đợi khung hình menu sau khi người chơi đã bấm Bắt đầu. Chưa render hoặc việc render ném lỗi thì không có số đo.
- Mở Kết quả đo sau khi chơi hoặc tạm dừng trước khung đầu. Mẫu đã lưu và dòng Tải phải cùng giá trị. Tiếp tục và Chơi lại không thay mốc của lần tải trang.
- Không đổi số liệu FPS theo lượt, đồng hồ mô phỏng, báo cáo, cài đặt, dữ liệu hay cổng nghiệm thu.

## Ca kiểm
Kịch bản bàn giao `replay-first-render.mjs` mở HTML thực, nạp Vite và cấu hình đúng phòng, áp nhịp RAF giả lập. Hai phòng kiểm Bắt đầu đúng lúc, Bắt đầu sớm, Tạm dừng trước khung đầu và gọi render thất bại. Đã kiểm qua màn Kết quả đo và JSON lưu cục bộ; không gửi Wi-Fi. Một GPU sink đếm đúng đường gọi và có thể ném lỗi. Số giả lập dùng để xác minh thứ tự, không đại diện thời gian tải thực tế.

Đối chứng ghi trước render phải bị phát hiện khi render ném lỗi. Không đo GPU, độ trễ hiển thị đến màn hình, native, AT hoặc điện thoại; không nâng cổng G1/G2 hoặc xác nhận QA thiết bị. Asset, animation và VFX không đổi.
