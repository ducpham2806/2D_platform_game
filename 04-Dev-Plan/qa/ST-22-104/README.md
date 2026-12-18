# ST-22-104 · Hồi quy 11 clip Unit-K

**Đạt kiểm hồi quy ở các mẫu đã đo.** GLB ST103 vẫn là bản nháp. [Kế hoạch](plan.md) chốt ở 1f98e3d. [Số đo từng clip và điểm nối](results.json) dùng Three r170 trên GLB ST91 và ST103 theo SHA-256.

## Kết quả

- 402 mẫu ở 60 Hz gồm đầu và cuối chính xác. Gốc Muzzle trùng ở mọi mẫu. Hash 6.995 đỉnh khác ST91 tại 3 mẫu Jump, 2 Land và 5 Pose_Check, tất cả trong vùng tiếp tuyến đã sửa. Tám clip còn lại trùng toàn bộ mẫu.
- Phát lại 90 thời điểm Jump ST99, 177 Land ST101 và 250 Pose_Check ST103 trên cùng tệp ST103. Cả 517 hash vị trí đỉnh và tọa độ gốc Muzzle trùng báo cáo đã lưu. Đây là kiểm tái lập, không cộng hai tập thành số thời điểm phân biệt.
- 13 điểm nối gồm 10 chuyển clip và 3 lần chạy lại. Dừng action đã kẹp ở cuối, bật action đích trên cùng rig rồi tiến một bước bằng mixer.update. 26/26 lần đối chiếu với rig mới trùng ở thời điểm 0 và 1/60 giây. Khi cố ý tiến hai bước trong bản kiểm tạm, phép so phát hiện lỗi ngay ở Dash → DashToIdle.

| Điểm nối | Lệch đỉnh lớn nhất (µm) | Lệch gốc Muzzle (µm) |
|---|---:|---:|
| Jump → Fall | 0,0781 | 0,0155 |
| Fall → Land | 0,0835 | 0,0301 |
| Idle → Shoot | 0,0997 | 0,0949 |
| Run → Run | 0,2995 | 0,1995 |
| Fall → Fall | 0,0781 | 0,0155 |
| Tám điểm còn lại | 0 | 0 |

Các khoảng cách cuối → đầu đều bằng ST91. Bảng dùng µm, JSON dùng mm. Phép đo cắt trực tiếp chỉ kiểm vị trí. Chưa kiểm độ liên tục vận tốc, tự lặp LoopRepeat, pha trộn, va chạm, hướng ngắm hay controller trong game.

## Tái lập

Chạy từ gốc repo với Node 24 và các gói trong game. Hai lượt cho báo cáo trùng byte.

```sh
d=04-Dev-Plan/qa/ST-22-104
node "$d/regression.mjs" | cmp - "$d/results.json"
(cd "$d" && sha256sum -c SHA256SUMS)
```

OWR tuần tự theo Game Studio Agent, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md, kiểm mã SkinnedMesh.applyBoneTransform và AnimationMixer.stopAllAction. OhMyGame ae46534 kiểm canvas cục bộ. Catalog cổng 43110 từ chối kết nối, chưa xác minh provider và credit. Không gửi job.

Tiếp theo kiểm LoopRepeat và vận tốc qua biên Idle, Run, Fall trước khi đánh giá blend. Giữ nguyên hợp đồng asset và G1 mở.
