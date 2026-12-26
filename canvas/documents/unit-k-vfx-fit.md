# Unit-K · kiểm socket và vệt lướt trên rig phục hồi

Board này trình bày bản **kiểm lắp VFX nháp** từ rig Unit-K đã bàn giao và hai VFX Blender. Không có tác vụ Tripo mới. Tạo hình, tư thế nguồn và asset đang chạy trong game được giữ nguyên.

## Kết quả đã kiểm

- Chớp nòng bám `Muzzle` qua 46 mẫu của `Pose_Check`. Trục nòng thực tế là **+Y cục bộ của socket trong GLB**, còn hiệu ứng mới dùng +Z. `Fit_MuzzleMount` đổi trục, roll và tỉ lệ theo cửa nòng; giữ khoảng hở 2 mm phía trước mặt nòng, sai số ngang gần 0.
- Vệt lướt gắn qua `Fit_DashFeet` tại chân, kéo về −Z của nhân vật. Hình học lúc đỉnh cao khoảng 0,06–0,38 m; không đi xuống dưới sàn.
- GLB study có 3.898 tam giác, một skin với 13 joints. Ba clip độc lập là `Pose_Check` 1,5 s, `MuzzleBurst` 0,2 s và `DashWake` 0,3 s. Scale VFX khớp nguồn qua 26 mẫu kiểm.
- GLTFLoader của Three.js r170 nạp được file. Sáu mẫu WebGL ở lúc hoạt động/kết thúc ba clip không có lỗi JavaScript hoặc tài nguyên. Đã xem ba ảnh Blender, ảnh WebGL và khung hình giải mã từ MP4.

## Cách xem

Mở model trên board để xoay và chọn từng clip. Các clip độc lập; chọn một clip không tự điều phối bật/tắt hiệu ứng khác. Video 2 giây dùng `Pose_Check` gốc và lịch VFX dành riêng cho cảnh xem. Không có pose Shoot hoặc Dash mới của nhân vật.

Việc đổi trục nói trên chỉ áp dụng cho **rig phục hồi này**. Khi có rig Tripo, phải đo lại socket và quy đổi theo hướng nòng thực tế. Không sao chép cứng phép xoay này sang rig khác.

Nguồn và lệnh dựng lại: [README study](../../05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study/README.md). Bằng chứng và lệnh kiểm: [QA ST-22-45](../../04-Dev-Plan/qa/ST-22-45/README.md). [Hợp đồng sản xuất Kai mới](unit-k-production.md) vẫn yêu cầu đủ bảy clip, socket đúng và kiểm nhập trước khi thay runtime.
