# ST-12-07a · Điều khiển âm lượng và tiếp cận

## Kết quả Worker

**PASS 5/5** trên Node 24.22.3, Chromium 156.0.8078.79 hệ thống và Playwright 1.65.2. [Báo cáo](report.json), [stamp và hash nguồn](stamp.txt). Đã xem lại ảnh trên PC và Pixel 7 ngang, gồm đầu/cuối vùng cuộn và cảnh báo lưu lỗi.

| Ca | Viewport CSS | Kết quả |
| --- | --- | --- |
| PC | 960 × 576, DPR 1 | PASS |
| Pixel 7 ngang, vùng nhìn có thanh trình duyệt | 863 × 360, DPR 2,625 | PASS |
| Pixel 7 ngang, viewport toàn màn | 915 × 412, DPR 2,625 | PASS |
| Trình duyệt chặn ghi `cv.audio` (fixture) | 960 × 576 | PASS |
| Cấu hình `sliderSteps=5`, mức 0–5 (fixture) | 960 × 576 | PASS |

Mọi mục tiêu kiểm trong bảng Âm thanh có hit region ít nhất **48 × 48 CSS px**, mọi chữ đo được ít nhất **16 px**. Dialog nằm trong viewport, không tràn ngang; trên Pixel 7 nội dung cuộn bên trong, nút Đóng còn ở vùng nhìn khi cuộn xuống.

## Trước và sau

[Baseline](baseline.json) xác nhận các phần đã hoạt động từ trước, không gọi chúng là lỗi:

- `showModal()` và nút Đóng autofocus hoạt động; Escape giữ trạng thái ready/paused và trả focus về nút mở.
- Range đã có nhãn và giá trị số trong cây accessibility của trình duyệt.
- Nút nhanh có tên tĩnh **Tắt tiếng**, `aria-pressed` phản ánh muted và chữ nhìn thấy **Âm thanh: Bật/Tắt** đồng nhất. Giữ cách này.
- Native dialog không đưa focus tới control của trang phía sau. Chromium có một bước BODY/browser chrome khi Tab qua ranh giới, rồi quay lại dialog; giữ điều hướng native, không thêm focus trap riêng.
- Cảnh báo lưu đã dùng `role=status`; không có thông báo lưu thành công giả.

Phần bổ sung:

- Mỗi thanh có nút −/+ riêng, nhãn theo bus, tăng/giảm một nấc và clamp theo `config.sliderSteps`. Biên dùng `aria-disabled` và no-op, vẫn giữ được focus của người dùng.
- Số hiện dạng `n / số nấc`, `aria-valuetext` có giá trị tương ứng; thao tác nút có phản hồi `role=status` polite. Arrow trái/phải của range và Enter/Space của nút vẫn dùng hành vi trình duyệt.
- Thumb có quy cách 28 px; các nút 48 px, khoảng cách 8 px, chữ tối thiểu 16 px; cột và vùng cuộn điều chỉnh theo viewport.
- Cảnh báo ghi rõ cài đặt không lưu được nhưng vẫn áp dụng trong phiên; `aria-live=polite`, `aria-atomic=true`. Hint Bluetooth/iPhone là hướng dẫn kiểm tra, không khẳng định đã kiểm thiết bị thật.

## Các kiểm đã chạy

- Mười nút theo năm bus thực sự đổi đúng thanh; nấc 0/max không vượt biên; trạng thái và focus của nút biên đúng.
- Thử bằng range keyboard và nút Enter/Space; đọc visible value, authored ARIA và native AX value/min/max sau đổi.
- Tab đi tới đủ control trong dialog, không tới control nền; Escape từ ready/paused không đổi trạng thái game và trả đúng focus.
- Mute checkbox và nút nhanh khớp nhau; không thay tên toggle tĩnh.
- Lưu và tải lại giữ mức đã lưu.
- Khi Storage ném lỗi, cảnh báo status live xuất hiện, không có dữ liệu lưu giả; lệnh gain **Web Audio native** vẫn nhận master 0,81 khi thanh 9/10. Mở lại khả năng ghi rồi đổi mức thực sự lưu thành công và ẩn cảnh báo.
- Fixture `sliderStep=0,2` cùng default hợp lệ chứng minh control dùng các mức 0–5 từ dữ liệu (sáu vị trí), không viết cứng mức tối đa 10.
- Không có lỗi JavaScript, console error hay HTTP lỗi trong năm ca.

[Quan sát AX riêng](ax-observation.json): DOM có `aria-valuetext="9 trên 10"`, nhưng Chromium này trả CDP valuetext dạng số `9`, cùng native value 9/min 0/max 10. Probe kiểm authored text và giá trị số/range riêng, lưu nguyên quan sát; không suy diễn câu đọc của screen reader từ DOM.

## Chạy lại

Sau `npm ci` và `npm run build` trong `game/`:

```sh
CHROMIUM_PATH=/usr/bin/chromium node ../04-Dev-Plan/qa/ST-12-07a/check.mjs
```

Có thể đặt `CHROMIUM_PATH` tới Chromium tương thích trên máy đang kiểm. `--out <thư-mục>` đổi chỗ lưu báo cáo/ảnh; mặc định `game/.prototype3d-playtests/audio-access/` đã được Git bỏ qua. Probe chỉ dùng fake save trong BrowserContext mới; fixture thay response cấu hình cho đúng ca kiểm, không sửa dữ liệu repo. Không cài dependency hoặc mở job CI mới.

## Giới hạn

Đây là hành vi native Chromium và cây AX được quan sát tự động. **Chưa nghiệm thu bằng NVDA/VoiceOver, tay cầm, Safari/iOS hoặc điện thoại thật**; chưa duyệt nghe, cân bằng âm/LUFS, hiệu năng hay G1. Không đổi audio runtime, gameplay, map hoặc model. Reviewer kiểm lại build tích hợp độc lập.

## Review độc lập — PASS

**Reviewed by:** studio_reviewer. [Báo cáo UI](reviewer-ui-report.json), [smoke ngắn 8/8](reviewer-shortsmoke-report.json), [stamp nguồn/build](reviewer-stamp.json), [hash bằng chứng](reviewer-evidence-SHA256SUMS.txt).

Reviewer kiểm lại PC và Pixel 7 ngang bằng input thực/native clock, đủ 17 điều khiển tương tác; trên vùng cuộn cảm ứng trình duyệt còn cho Tab vào chính dialog, không phải control nền. Native AX đọc đúng giá trị số/min/max; authored value text được đối chiếu riêng. Cấu hình20 bước và lỗi ghi localStorage đều đạt. Âm mẫu thực bắt đầu rồi bị source.stop trước lúc kết thúc tự nhiên khi nhấn Esc; ready/paused và focus về nút mở giữ đúng. Source/build không đổi trong lượt kiểm.

Reviewer đã xem [PC](reviewer-pc-audio-top.png), [cảm ứng đầu](reviewer-touch-audio-top.png)/[cuối vùng cuộn](reviewer-touch-audio-bottom.png) và [cảnh báo lưu](reviewer-touch-storage-warning.png). Bộ tái lập độc lập ở `reviewer-ui-review.mjs` cùng `reviewer-audio-ui-probe-init.js`; chạy sau build, mặc định ghi vào thư mục playtest bị Git bỏ qua. Đây vẫn là kiểm trình duyệt/AX; giới hạn ở trên được giữ nguyên.
