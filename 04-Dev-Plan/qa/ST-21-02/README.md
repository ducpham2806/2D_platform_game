# ST-21-02 · Smoke 3D bằng Chromium

## Phạm vi

`npm run smoke` kiểm tương tác thật của trình duyệt bằng Playwright trên bản build hiện hành, với bàn phím và Pixel 7 ngang giả lập. Mỗi kiểu đầu vào kiểm Trạm phản lực, Thorna và chế độ khối xám của cả hai phòng. Đây là smoke ngắn; không phải robot hoàn thành chiến dịch, kết quả G1, máy thật hay phép đo FPS.

## Chạy lại

Trong `game/`, với dependency đã cài bằng `npm ci` và Chromium có sẵn:

```sh
npm run build
CHROMIUM_PATH=/usr/bin/chromium npm run smoke
CHROMIUM_PATH=/usr/bin/chromium npm run smoke -- touch --out ../04-Dev-Plan/qa/ST-21-02/touch-run
```

`pc`, `touch`, `all` chọn kiểu đầu vào; mặc định `all`. `--out` đổi nơi lưu ảnh và `report.json`, mặc định thư mục bỏ qua bởi Git `game/.prototype3d-playtests/smoke/`. `--port` chọn cổng preview nếu cần; mặc định lấy cổng trống do hệ điều hành cấp. Nếu máy dùng Chromium đã được Playwright chuẩn bị, có thể bỏ `CHROMIUM_PATH`. Script không cài trình duyệt hoặc sửa dữ liệu game.

Kiểm bắt đầu/chơi lại/tạm dừng, mở bảng âm thanh, camera/phòng/chất lượng, favicon và đường dự phòng khối xám. Ở chế độ model, kiểm chạy rồi nhảy khi vẫn giữ hướng, đáp không rơi, bắn tăng số viên, lướt có dịch chuyển. Lỗi JavaScript, console error, HTTP >= 400, request lỗi hoặc fallback model bất ngờ làm script thất bại. Báo cáo lưu SHA bản build và dấu vân tay hai phòng khi có.

## Rà runner đi tuyến cũ

Các log ngày 02/12 cho thấy runner ST-22-06 rơi ở A/B, nhưng một lượt trace nguyên logic tại phiên này đã vượt A/B. Chưa có bằng chứng khẳng định lỗi vật lý hay lỗi đầu vào sản phẩm.

Hai rủi ro cụ thể trong harness cũ:

1. Mỗi hành động chạm gửi `touchEnd` với danh sách trống, nên nhả cả ngón cần rồi bắt lại. Giao thức CDP yêu cầu payload kết thúc chỉ liệt kê các ngón **còn** chạm; nhả nút phải giữ ngón cần trong danh sách. Trace thấy pointerup/lostpointercapture của cần giữa các bước nhảy.
2. Runner bắt đầu chạy trước khi đọc vị trí nút qua một lệnh layout/CDP khác; các lệnh lấy trạng thái, ảnh và ngủ 50 ms đều diễn ra trong khi nhân vật tiếp tục tiến. Trace quan sát khoảng 100 ms từ bắt đầu cần đến pointerdown Nhảy, và sai số vị trí gần mép lên tới khoảng 0,5 m. Độ trễ này đủ làm điểm cất chân thay đổi giữa các lượt dưới tải vẽ phần mềm. Runner không dừng/đợi ổn định tại điểm chuyển bước.

Smoke mới cache vị trí nút trước khi thao tác và giữ ngón cần sống khi nhả nút hành động. Kiểm bằng trạng thái đã quan sát, trên sàn xuất phát rộng, không chỉnh vật lý hoặc số liệu để vượt test. Việc đi trọn tuyến cảm ứng của runner cũ vẫn là **NOT VERIFIED**; cần xử lý điều khiển tự động theo điểm dừng riêng trước khi dùng lại cho nghiệm thu.

## Kết quả

Worker: **PASS 8/8** trên Chromium hệ thống, Node 24.22.3, Three.js r170. `npm run build`, ESLint và Prettier cho các file thay đổi đạt. [Báo cáo](worker-report.json), [checksum bản build đã chạy](worker-build-SHA256SUMS.txt), [trace chẩn đoán runner cũ](touch-trace.json). Ảnh của lượt Worker trước đã được bỏ khỏi gói bàn giao để tránh nhầm với ảnh Reviewer hiện hành.

Lệnh Worker dùng `PLAYWRIGHT_MODULE_PATH` trỏ tới bản Playwright 1.65.2 đã có ngoài repo; khi `npm ci` theo lock mới, không cần biến này. Báo cáo Worker thuộc một lượt build trước trong lô OWR; kết luận cho bản tích hợp cuối là báo cáo Reviewer bên dưới.

Chưa chạy full-route cảm ứng, thiết bị thật, đánh giá cảm giác người chơi hoặc hiệu năng. Không đánh dấu những phần đó PASS từ smoke ngắn.

## Reviewer · Bản tích hợp sau khi loại Kai sai mẫu

**PASS 8/8** kiểm độc lập bằng dependency khai báo trong game: PC/Pixel 7 ngang × Trạm phản lực/Thorna × model/khối xám. Không lỗi console, JavaScript hoặc tài nguyên thiếu trong lượt bình thường. Favicon trả 200. [Báo cáo](reviewer-report.json), [PC](reviewer-pc-station.png), [cảm ứng](reviewer-touch-thorna.png).

Bản được giữ có Kai prototype cũ SHA-256 `8696927f5364735513196b9fa1acff5de71bc731d720fb47ad895d5db768ec12`; kết quả smoke không phải duyệt tạo hình Kai. Model thân gọn/giáp xanh vẫn đang chờ tìm đúng nguồn. Các file mang tiền tố `worker-` thuộc lượt kiểm trước, giữ làm lịch sử; kết luận hiện hành theo `reviewer-report.json` và `stamp.txt`.

Job CI smoke riêng đã cấu hình và kiểm YAML, không chặn CI chính; trạng thái chạy GitHub thực tế được báo riêng. Full-route cảm ứng và máy thật vẫn **NOT VERIFIED**. Reviewed by: **studio_reviewer**, OWR độc lập.
