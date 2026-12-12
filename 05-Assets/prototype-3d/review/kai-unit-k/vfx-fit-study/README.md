# Unit-K · bản nháp kiểm độ khớp VFX trên rig phục hồi

Đây là nghiên cứu lắp hai VFX Blender lên `rig-v1/Unit-K-Rig.glb` đã phục hồi trong repo. Không có model Tripo mới, không thay runtime và không bổ sung hoạt ảnh bắn/lướt của nhân vật.

## Tệp bàn giao

- `build_fit_study.py`: dựng lại từ ba GLB nguồn, đo miệng pháo và chân, gắn VFX, xuất GLB/.blend, render ba ảnh và 60 frame.
- `Unit-K-VFX-fit-study.glb`: model phục hồi và VFX, giữ ba clip riêng `Pose_Check` 1,50 s; `MuzzleBurst` 0,20 s; `DashWake` 0,30 s. Clip không tạo thành bộ trạng thái gameplay.
- `Unit-K-VFX-fit-study.blend`: cảnh xem có nhãn DRAFT, nguồn clip và hai bản sao VFX `PreviewSchedule_*` dành riêng cho video.
- `draft-fit-fullbody.png`, `draft-fit-muzzle-closeup.png`, `draft-fit-dash-side.png`: ba góc xem, render Workbench 960 × 720.
- `draft-fit-preview.mp4`: 2 giây, 30 fps, 640 × 480, không tiếng. Nhân vật chỉ phát `Pose_Check` gốc; nhịp VFX là lịch xem thử.
- `fit-audit.json`: SHA-256 nguồn/kết quả GLB, tam giác, thời gian clip, kích thước, chuỗi socket, biến đổi và 46 mẫu bám theo pose.

## Cách dựng lại

Yêu cầu Blender 4.3+ và ffmpeg. Chạy trong thư mục làm việc bất kỳ, truyền đường dẫn repo và đích riêng:

```sh
blender --background --python build_fit_study.py -- --repo /path/to/2D_platform_game --out /path/to/fit-study
ffmpeg -y -framerate 30 -i /path/to/fit-study/frames/draft-fit-%03d.png -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart /path/to/fit-study/draft-fit-preview.mp4
```

`--no-frames` chỉ dựng nguồn, GLB, audit và ba ảnh, bỏ chuỗi frame. Script đọc nguồn rồi kiểm lại hash cuối lượt; không ghi vào nguồn GLB.

## Quyết định lắp thử

Trong GLB nguồn, trục nòng pháo là **+Y cục bộ của Muzzle**, khác +Z của VFX. Trong Blender hai trục tương ứng là +Z của socket và −Y của VFX. `Fit_MuzzleMount` xoay −90° quanh X, rồi chỉnh roll từ hai trục chính đo được của vành lỗ nòng. Tỉ lệ đồng đều ≈0,766 được suy ra từ kích thước miệng trong và halo, chừa 5% khoảng lùi vào mép. Gốc hiệu ứng nhô 2 mm khỏi mặt nòng; hình học lúc đỉnh nằm phía trước mặt nòng khoảng 9,7–285,5 mm.

`Fit_DashFeet` nằm ở tâm bề ngang chân tại gốc sâu của rig. Bề ngang hiệu ứng được chỉnh theo chân; hướng trước là GLB +Z và vệt kéo về −Z. Bản thử không tịnh tiến nhân vật nên đây là bằng chứng vị trí/hướng của vệt, không phải cảm giác dash trong game.

GLB chỉ chứa model và hiệu ứng; sàn, nhãn, camera phục vụ xem không được xuất. Các bộ phận nguồn giữ nguyên, chỉ thêm wrapper tĩnh. Ảnh có nòng hướng xuống theo tư thế nguồn, không suy ra rằng đã có pose bắn chuẩn. Cần kiểm riêng trong Three.js và nghiệm thu tạo hình/rig trước bất kỳ thay đổi runtime nào.
