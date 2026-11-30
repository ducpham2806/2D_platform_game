# ST-22-09 · Mở game từ trang gốc

Kiểm ngày 30/11/2026 trên nhánh `codex/asset-thorna-3d`, nền `7c7c3a4`.

| Ca | Kết quả |
| --- | --- |
| Trang gốc bản dev và bản build, Chromium PC 960 × 576, DPR 2 | Mở thẳng Trạm phản lực. Kai và kit trả HTTP 200. Nhấn Enter vào lượt, giữ W để đi. [Ảnh trang gốc](pc-01-trang-goc.png). |
| Bản build trong thư mục con, Chromium với Pixel 7 ngang giả lập | Nạp cảnh, model và cấu hình bằng đường dẫn tương đối. Bắt đầu và chạm Bắn có đạn. Mở lại báo cáo giả lập lưu theo mã phiên. [Ảnh trong lượt](touch-01-trang-goc.png). |
| Mở trực tiếp `dist/index.html` | Hiện hướng dẫn mở Trạm phản lực qua HTTP. |
| Gói phát hành | Một HTML là `dist/index.html`. Dữ liệu chạy chỉ có `data/prototype3d.json`. Có dấu vân tay build. Vite trả 404 cho trang và điểm vào của bản cũ. |
| Máy chủ đo LAN qua loopback | Link đo trước đây chuyển về trang gốc và giữ query. Từ chối mã phiên, origin và dữ liệu sai. Gửi lặp nhận HTTP 201 và ghi đúng một dòng JSONL thử. |

Các ca Chromium có thao tác chơi đều sạch lỗi console và lỗi yêu cầu tài nguyên. Chạy `npm run build`, `npm run preview` và `node scripts/prototype3d-lan.mjs --check` trong `game/`. Mở trang gốc trong Chromium và dùng `?q=low` để thử chất lượng thấp. ST-22-07 vẫn chờ thiết bị thật.
