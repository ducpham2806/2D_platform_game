# ST-22-163 · Unit-K nâng súng sau khi đạn đã rời nòng

**Ở cả bảy thời điểm bắn sau Dash, nòng súng chỉ còn lệch dưới 10° sau 5 bước (83,3 ms), khi chớp lửa đã tắt.** Tại bước bắn, góc lệch với vận tốc đạn là 61,72–83,21°. Clip Shoot phát riêng ở cùng thời điểm vẫn lệch 57,07–57,23°. Tư thế trước khi bắn và quá trình hòa trộn làm tăng sai lệch ban đầu. Nên thử đưa tư thế ngắm tới sớm hơn trong bản nháp, sau đó đo lại cả lúc hòa trộn.

![So góc lệch khi bắn ở bước 13 sau Dash](angle.svg)

Mốc 0 là khung đầu sau khi nhận lệnh bắn. Vùng tô màu là thời gian chớp lửa hiện trong mô phỏng. Mốc 10° chỉ dùng để mô tả thời gian nâng súng, chưa phải tiêu chí duyệt asset.

## Cách kiểm

- [84 mẫu](results.json) gồm bảy chuỗi bắn riêng ở bước 13–19 sau Dash. Mỗi chuỗi ghi một bước trước khi bắn và 11 bước Shoot ở 60 Hz. Đạn bay theo hướng +Z. Gán cùng vận tốc phóng cho mẫu trước phát bắn để so góc. So 42 mẫu nòng súng và chớp lửa với [ST161](../ST-22-161/README.md). [Ảnh ST162](../ST-22-162/draft.png) cho thấy súng còn chĩa xuống.
- Theo [nguồn thử VFX](../../../05-Assets/prototype-3d/review/kai-unit-k/vfx-fit-study/build_fit_study.py), trục nòng là +Y cục bộ của Muzzle trong glTF. Kiểm trục sau biến đổi khớp hướng từ ForearmR tới Muzzle trên chính GLB Pose Thigh nháp. angleDeg là góc 3D với vận tốc phóng. pitchDeg là góc nâng có dấu.
- So KaiActor với bản sao chỉ phát Shoot cùng góc quay thân và thời gian clip. Không thử ngắm mục tiêu khác, không thay runtime, GLB, VFX hay G1.
- Worker viết ba kiểm thử. Reviewer độc lập kiểm 84 mẫu và đối chiếu ST161. Graphify xuất sẵn dẫn tới asset-pipeline-lead trong Game Studio Agent. Đã đối chiếu nguồn vai trò, mã kiểm trục VFX, thời điểm phát đạn ở room.ts và cách hòa trộn ở models.ts. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.

Dùng Node 24 và phụ thuộc game đã cài. Từ thư mục này chạy `node run.mjs | cmp - results.json`, `node --test results.test.mjs`, `node chart.mjs` và `sha256sum -c SHA256SUMS`.
