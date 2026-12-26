# ST-22-164 · Thử nâng tay phải Unit-K sớm hơn

**Giữ bản gốc.** Trong 14 lượt thử, nòng súng vào ngưỡng lệch dưới 10° sớm hơn 16,7 ms, vừa kịp khung cuối của chớp lửa. Ngay lúc đạn xuất hiện, sai lệch vẫn trên 56°. Cả 14 lượt đều tăng mức thay đổi vận tốc đầu nòng lớn nhất so với bản gốc cùng thời điểm bắn.

| Mốc thứ hai của tay phải | Lệch lúc bắn | Bước đầu dưới 10° | Dịch chuyển lớn nhất mỗi bước (mm) | Đỉnh Δv (m/s) |
|---|---:|---:|---:|---:|
| Gốc 130 ms | 61,72–83,21° | 5 | 171,91–227,89 | 4,72–7,75 |
| 4 bước (66,7 ms) | 60,42–81,95° | 4 | 176,51–257,51 | 6,52–10,34 |
| 2 bước (33,3 ms) | 56,34–78,01° | 4 | 168,49–218,91 | 6,73–10,34 |

Mỗi khoảng tổng hợp bảy lần bắn ở bước 13–19 sau Dash, 60 Hz. Bước 0 là lúc phát đạn. Đo góc giữa trục +Y của Muzzle và vận tốc đạn. Loại chuyển động và góc quay thân trước khi tính dịch chuyển đầu nòng. Δv là độ lớn hiệu hai vectơ vận tốc liên tiếp. Lấy đỉnh từ bước 0 đến 10, kể cả sau khi chớp tắt. Dùng thêm hai mẫu trước bước 0. Mức dịch chuyển đỉnh có thể tăng hoặc giảm tùy lần bắn.

Chỉ dời mốc xoay thứ hai của ArmR và ForearmR trên bản sao Shoot trong bộ nhớ. Bản gốc khớp 84 mẫu [ST163](../ST-22-163/README.md). Với mốc 2 bước, Shoot phát riêng lệch 29,80–29,97° lúc bắn. Khi hòa trộn 85 ms, tư thế trước Shoot vẫn ảnh hưởng lớn. Tiếp theo thử tư thế tay sẵn sàng ở cuối Dash và kiểm cả trường hợp không bắn.

Đây là phép đo trên GLB nháp, chưa đánh giá cảm giác bằng mắt. Giữ nguyên GLB, runtime, hợp đồng asset và G1. Orchestrator dựng phép đo, Worker viết retime và test, Reviewer độc lập chạy lại và kiểm 14 cặp. Đã đối chiếu đồ thị Graphify xuất sẵn với asset-pipeline-lead.md của Game Studio Agent và kiểm trực tiếp room.ts, models.ts. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối. Không gửi job.

Tái lập từ thư mục này với Node 24 và phụ thuộc game đã cài.

```sh
node run.mjs | cmp - results.json
node --test *.test.mjs
sha256sum -c SHA256SUMS
```
