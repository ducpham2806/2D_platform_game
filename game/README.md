# Cyber Vanguard · Phát triển game 3D

Dự án dùng Three.js, TypeScript và Vite. [Kiến trúc](CONTEXT.md) và [điểm bắt đầu dự án](../04-Dev-Plan/00-Bat-dau.md) liên kết tới thiết kế, asset và kế hoạch.

## Trạm phản lực

Cần Node.js 22.12 trở lên. Từ gốc repo:

```sh
cd game
npm ci
npm run dev
```

Mở [Trạm phản lực](http://localhost:5173/) qua HTTP. Dùng WASD hoặc phím mũi tên để chạy theo góc camera, Space để nhảy, Shift để lướt, J để bắn và P hoặc Esc để tạm dừng. Trên điện thoại xoay ngang và dùng cần ảo cùng các nút trên màn hình.

- Thêm `?gray=1` để xem mặt đáp và thể tích va chạm bằng hình khối, hoặc `?q=low` để giảm chất lượng vẽ.
- Để thử bản build trên Mac, chạy `npm run build` rồi `npm run preview -- --host 127.0.0.1 --port 4188 --strictPort`. Mở [Trạm phản lực trên bản build](http://127.0.0.1:4188/).
- Để đo tải, FPS và khả năng đọc điểm đáp trên điện thoại cùng Wi-Fi, chạy `npm run build` rồi `node scripts/prototype3d-lan.mjs <IPv4-cua-may> 4187`. Mở link in ra và bấm **Kết quả đo** cuối lượt. [Quy trình ST-22-07](../04-Dev-Plan/qa/ST-22-07/README.md).
- [Bản tập Verdant 3D](../qa/cyber-verdant-3d-rehearsal/README.md) có cách build và chạy riêng.

## Đấu trường Verdant

Chọn **Đấu với Thorna** ở màn đầu hoặc mở [Đấu trường Verdant](http://localhost:5173/?arena=thorna). Dùng cùng phím và nút chạm của Trạm phản lực. Hướng Kai về boss rồi giữ nút bắn. Nhìn vạch và vòng trên sàn để né Gai Quạt, Dây Quất, Rễ Trồi và Hoa Nở. Nhấn P hoặc Esc để tạm dừng và chọn **Chơi lại** để đặt lại trận.

Thông số của trận tập nằm trong [thorna-arena.json](../03-Data/thorna-arena.json).

Chọn **Âm thanh** ở màn đầu hoặc khi tạm dừng để chỉnh âm lượng. Nút **Âm thanh: Bật/Tắt** trong màn tạm dừng đổi nhanh trạng thái tắt tiếng và giữ các mức đã đặt. Hai phòng dùng cùng cài đặt trên trình duyệt. Mỗi thanh có nút **−/+** hoặc dùng phím **←/→** khi được chọn; **Esc/Đóng** quay lại màn trước. Bảng tự cuộn trên màn ngang thấp, giữ nút Đóng trong tầm nhìn. [Kiểm truy cập ST-12-07a](../04-Dev-Plan/qa/ST-12-07a/README.md).

Trạm phản lực có âm tạm cho nhảy, đáp đủ mạnh, lướt, bắn, rơi/hồi sinh, mở relay, checkpoint và về đích. Thanh Hiệu ứng điều khiển âm hành động; Giao diện điều khiển relay/checkpoint/kết quả. Tạm dừng, thử lại và tắt tiếng dừng đúng các âm đang phát; âm về đích có thể kết thúc tự nhiên trên màn kết quả.

Nhạc bắt đầu khi vào chơi. Trận Verdant thêm lớp nhạc khi Thorna đổi pha. Thanh **Nhạc** chỉnh riêng phần nhạc nền và áp dụng ngay trong lúc tạm dừng.

Để đo trận trên điện thoại cùng Wi-Fi, chạy `npm run build` rồi `node scripts/prototype3d-lan.mjs <IPv4-cua-may> 4190 --arena`. Mở link in ra, chơi qua vài đòn và chọn **Tạm dừng → Kết quả đo → Lưu kết quả**. [Cách đọc báo cáo Thorna](../04-Dev-Plan/qa/ST-22-08/do-lan.md).

## Kiểm tra

Repo đã có cấu hình [OhMyGame Studio](../04-Dev-Plan/qa/ST-21-02c/README.md) và canvas Kai. Mở folder repo trong app để dùng cùng bản game. `npm run studio:check -- /path/to/ohmygame` kiểm hợp đồng với upstream đã ghim; `?ohmygamePlaytest=1` mở snapshot chỉ đọc cho công cụ chơi thử.

```sh
npm test
npm run lint
npm run format:check
npm run build
npm run docs-check
```

Sau khi build, chạy `npm run smoke` để kiểm nhanh cả hai phòng với bàn phím và Pixel 7 ngang giả lập. Cần Chromium có sẵn (`CHROMIUM_PATH=/usr/bin/chromium npm run smoke`) hoặc trình duyệt được Playwright chuẩn bị riêng. Script không tự cài trình duyệt. Chọn `pc`, `touch` hoặc `all`, ví dụ `npm run smoke -- touch --out .prototype3d-playtests/touch`. [Phạm vi, cách chạy và giới hạn](../04-Dev-Plan/qa/ST-21-02/README.md). Job smoke trong CI chạy riêng, không chặn job kiểm chính, và giữ ảnh/báo cáo làm artifact.

Kiểm trọn tuyến bằng lệnh riêng `npm run route -- all`: bàn phím và cảm ứng đi qua bục, relay, checkpoint, lướt, một lượt rơi/hồi sinh, về đích và thử lại. Có thể chọn `pc` hoặc `touch`, dùng `--out` đổi nơi lưu báo cáo/ảnh. Runner dùng chất lượng thấp có sẵn; PC dùng RAF tự nhiên, cảm ứng dùng đồng hồ ảo điều khiển RAF, giữ nguyên mô phỏng/input; kết quả là hồi quy chức năng, không phải FPS/độ trễ hoặc G1. [Chi tiết ST-21-02b](../04-Dev-Plan/qa/ST-21-02b/README.md). Kịch bản ST-22-06 cũ giữ làm bằng chứng lịch sử.

Kiểm hợp đồng năm model prototype bằng `npm run assets-check` (thêm `-- --out <report.json>` để lưu JSON); `npm run assets-test` kiểm các fixture lỗi. Cổng đọc manifest/GLB trực tiếp, không cần build hoặc Blender; CI chạy trước build. Đây là kiểm kỹ thuật theo hợp đồng nội bộ, không duyệt tạo hình, topology hay thay glTF Validator. [ST-22-33](../04-Dev-Plan/stories/ST-22-33-asset-contract.md).

Preflight hoạt ảnh chỉ đọc bằng `npm run assets:animation-check -- FILE.glb` (thêm `--require-kai-clips` để kiểm các tên clip Kai trong manifest). `npm run assets:animation-test` kiểm ca lỗi và hồi quy ST88/ST89. Công cụ báo CUBICSPLINE rotation adjacent dot âm để review, không tự sửa asset; PASS không nghiệm thu pose/rig/art hoặc full runtime contract. [Quy tắc, exit code và phạm vi](../05-Assets/prototype-3d/review/kai-unit-k/export-animation-policy/README.md).

`dist/index.html` là trang chơi duy nhất. GitHub Pages và các site đặt dưới thư mục con mở trực tiếp từ gốc site.

## Dữ liệu và asset

Sửa cấu hình phòng tại [prototype3d.json](../03-Data/prototype3d.json). `npm run dev` và `npm run build` đồng bộ dữ liệu sang `public/data/`. Nguồn Blender và thông số GLB có trong [gói asset 3D](../05-Assets/prototype-3d/README.md).
