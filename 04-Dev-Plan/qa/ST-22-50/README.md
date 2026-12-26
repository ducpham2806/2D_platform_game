# ST-22-50 · Unit-K: Shoot mới và preview MuzzleBurst

**DRAFT / REVIEW ONLY.** [Gói authoring](../../../05-Assets/prototype-3d/review/kai-unit-k/shoot-motion-study/README.md) thêm một clip Shoot thật, giữ nguyên tám clip của bản smooth ST-22-49. Không đổi mesh, rig, skin, vật liệu, source hoặc Kai runtime. Đây là authoring local, không phải kết quả Tripo mới.

Shoot nâng tay phải từ Idle0, nhắm pháo về asset +Z, giật nhẹ rồi hạ về Idle0. Chỉ Arm.R/Forearm.R rotation chuyển động; 39 TRS channel phủ đủ 13 joints, các translation/scale và 11 rotation khác cố định theo Idle0. Tổng vẫn 3.626 tam giác. Model không chứa VFX geometry; cảnh preview gắn hiệu ứng riêng.

## Review asset và chuyển clip

[Reviewer độc lập](independent/review.md) đạt **625 kiểm asset**, dùng raw GLB và Three r170; [báo cáo](independent/review-report.json), [tóm tắt](independent/review-summary.json), [CSV pose](independent/review-report.csv) và [CSV blend](independent/review-report-blend.csv).

| Số đo | Kết quả |
| --- | ---: |
| Pose lấy mẫu 1.920 Hz cộng key/midpoint/event | 1.171 |
| Min aim dot +Z suốt [0,13; 0,38] và flash | 0,997564 |
| Aim dot +Z tại fire 0,18 s | ≈1 |
| Max local rotation so Idle0: Arm.R / Forearm.R | 40,106° / 24,860° |
| Recoil world của pháo / độ nâng Muzzle | 4° / 33,812 mm |
| Max protected body/foot displacement trong Shoot | 0 |
| Max endpoint skin gap / segment-length gap | 0,0856 µm / 0,0614 µm |

Hai rotation CUBICSPLINE có tangent chung tại key và norm nội suy chặn dương, đạt C1 local. Channel cố định dùng STEP cùng giá trị ở hai đầu. Endpoint giữ raw giá trị Idle0; normalization tạo roundoff nhỏ đã đo. Không suy ra toàn animation hoặc nhịp bắn được duyệt từ các chỉ số đó.

Chẩn đoán mixer thực kiểm Idle0→Shoot và Shoot tại 0,38 s→Idle trong fade 0,12 s: không có bước nhảy setup, max protected gap khoảng 0,122 µm, bước foot khoảng 0,117 µm, end gap 0. Đây là hai cấu hình asset-space cụ thể, không thay cho state machine, pause/retry hoặc chuyển clip trong game.

## VFX và media

[Video preview](media/shoot-vfx-preview.mp4) H.264/960×540/60 fps, **428 frame / 7,133333 s**: góc 3/4 và ngang, mỗi góc 1×/0,25×, giữ endpoint thêm 15 frame trước khi đổi cảnh có nhãn. Không tiếng, không lặp ngầm. [Báo cáo render](media/shoot-render-report.json) lưu event/pose/axes/scale theo frame; [manifest lưu trữ](media/archive-manifest.json) xác nhận repack JSON giữ nguyên parsed data.

Preview clone Fit_MuzzleMount từ study ST-22-45, giữ roll và ba thành phần scale gần đồng đều của nguồn, đặt local position chính xác (0; 0,002; 0). Wrapper +Z khớp Muzzle +Y. Hiệu ứng MuzzleBurst giữ dữ liệu animation nguồn, seek theo thời gian `t−0,18` và chỉ hiện trong **[0,18; 0,38)**. Timing là lựa chọn review, chưa là nhịp gameplay.

[Chín kiểm socket](independent/socket-verification.json) và [đối chiếu toàn frame/still](independent/render-math-verification.json) đạt: mọi pose Muzzle, anchor, axes, scale, thời điểm effect trong 428 frame + 8 still khớp phép tính độc lập; sai số lớn nhất 0. Min axis dot khoảng 1, đỉnh hình học hiệu ứng gần nhất cách socket khoảng 2,0000004 mm. Không nhận các số đo này là chứng minh collision liên tục.

[Kiểm video độc lập](independent/media/media-verification.json) xác nhận frame/time/rate, 120 frame có flash và các mốc tắt/bật. Frame flash đầu của video là 0,183333 s do lưới 60 fps; still 0,18/0,38 s kiểm event chính xác. Hai frame recoil giải mã khớp still cùng thời điểm tốt hơn mẫu lân cận. Reviewer đã xem tám still, hai frame giải mã, sheet 12 frame và bốn góc Blender; chưa có nghiệm thu xem liên tục theo thời gian thực.

![Shoot và chớp nòng lúc gần đỉnh](media/frames/burst-peak.png)
![Nhìn ngang lúc giật pháo](media/frames/recoil.png)

## Hình học và tái lập

Worker kiểm 75 pose ở 120 Hz cộng event: không có giao mặt giữa 102 tam giác cannon và Spine/Helmet/Pelvis. Đây là kiểm surface hữu hạn, không chứng minh không containment hoặc giao nhau giữa các mẫu; seam khớp vai nằm ngoài phạm vi. [Nhận xét geometry/visual độc lập](independent/geometry-visual-review.json) và [bốn góc Blender](geometry-views/aim-threequarter.png) được lưu riêng, không nhận lighting Workbench và Three đồng nhất.

Builder/controls đóng băng tái tạo GLB byte-exact SHA `ae8a355fd9495bb5b42390d626c393159f35e2d49d04d4f27d9ad993dff2933a`; Orchestrator đã dựng lại từ package cuối, xem [biên nhận](parent-reproduction.json). Guard từ chối repo-root/nested/symlink/tampered controls trước output. Chạy các lệnh QA từ thư mục này với Node 24 và Three r170 đã cài trong game; output ở scratch ngoài repo:

```sh
node /path/to/shoot-motion-study/build-shoot.mjs /path/to/repo /path/to/scratch
node independent/review-shoot.mjs /path/to/repo /path/to/candidate.glb /path/to/review.json 0.18 0.13 0.38
node render-shoot.mjs /path/to/repo /path/to/candidate.glb /path/to/preview-events.json /path/to/scratch-media
blender --background --threads 2 --python geometry-views/render-check.py -- /path/to/repo /path/to/candidate.glb /path/to/scratch-views
```

Các verifier socket/render/media có hướng dẫn trong header và review.md. Không cần provider, Blender hoặc network để dựng lại model mặc định. Blender chỉ dùng cho bốn góc geometry bổ sung. Renderer dùng một instance Three để tránh lệch class/binding; cảnh preview chạy headless ở loopback, không mở browser tài khoản hoặc preview cho người dùng.

## Bàn giao OWR

Worker author/verify; Reviewer kiểm độc lập asset, mixer, socket, render math và media; Orchestrator dựng lại, ghép preview, kiểm game/canvas và ghi nhật ký. 890 test/77 file, lint, format, build và docs-check đạt; mã game và runtime GLB bất biến. [Native canvas](studio-check.txt) và [MCP](mcp-check.json) hợp lệ. Build còn cảnh báo bundle/config-loader Vite đã tồn tại.

Bản nháp mới có 5/7 tên clip bắt buộc: Idle/Run/Jump/Dash/Shoot; còn thiếu đúng Fall/Land. Các clip khác giữ nguyên advisory trước đó. [Catalog](provider-status.json) vẫn chưa có model 3D khả dụng; không generation/balance/mua gói. Tiếp theo chuẩn bị Fall/Land và duyệt nhịp/blend/mỹ thuật trong bối cảnh dùng, giữ G1 và việc thay Kai runtime riêng.
