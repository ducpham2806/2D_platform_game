# ST-21-02b · Hồi quy trọn tuyến Trạm phản lực

## Cách chạy

Trong `game/`, với dependency đã có từ `npm ci` và Chromium hệ thống:

```sh
npm run build
CHROMIUM_PATH=/usr/bin/chromium npm run route
CHROMIUM_PATH=/usr/bin/chromium npm run route -- touch --out ../04-Dev-Plan/qa/ST-21-02b/kiem-lai
```

Chọn `pc`, `touch`, hoặc `all` (mặc định). Mỗi kiểu đầu vào có context riêng và báo cáo/ảnh riêng; chế độ `all` tổng hợp hai báo cáo thành `report.json`. Đầu ra mặc định nằm trong thư mục Git bỏ qua `game/.prototype3d-playtests/route/`. Không tự cài dependency hay trình duyệt. Script kiểm file build cần thiết trước khi mở Chromium, dùng cổng localhost trống do hệ điều hành cấp, giới hạn mỗi waypoint và tổng thời gian; lỗi trả mã thoát khác 0.

## Phạm vi kiểm

- Đi tuyến bằng phím thật hoặc CDP multi-touch qua listener hiện hành của game; chỉ đọc `window.cv3d()`, không ghi vị trí/trạng thái.
- Nhảy A/B, bắn relay mở cổng, checkpoint đầu; tạm dừng không tăng thời gian rồi tiếp tục.
- Chủ động rơi một lần từ sàn relay; hồi sinh tại checkpoint và giữ relay đã mở.
- Qua khúc cua, nhảy C/D và lên sàn trên, checkpoint thứ hai, lướt dọc cầu.
- Đi hết đường về vòng thoát, thấy trạng thái kết thúc; thử lại và kiểm vị trí, relay, checkpoint, số viên bắn và số lần rơi về trạng thái đầu.
- Không lỗi JavaScript, console error, HTTP lỗi, request lỗi hoặc fallback asset bất ngờ. Ghi SHA-256 toàn bộ file trong build đã phục vụ và các nguồn liên quan; build đổi trong lúc chạy thì thất bại và yêu cầu chạy lại.

## Đồng hồ và giới hạn bằng chứng

**PC dùng RAF tự nhiên từ lúc mở trang**, không cài clock hook. Các hành động ngắn như Nhảy/Lướt/Bắn có observer RAF chỉ đọc `cv3d()` trước khi gửi keydown thật, giới hạn hai giây; vì vậy không bỏ lỡ clip Dash đã hết trước một lệnh đọc state muộn. Vẫn kiểm chuyển động/counter và hậu điều kiện thật, không sửa game. Ảnh PC lấy bằng screenshot thường của trình duyệt.

**Cảm ứng giữ đồng hồ ảo đã kiểm:** Playwright cài clock trước khi nạp trang, dừng thời gian giữa các lệnh. Mỗi `fastForward` tối đa 80 ms chạy một RAF; game vẫn xử lý các bước vật lý 60 Hz. Lát ngắn 50 ms gần bục; khi còn xa điểm đến có thể gộp 150 ms thành các lát tối đa 80 ms. Nhả nút hành động vẫn giữ ngón cần. Kai dừng và chạy thêm thời gian hãm ở mỗi waypoint.

Cả hai dùng lựa chọn có sẵn `q=low`. Ảnh cảm ứng trong tuyến dùng CDP và một bước RAF ngắn; màn kết quả có capture/clock guard riêng và kiểm thời gian/vị trí không đổi trước khi kiểm thử lại. Không điều chỉnh CSS, FOV, vật lý, bản đồ hoặc model để làm kiểm đạt.

Thời lượng trong báo cáo là **đồng hồ của game**; ở cảm ứng đó là thời gian mô phỏng. Không dùng các con số này làm FPS, tải, độ trễ, hiệu năng máy thật, cảm giác người chơi hoặc quyết định G1. Smoke ngắn tám ca vẫn là lệnh riêng `npm run smoke`, giữ nguyên hành vi.

## Kết quả Reviewer — PASS

[Review OWR tổng hợp](reviewer-report.json), [hash bằng chứng](reviewer-stamp.txt). Cả hai tuyến kiểm đủ một lần rơi chủ động, relay/checkpoint được giữ khi hồi sinh, về đích, ảnh kết quả và thử lại reset; không lỗi trình duyệt, hash build ổn định.

- **PC cuối:** chạy độc lập source `cad6f227`, RAF tự nhiên, 70,92 giây game. [Báo cáo](reviewer-pc-report.json), [kết quả](reviewer-pc-finished.png), [thử lại](reviewer-pc-retry.png).
- **Cảm ứng:** lượt độc lập source `2279199b`, RAF ảo, 66,97 giây mô phỏng trên cùng bundle/audio tích hợp. [Báo cáo](reviewer-touch-report.json), [kết quả](reviewer-touch-finished.png), [thử lại](reviewer-touch-retry.png). Reviewer đối chiếu source cuối: đường clock/gesture/giữ ngón/ảnh kết quả Touch giữ nguyên; assertion mới chỉ đọc trạng thái nhảy. Đây là provenance qua review source, không phải tuyên bố đã chạy lại Touch trên hash cuối.
- Reviewer đã xem bốn ảnh kết quả/thử lại được giữ. Báo cáo raw còn liệt kê tên ảnh waypoint trong lần chạy, không đóng gói toàn bộ ảnh trung gian ở đây. Kai đúng, G1, thiết bị thật và nghiệm thu âm MVP vẫn ngoài phạm vi hoàn tất này.

## Kết quả Worker

Cảm ứng Worker: **PASS**, hoàn thành tuyến trong 66,97 giây mô phỏng với đúng một lần rơi chủ động; relay/checkpoint được giữ khi hồi sinh, màn kết quả và thử lại đạt. [Báo cáo](worker-touch-report.json), [ảnh kết quả](worker-touch-finished.png). Lượt này dùng capture CDP; code cuối có thêm nhánh capture native RAF chỉ khi `finished` để tránh compositor chờ ở viewport desktop.

Native PC Worker: **PASS**, đi trọn tuyến trong 70,82 giây của game, đủ relay/checkpoint/rơi chủ động/lướt, ảnh kết quả và thử lại reset đạt; không lỗi trình duyệt. [Báo cáo](worker-native-pc-report.json), [ảnh kết quả](worker-native-pc-finished.png). Đây là proof của scratch native-PC để hình thành code cuối; Reviewer kiểm lại source cuối độc lập.

**Lịch sử chẩn đoán:** PC clock ảo đã tới `finished` ở 70,52 giây nhưng timeout capture, nên lượt đó giữ nhãn **NEEDS WORK**, không đổi thành PASS. [Báo cáo chẩn đoán](worker-pc-diagnostic-report.json). [Ảnh desktop](worker-pc-finished-diagnostic.png) lấy từ lần capture dự phòng thành công của lượt chẩn đoán trước; đây là bằng chứng UI hiển thị, không được coi là một lượt runner PASS.

[Chín chiến lược capture ở cùng trạng thái PC clock ảo](virtual-pc-capture-diagnostics.json) gồm resize và DPR2 đều không chữa được stall; các bounds, thời gian và vị trí vẫn đúng. Vì vậy code cuối dùng native RAF cho PC từ đầu, giữ control path cảm ứng đã đạt. Không coi lỗi công cụ capture cũ là lỗi vật lý sản phẩm, cũng không bỏ qua việc thiếu ảnh. Báo cáo Worker cảm ứng ban đầu dùng build trước phần âm thanh mới; proof native PC sau dùng build âm thanh đã tích hợp. Checksum build nằm trong từng báo cáo; Reviewer đã kiểm bản cuối theo phạm vi và hash ghi ở trên. Không thay đổi short smoke, physics, map hoặc mã đầu vào sản phẩm.
