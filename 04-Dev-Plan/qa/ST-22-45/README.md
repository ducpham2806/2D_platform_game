# ST-22-45 · Unit-K VFX fit study

Đây là bản kiểm lắp trên rig Unit-K phục hồi, trước khi có model/rig mới từ Tripo. [Board OhMyGame](../../../canvas/boards/kai-vfx-fit.json) có model, ba ảnh, video và nguồn. [Gói Blender/GLB](../../../05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study/README.md) kèm script portable và checksum.

## Kiểm độc lập

[Reviewer audit](reviewer-audit.json) chạy với GLTFLoader thật của game, Three.js r170. Script [audit-fit.mjs](audit-fit.mjs) kiểm nguồn bất biến so với Git, cấu trúc GLB nhúng, 13 joints, clip và phép lắp qua các mẫu chuyển động:

```sh
node 04-Dev-Plan/qa/ST-22-45/audit-fit.mjs --game /path/to/repo/game --fit /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study --out /path/to/report.json
```

46 mẫu `Pose_Check`: wrapper +Z trùng hướng socket +Y, khoảng hở 2 mm, lệch ngang dưới 0,01 mm. Vị trí socket so với rig nguồn sai khác tối đa khoảng 0,0000003 m. 26 mẫu VFX giữ nguyên scale hoạt ảnh nguồn. Chớp lúc đỉnh nằm khoảng 9,7–285,5 mm trước mặt nòng; vệt dash cao 0,06–0,38 m và kéo về −Z. Đây là số đo của study này, không phải thông số gameplay.

## Nạp và dựng hình WebGL

[Báo cáo sáu mẫu](webgl/report.json) ghi hash GLB, ba clip, thời điểm active/end và số liệu render. [webgl-sample.mjs](webgl-sample.mjs) dùng Vite/Playwright/Chromium và Three.js đã có trong game, phục vụ cảnh kiểm riêng trên loopback rồi đóng lại. Không cài thư viện mới, không điều khiển tài khoản trình duyệt, không gọi dịch vụ tạo asset.

```sh
node 04-Dev-Plan/qa/ST-22-45/webgl-sample.mjs /path/to/repo/game /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study/Unit-K-VFX-fit-study.glb /path/to/output
```

Kết quả: **PASS**, không lỗi JavaScript/tải tài nguyên. Đã xem [chớp lúc hoạt động](webgl/MuzzleBurst-active.png), [vệt lướt kết thúc](webgl/DashWake-end.png), ba ảnh Blender và bốn mốc giải mã từ video. MP4 H.264 có 60 khung, 30 fps, 640×480, dài 2 giây; không tiếng. Blender Workbench và WebGL có ánh sáng khác nhau, không coi ảnh là bằng chứng màu render đồng nhất.

## Phạm vi và kết quả chung

- 890 test/77 file, lint, format, build, docs-check đạt. Năm model runtime qua asset gate; nguồn rig, Blender, hai VFX và Kai runtime giữ nguyên checksum.
- Hai board và đường dẫn media được kiểm bằng native validator/MCP OhMyGame sau khi nhập.
- Chưa có mesh/rig/animation Tripo, pose Shoot/Dash mới, kiểm VFX trong gameplay, số đo hiệu năng hoặc nghiệm thu G1.

Scope của ba clip là riêng lẻ; cảnh video dùng các bản sao `PreviewSchedule_*`. GLB không có state machine hay logic tự tắt các hiệu ứng khác khi chọn clip. Khi tích hợp game phải điều khiển chúng từ sự kiện gameplay và kiểm pause/retry riêng.
