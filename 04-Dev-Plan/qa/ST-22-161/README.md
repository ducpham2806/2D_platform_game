# ST-22-161 · Chớp lửa khi bắn ngay sau Dash

**Chớp lửa bám đúng Muzzle ở cả 14 ca.** Mỗi phát hiện trong 5 bước rồi tắt ở bước thứ 6. Tâm đạn hiển thị trùng vị trí đạn logic từ bước thứ 5 tính cả bước bắn. Khi nòng súng tiếp tục di chuyển, điểm xuất phát đã lưu của viên đạn không đổi.

| Model | Nòng súng tới gốc đạn logic (mm) | Nòng súng tới tâm đạn hiển thị (mm) | Tâm đạn hiển thị tới đạn logic (mm) |
| --- | ---: | ---: | ---: |
| Kai | 690,4–761,9 | 95,8–123,8 | 314,8–406,8 |
| Unit-K nháp | 649,6–674,6 | 160,6–170,8 | 527,7–561,3 |

Bảng lấy khoảng nhỏ nhất đến lớn nhất ngay tại bước bắn. PrototypeRoom tạo đạn ở độ cao cấu hình rồi dịch đạn một bước trước khi PrototypeView lấy mẫu. Gốc logic được tính ngược từ vận tốc và kiểm lại với room.muzzle. View nội suy từ vị trí Muzzle lúc bắn về vị trí đạn logic. Các khoảng cách trên đo tới tâm, chưa cho biết có khe hở giữa các bề mặt khi nhìn trên màn hình.

## Điểm cần xem tiếp

Bắn ở bước 13 chuyển thẳng từ Dash sang Shoot. Bắn ở bước 14–17 ngắt Jump khi Dash vẫn đang giảm trọng số. Tại bước 14, tổng trọng số thô của ba clip xấp xỉ 1,608 trên cả hai rig. Tổng này chưa đủ để kết luận sai tư thế. Nên dựng hình các bước 13, 14 và 19, theo dõi nòng súng và đường đạn khi đổi tư thế.

## Phạm vi và tái hiện

- [84 mẫu](results.json) từ 2 GLB × 7 thời điểm bắn × 6 bước. Từng ca đứng 30 bước, chạy 1, đứng 1, nhảy 5, lướt ở bước 1 và bắn một lần ở bước 13–19. Trước khi bắn, đối chiếu Muzzle của Unit-K với nhánh tuyến tính [ST160](../ST-22-160/README.md) từ bước 12. Mỗi bước 1/60 giây.
- Dùng KaiActor, PrototypeRoom và phương thức updateBolts của PrototypeView trên cảnh Three.js tối giản. Kiểm tọa độ và độ mờ, chưa render WebGL, chưa thử smoothstep, chưa nghiệm thu mỹ thuật hoặc G1. Không đổi runtime hay asset.
- Từ thư mục này, dùng Node 24 và phụ thuộc game đã cài. Chạy `node run.mjs | cmp - results.json`, `node --test results.test.mjs` và `sha256sum -c SHA256SUMS`.
- Worker viết ba test đầu. Reviewer độc lập kiểm 14 ca và công thức nội suy. Orchestrator bổ sung test so tọa độ tâm ở cả 84 mẫu. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead trong Game Studio Agent, kiểm thứ tự cập nhật ở room.ts, models.ts và view.ts. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.
