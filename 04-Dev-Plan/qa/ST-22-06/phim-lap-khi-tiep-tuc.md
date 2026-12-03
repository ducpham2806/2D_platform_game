# ST-22-06/08 · QB-90, sự kiện phím lặp sau khi xóa điều khiển

- OS có thể phát tiếp `keydown` với `repeat=true` cho phím người chơi còn giữ. Tình huống kiểm: giữ hướng và J trên màn Bắt đầu hoặc trước khi Tạm dừng; giữ xuyên qua Tiếp tục hay Chơi lại. Kai không tự di chuyển hoặc bắn. Sự kiện lặp không tạo nhảy hoặc lướt và vẫn bị chặn khỏi hành vi mặc định của trang khi đang chơi.
- Nhả rồi bấm mới hoạt động bình thường. Hướng giữ đã bấm trong lúc chơi tiếp tục tác động, J giữ vẫn bắn theo nhịp của game và nhả J thì hết bắn giữ. Không đổi điều khiển cảm ứng.
- Kịch bản bàn giao dùng HTML và điểm vào Vite thật cho cả Trạm phản lực và Verdant, với JSDOM, đồng hồ mô phỏng và lớp không vẽ thay WebGL; kiểm vị trí, số phát, mức cao/tiếp đất và trạng thái lượt. Bản gốc 16/30; ứng viên 30/30 ở cả hai nền. Đối chứng chỉ chặn KeyJ lặp là 22/30: hướng vẫn bị đánh dấu giữ.
- Phạm vi là sự kiện được trình duyệt đánh dấu lặp; không xác nhận bàn phím hệ điều hành thật, hình ảnh WebGL, âm thanh hoặc nghiệm thu chơi thử.
