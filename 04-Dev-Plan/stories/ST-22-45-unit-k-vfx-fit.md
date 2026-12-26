# ST-22-45 · Kiểm gắn VFX trên rig Unit-K phục hồi

- **Trạng thái:** DONE phần study và kiểm kỹ thuật (03/12/2026).
- **Loại:** asset review, trước G1; không thêm gameplay.
- **Phụ thuộc:** nguồn rig bàn giao và VFX Blender trong canvas ST-21-02c.

## Mục tiêu

Kiểm chớp nòng và vệt lướt với một rig cụ thể trước khi có rig mới từ Tripo. Dùng nguyên bản `rig-v1/Unit-K-Rig.glb` và hai VFX từ `ohmygame-inputs/vfx/`. Bản lắp chỉ là study phục vụ duyệt, có nguồn Blender và mã dựng tái lập.

## Tiêu chí nghiệm thu

- [x] Gắn chớp nòng vào tâm cửa nòng `Muzzle`, đi theo chuyển động socket và hướng theo nòng thực tế.
- [x] Giữ hoạt ảnh scale của VFX, dùng wrapper riêng để đổi trục và tỉ lệ.
- [x] Vệt dash gắn tại chân, kéo ngược hướng tiến; không giả định character có clip Dash mới.
- [x] Có GLB study với `Pose_Check`, `MuzzleBurst`, `DashWake` độc lập và thời lượng đo được.
- [x] Có ảnh toàn thân, cận nòng, hướng dash và đoạn xem chuyển động; mở và kiểm trực tiếp.
- [x] Three.js r170 nạp và lấy mẫu hoạt ảnh thành công; reviewer kiểm độc lập trục/socket và nguồn bất biến.
- [x] Canvas OhMyGame nhận các đầu ra với nhãn review/draft và qua kiểm hợp đồng native/MCP.

## Giới hạn

Tạo hình là rig phục hồi để kiểm cách lắp. Kết quả không xác nhận model mới, rig Tripo, clip Shoot/Dash của nhân vật, VFX trong game, hiệu năng hoặc G1. Giữ các nguồn và asset runtime hiện có.

[Ảnh/video, số đo và lệnh tái lập](../qa/ST-22-45/README.md).
