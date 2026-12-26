# ST-22-165 · Tư thế cuối Dash của Unit-K

**Giữ Dash gốc.** Cả 21 lần bắn đều mất 5 bước (83,33 ms) để góc lệch xuống dưới 10°, đúng lúc chớp lửa tắt. Nâng tay giúp giảm góc ban đầu ở bước 13–17 nhưng không còn tác dụng ở bước 18–19.

| Mức nâng tay | Góc khi bắn bước 13 | Đỉnh Δv khi bắn bước 14 | Đỉnh Δv không bắn | Tổng đường đi không bắn |
|---|---:|---:|---:|---:|
| Gốc | 83,21° | 6,74 m/s | 4,17 m/s | 409 mm |
| 50% | 60,20° | 8,20 m/s | 4,36 m/s | 715 mm |
| 100% | 37,12° | 12,04 m/s | 7,55 m/s | 1185 mm |

Reviewer độc lập tính lại 24 trường hợp từ mẫu đã lưu. Orchestrator chạy lại GLB khớp từng byte. Chưa đánh giá bằng mắt. Giữ nguyên runtime, GLB, hợp đồng asset và G1. Tiếp theo thử kết hợp mức nâng thấp hơn với nhịp Shoot 4 bước của ST164 và kiểm lại chuyển động khi không bắn.

## Phép thử trên GLB nháp

Ở 60 Hz, chuyển dần ArmR và ForearmR từ tư thế Dash gốc tại từng mốc 7–12 về tư thế Shoot ở 130 ms. Dùng nội suy cầu với trọng số smoothstep, đạt 50% hoặc 100% ở mốc 12. Track Shoot dùng CUBICSPLINE nên phải đọc quaternion giữa hai tiếp tuyến. Không đổi Shoot, tốc độ phát, VFX hay thời gian hòa trộn 85 ms.

Đo góc giữa trục +Y của Muzzle và vận tốc đạn. So vị trí đầu nòng trong hệ tọa độ nhân vật từ bước 7 đến 10 bước sau khi bắn (đến bước 29 nếu không bắn). Δv là độ lớn hiệu hai vectơ vận tốc liên tiếp. Cửa sổ này bao gồm cả lúc chuẩn bị, rộng hơn ST164. Khi không bắn, chỉ đo chuyển động và kiểm tra không có đạn hay chớp lửa.

Orchestrator dựng phép đo trên KaiActor và PrototypeRoom. Worker viết biến thể cùng kiểm thử. Đối chiếu đồ thị Graphify xuất sẵn với asset-pipeline-lead.md của Game Studio Agent, kiểm trực tiếp thứ tự Dash và Shoot ở room.ts cùng cách hòa trộn ở models.ts. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối. Không gửi job.

Tái lập tại đây với Node 24 và phụ thuộc game đã cài.

```sh
node run.mjs | cmp - results.json
node --test *.test.mjs
sha256sum -c SHA256SUMS
```
