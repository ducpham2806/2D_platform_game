# ST-14-02a · Kiểm xoay dọc QB-93

Reviewer kiểm độc lập bằng Chromium 156 trên bản build ứng viên từ nhánh `codex/g1-feedback-qb93-20261203`. Commit trong [báo cáo](review-report.json) là nền tại thời điểm build ứng viên. Hash nguồn và build ghi chính xác bản được kiểm.

| Ca | Kiểm tra | Bằng chứng |
| --- | --- | --- |
| Trạm phản lực, Pixel 7 giả lập | Mở dọc, chặn bắt đầu. Xoay dọc khi giữ Bắn, đóng băng đồng hồ/vị trí, quay ngang rồi chủ động tiếp tục. | [Mở dọc](station-rotate-portrait-ready.png), [tạm dừng](station-rotate-portrait-pause.png), [quay ngang](station-rotate-landscape-pause.png) |
| Thorna, Pixel 7 giả lập | Luồng xoay tương tự. Kiểm thêm xếp lớp trước bảng Âm thanh và Kết quả đo, trả focus và giữ ghi chú chưa lưu. | [Mở dọc](thorna-rotate-portrait-ready.png), [tạm dừng](thorna-rotate-portrait-pause.png), [quay ngang](thorna-rotate-landscape-pause.png) |
| PC con trỏ chuột, cửa sổ dọc | Vào phòng và chơi bằng bàn phím. | [Kết quả](review-report.json) |

Để kiểm lại, build nhánh này và mở `/?measure=1` hoặc `/?arena=thorna&measure=1` trong Chromium. Dùng giả lập Pixel 7, lần lượt đặt khung nhìn dọc, ngang rồi dọc trong khi đang chơi. Kiểm các nút và Esc/P, sau đó trở lại ngang. Mở Kết quả đo, điền ghi chú, xoay dọc rồi ngang và kiểm ghi chú còn trong form.

Giai đoạn hiện tại kiểm chức năng bằng giả lập. Xoay máy thật và G1 vẫn chờ lượt chơi. Commit QB-93 `68540f8` đã có trên main khi rà nhánh ngày 03/12/2026.

Smoke PC/cảm ứng cho cả hai phòng và chế độ khối xám đạt 8/8 trên cùng bản build. [Báo cáo smoke](smoke-report.json).
