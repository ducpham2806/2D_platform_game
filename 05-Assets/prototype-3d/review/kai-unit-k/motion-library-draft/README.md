# Unit-K · thư viện chuyển động phục hồi · NHÁP ĐÃ REVIEW NGUỒN

Gói này đóng dữ liệu animation của năm GLB đã bàn giao vào một bản sao mesh `rig-v1/Unit-K-Rig.glb`. Không tạo chuyển động mới, không retarget sang rig Tripo hoặc rig runtime 11 xương. **Review độc lập xác nhận giữ nguyên nguồn; chất lượng chuyển động và nghiệm thu gameplay còn chờ.**

## Clip giữ nguyên tên nguồn

| Clip | Nguồn | Thời lượng gần đúng |
| --- | --- | ---: |
| Pose_Check | rig-v1 | 1,50 s |
| Run | run-v1 | 0,60 s |
| Jump | jump-v1 | 0,233 s |
| Dash | dash-v1 | 0,20 s |
| DashToIdle | dash-v1 | 0,267 s |
| Idle | dash-v1 | 1,20 s |
| DashToFall | air-v1 | 0,217 s |
| AirLand | air-v1 | 0,30 s |

`DashToFall` và `AirLand` là tên nguồn, chưa được đổi thành `Fall`/`Land`. Thư viện vẫn thiếu đúng ba tên **Fall, Land, Shoot** của loader game. Không thay asset runtime bằng gói này.

## Ghép và kiểm

`assemble-motion.mjs` kiểm cùng 13 named joints, thứ tự skin, hierarchy và inverse-bind giống hệt. TRS mặc định chỉ cho sai khác làm tròn ≤0,000005; các clip phải phủ translation/rotation/scale của đủ 13 joints, không có channel trùng đích. Script sao chép nguyên bufferView/accessor/sampler animation, ánh xạ node bằng tên, giữ mesh/buffer gốc của rig-v1 và từ chối nguồn không tương thích.

`verify-motion.mjs` dùng GLTFLoader Three.js r170: so byte giá trị/timestamp track, kiểu nội suy, ma trận thế giới của xương và Muzzle qua 454 mẫu, gồm keyframe và nhịp 30 Hz. Kết quả ma trận xương trùng nguồn; sai số socket tối đa khoảng 0,000000034 m do làm tròn nguồn. Đây không phải nghiệm thu bước chân, vòng lặp, blend hoặc cảm giác điều khiển.

```sh
node assemble-motion.mjs /path/to/2D_platform_game /path/to/new-output
node verify-motion.mjs /path/to/2D_platform_game /path/to/new-output
```

Các file `assembly-audit.json`, `loader-audit.json` và `rejection-audit.json` ghi provenance, kết quả tự kiểm và ba fixture scratch bị từ chối. Gói GLB 514.152 byte, 3.626 tam giác, 13 joints, không texture. Nguồn rig/clip và asset runtime được giữ nguyên.

[Review độc lập, biểu đồ đế chân và phạm vi](../../../../../04-Dev-Plan/qa/ST-22-46/README.md): 442 mẫu, hơn 3 triệu đỉnh sau skinning khớp nguồn; topology/weights giữ nguyên dù thứ tự vertex khác giữa các export. Guard channel trùng đích được sửa và có regression. GLB giữ nguyên SHA; audit tự kiểm/metadata bên trong file ghi trạng thái tại lúc đóng gói ban đầu, còn biên nhận review mới nằm ở QA. Khi có rig mới phải kiểm lại hợp đồng; gói này chỉ hỗ trợ tiếp tục biên tập/duyệt nguồn đã phục hồi.
