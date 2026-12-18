# ST-22-51 · Unit-K: Fall in-place mới

**DRAFT / REVIEW ONLY.** [Gói Fall](../../../05-Assets/prototype-3d/review/kai-unit-k/fall-motion-study/README.md) thêm một clip thật vào bản sao variant Shoot. Chín clip cũ, 13 joints/3.626 tam giác, mesh/material/skin/hierarchy, 455 accessor và source binary prefix 460.548 byte giữ nguyên. Không thay Kai runtime hoặc logic trọng lực, không có generation Tripo.

Fall dài 0,8 s, bắt đầu/kết thúc ở **Jump END thực tế 0,23333333432674408 s**. Chu kỳ flex/brace dùng sin² và đạo hàm quaternion tại 17 knots: sáu rotation chân và Arm.L/R thay đổi nhỏ; 39 TRS channel phủ đủ rig. Mọi local translation/scale và rotation Pelvis/Spine/Helmet/Forearm giữ nguyên reference. Đây là loop tại chỗ, không phải đổi tên DashToFall hoặc AirLand.

## Review độc lập

[Reviewer](independent/review.md) đạt **940/940 kiểm kỹ thuật**, gồm raw bytes, actual mixer, sampler/FK/skinning thủ công được hiệu chuẩn độc lập; [báo cáo](independent/review-report.json), [dense CSV](independent/review-report.csv), [loop CSV](independent/review-report-loop.csv), [fade CSV](independent/review-report-fade.csv).

| Phép đo | Kết quả |
| --- | ---: |
| Pose dense 1.920 Hz cộng key/midpoint/event | 1.564 |
| Endpoint skin gap tối đa so Jump END | 0,113425 µm |
| Static local TRS / protected torso world / asset root drift | 0 / 0 / 0 |
| Max segment-length delta | 0,056079 µm |
| Min foot asset Y sau tinh chỉnh số: L / R | +112,635296 mm / +4,042939 mm |
| Chu kỳ Repeat độc lập | 866 mẫu / 2,25 chu kỳ, hai loop event |
| Repeat pose so direct phase | gap 0 |

Tám curve mới có tangent khớp tại key và loop endpoints, projection cubic Bezier chặn norm dương, đạt C1 local. Raw quaternion reference được giữ; Three normalization và copy tại endpoint tạo roundoff đã đo, không gọi rendered pose là byte-exact. Min chân là phép kiểm asset-pose hữu hạn với ngưỡng ≥−0,1 mm, không nghiệm thu tiếp xúc sàn hoặc cực trị liên tục.

Reference không phải Idle0: Pelvis T vẫn [0;0,850000024;0] m như Idle, nhưng torso/helmet orientation và vị trí chân là source Jump END. Reference foot min Y trái khoảng 112,635405 mm, phải 4,042964 mm. Biên độ mới tới 8° ở Shin.R, 6° Shin.L, 2° hai Arm; đỉnh dịch chuyển vertex chân khoảng 23,765 mm. Chân được chuyển động trong tư thế rơi, không khóa chân hoặc kéo dài xương.

Actual mixer kiểm Jump END clamped/paused→Fall trong fade 0,12 s: setup gap 0; protected skin delta khoảng 0,002925 µm; local T/S arithmetic residue dưới 9,8e−15. Phạm vi này chưa xác lập handoff từ mọi thời điểm Jump, contact hoặc chuyển state trong gameplay.

## Preview hai vòng, không phải falling physics

[Video](media/jump-fall-loop-preview.mp4) H.264/960×540/60 fps, **728 frame / 12,133333 s**: góc 3/4 và ngang, mỗi góc 1×/0,5×. Mỗi đoạn chạy source Jump, hai vòng Fall thật bằng LoopRepeat rồi giữ seam thêm 15 frame. Camera/rate reset có nhãn; [report](media/fall-render-report.json) ghi action clipTime, loop count, asset/world foot Y, pelvis/ankle/Muzzle và local root.

Display group đặt cố định **[0; +0,35; 0] m**, ngoài asset root, để xem dáng trên không. Sàn preview ở Y=0. World foot Y bằng asset foot Y cộng offset; root asset không bị dịch trong GLB. Không có gravity, root descent, landing simulation hoặc controller mới.

![Fall tại đỉnh flex, nhìn ngang](media/frames/fall-peak.png)
![Loop seam, nhìn góc 3/4](media/frames/loop-boundary.png)

[Đối chiếu source math](independent/render-math-verification.json) kiểm toàn bộ 728 frame + 10 still với sampler/FK/inverse-bind/skinning độc lập: phase error 0, max vị trí bone khoảng 1,055e−15 m, foot Y khoảng 1,333e−15 m. [Kiểm encoded video](independent/media/media-verification.json) xác nhận frame/time/hold/rate, frame peak/quarter giải mã khớp still cùng pha tốt hơn mẫu khác. Reviewer xem mười still, hai frame peak giải mã, sheet 16 frame và bốn góc Blender; chưa có nghiệm thu người xem liên tục theo thời gian thực.

[Manifest lưu trữ](media/archive-manifest.json) xác nhận compact JSON chỉ đổi whitespace, parsed data giữ nguyên. Biên nhận source math đã chạy lại với đúng SHA report archive. Hình/sample hữu hạn không chứng minh không self-intersection, anatomy, contact, nhịp tự nhiên hoặc gameplay.

## Tái lập và bàn giao

Builder đóng băng dùng Node 24/Three r170, không cần provider/Blender/solver. Orchestrator dựng lại đúng SHA `55e8b3bf6798a00dfc840d069c49125647824fd832dd5cb6ff9e932074ddceb9`, [biên nhận](parent-reproduction.json). Bảy trường hợp build/reject trong package bảo vệ repo/root/nested/directory-symlink/output-file-symlink/changed controls; không ghi đè nguồn. Blender chỉ phục vụ geometry bổ sung.

```sh
node /path/to/fall-motion-study/build-fall.mjs /path/to/repo /path/to/scratch
node independent/review-fall.mjs /path/to/repo /path/to/candidate.glb /path/to/review.json
node render-fall.mjs /path/to/repo /path/to/candidate.glb /path/to/preview-settings.json /path/to/scratch-media
```

Các verifier/calibration có hướng dẫn trong header; chạy lệnh QA từ thư mục này, output ngoài repo. OWR: Worker author/verify; Reviewer kiểm độc lập raw data/loop/fade/FK/media; Orchestrator dựng lại, render, đóng gói, kiểm game/canvas và ghi nhật ký. 890 test/77 file, lint, format, build và docs-check đạt; game/runtime/Shoot source bất biến. Build còn cảnh báo bundle/config-loader Vite đã tồn tại. [Native validator](studio-check.txt) và [public MCP](mcp-check.json) xác nhận project/preview/canvas hợp lệ sau khi thêm bốn media Fall; tổng ba board/41 media.

Variant có 6/7 tên clip bắt buộc; còn đúng **Land**. Các advisory cũ của clip khác được giữ riêng. [Catalog](provider-status.json) vẫn 0 model 3D khả dụng, không generation/balance/mua gói. Tiếp theo author Land từ tư thế Fall và kiểm các entry phase, tiếp tục duyệt mỹ thuật/blend trước runtime/G1.
