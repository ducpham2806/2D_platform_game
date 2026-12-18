# ST-22-48 · Kai / Unit-K: nhịp chuyển động của bản sao IK

**Review hoàn tất có advisory; asset vẫn DRAFT.** Kiểm trước ở ST-22-47 xác nhận hai cặp chân đạt độ cao hữu hạn, nhưng chưa kiểm nhịp chuyển động. Lượt này tạo preview đầy đủ clip và đo vận tốc riêng, không sửa model, keyframe hoặc mã game.

Mở [trang review local](review.html) để chọn góc/đoạn video, xem nguồn bên trái và bản sao IK bên phải. Phục vụ thư mục QA hoặc cả repo qua HTTP local, giữ nguyên cấu trúc thư mục media; browser Cloud chặn điều hướng file://. Các MP4 có caption thời điểm clip và tốc độ đã mã hóa; mặc định phát tệp ở 1×. Đây là công cụ review asset, không phải một route gameplay.

## Phát hiện cần xử lý

[Reviewer độc lập](independent/review.md) dùng quaternion log đã chuẩn hóa, kiểm raw LINEAR/SLERP và phát thực qua Three r170 ở 1.920 Hz. 16 kiểm tra hiệu chuẩn/đối chiếu đều đạt; không có khoảng key dưới 10 µs bị bỏ qua. Khoảng key ngắn nhất của bản sao là 8,333 ms ở Pose_Check và 2,083 ms ở Jump.

| Số đo ống chân | Nguồn | Bản sao IK |
| --- | ---: | ---: |
| Đỉnh toàn clip Pose_Check trái | 68,58°/s | 198,17°/s |
| Đỉnh toàn clip Jump phải | 742,37°/s | 1.950,83°/s |
| Jump: đoạn mở đầu 0–2,083 ms | 157,46°/s | 1.950,83°/s |
| Pose_Check: đoạn cuối 1,491667–1,5 s | 10,79°/s | 189,59°/s |

Tại key Jump khoảng 29,167 ms, thay đổi vector vận tốc góc hai phía của Shin.R đạt khoảng 1.410,79°/s ở bản sao, trong khi nguồn tại cùng thời điểm gần 0. Tại Pose_Check 0,825 s, số đo tương ứng khoảng 194,16°/s. Đây là **góc gãy vận tốc**, không phải bước nhảy tư thế. Tư thế endpoint vẫn trùng nguồn; vận tốc đi tới endpoint đã thay đổi.

![Số đo vận tốc từ CSV độc lập](velocity-diagnostic.png)

Nguồn LINEAR cũng có góc gãy tại key. Vận tốc lớn hơn tự nó không tạo một ngưỡng fail mỹ thuật; reviewer không đặt ngưỡng đó. Các số đo và chuỗi ảnh chỉ ra đoạn cần chỉnh profile/quỹ đạo và duyệt nhịp trước khi nâng trạng thái. Tăng số key hoặc tần số lấy mẫu chưa tự tạo chuyển động mượt. Khi chỉnh phải đo lại cả clearance, endpoint, hướng bàn chân và chiều dài đoạn chân; chưa sửa các clip khác trong lượt này.

## Media và phạm vi đã xem

- Hai video 960×540, H.264, 60 fps: [Pose_Check](media/pose-temporal-comparison.mp4) và [Jump](media/jump-temporal-comparison.mp4).
- Mỗi video có sáu đoạn: góc 3/4, ngang, sau; mỗi góc ở 1× và 0,25×. Giữ endpoint thêm 15 frame, không tự lặp. [Manifest](media/temporal-render-report.json) và hai timeline ghi frame/tốc độ/thời điểm clip.
- Chuỗi ảnh riêng bao phủ Jump takeoff và key 29,167 ms, Pose_Check kích hoạt, nhả contact và endpoint. Reviewer xem các chuỗi ảnh/khung hình giải mã, kiểm số frame, duration và mapping thời gian của MP4 độc lập. Không tuyên bố đã có người xem video liên tục theo thời gian thực.
- Thân trên/silhouette giữ trong các ảnh đã xem; media không xác lập self-intersection liên tục, cảm giác chơi, blend, physics contact hoặc G1. Chỉ lưu ba PNG đơn Jump05/06/07 để tái lập đối chiếu SSIM; các PNG đơn còn lại có trong contact sheet và có thể dựng lại, xem [manifest lưu trữ](media/archive-manifest.json). Root giữ tại gốc, mặt phẳng Y=0; không gọi các dip asset-space là lỗi collision runtime.

## Tái lập

Node 24, Three r170, Vite/Playwright/Chromium và ffmpeg/ffprobe có sẵn được dùng; biểu đồ dùng Matplotlib. Các lệnh dưới chạy từ thư mục QA này; output render/audit ở scratch ngoài repo:

```sh
node render-temporal.mjs /path/to/repo /path/to/scratch-media
node independent/analyze-temporal.mjs /path/to/repo /path/to/source.glb /path/to/candidate.glb /path/to/scratch/temporal-report.json
python3 plot-temporal.py /path/to/scratch/temporal-report.csv /path/to/scratch/velocity-diagnostic.png
python3 build-review.py media/temporal-render-report.json independent/temporal-report.json review.html
```

Lệnh renderer đầy đủ và tùy chọn xem [hướng dẫn media](media/README.md). Nguồn là `motion-library-draft/Unit-K-Motion-Library-draft.glb`, candidate là `clearance-study/Unit-K-Motion-Clearance-draft.glb`; cùng nằm dưới `05-Assets/prototype-3d/review/kai-unit-k/`. [SHA và phạm vi](review-scope.json) nối script/media với hai GLB bất biến.

## Bàn giao OWR và kiểm dự án

Worker dựng media; Reviewer chạy audit số liệu riêng, xác minh media và xem chuỗi ảnh; Orchestrator vẽ biểu đồ, đóng gói trang review, kiểm UI/game/canvas và ghi nhật ký. 890 test/77 file, lint, format, build và docs-check đạt. Build vẫn có cảnh báo bundle/config-loader Vite đã tồn tại. [Native canvas](studio-check.txt), [MCP](mcp-check.json) và [trang review PC/390 px](ui/ui-check.json) được kiểm riêng. 12 nút seek đúng đoạn, video tải/phát được và các link bằng chứng hợp lệ.

[Catalog chỉ đọc](provider-status.json) vẫn không có model 3D khả dụng. Không gửi generation, balance request hoặc mua gói. Chưa có rig Tripo hoặc đúng Fall/Land/Shoot; Kai runtime giữ nguyên, G1 chưa nghiệm thu. Tiếp theo ưu tiên chỉnh profile tiếp xúc/kết thúc của bản sao rồi review lại chuyển động, trước khi mở rộng sang các dip Run/Dash/DashToIdle/AirLand.
