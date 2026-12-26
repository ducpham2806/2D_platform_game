# ST-22-149 · Bù thời gian Run trong Jump

**Chưa tích hợp.** Bù cả bước ở khung 2 xử lý hai ca Unit-K nháp từng trượt khi giữ Run, nhưng làm bốn ca Kai vượt ngưỡng dịch chuyển tại khung 2. Giữ nguyên runtime, GLB, hợp đồng asset và G1.

| Thử nghiệm | Tốc độ Run khung 1 / 2 / 3 | Kai trượt / 30 | Unit-K trượt / 30 |
| --- | --- | --- | --- |
| Tuyến tính | 1 / 1 / 1 | 22 | 10 |
| Giữ, không bù | 0 / 1 / 1 | 15 | 13 |
| Bù khung 2 | 0 / 2 / 1 | 19 | 11 |
| Bù khung 3 | 0 / 1 / 2 | 15 | 17 |
| Chia đều | 0 / 1,5 / 1,5 | 17 | 13 |

Với bù khung 2, Unit-K chạy 3 khung rồi đứng 3 khung và chạy 1 khung rồi đứng 4 khung đều đạt. Khi chạy 5 khung rồi đứng 2 khung, đỉnh dịch chuyển đã thấp hơn mốc KaiActor 6,581 mm nhưng biến thiên vận tốc ở khung 2 vượt 1007,467 mm/s. Bù ở khung 3 hoặc chia đều vẫn để cả ba chuỗi trượt.

## Cách kiểm

- Đối chiếu hai hàng đầu với [ST148](../ST-22-148/README.md). So lịch trọng số và đồng hồ Idle, kiểm thời gian Jump cùng thời điểm Run bắt kịp đối chứng tuyến tính. Giữ nguyên thời gian mixer. Gốc cố định, 60 Hz, đo tâm giày phải Kai hoặc điểm FootR bản nháp. Chưa đánh giá cảm giác trong phòng chơi.
- Mỗi chuỗi chạy 1–5 khung, đứng 1–6 khung rồi nhảy 8 khung. So với KaiActor cùng GLB và chuỗi, trượt khi đỉnh dịch chuyển hoặc đỉnh biến thiên vector vận tốc tăng quá 0,001 mm hoặc 0,001 mm/s trong Jump hoặc toàn đoạn từ lúc nhả. Trong [dữ liệu](results.json), added và resolved so với tuyến tính, newVsHold và fixedVsHold so với giữ không bù.
- Worker viết hàm và 5 test. Orchestrator chạy hai lượt. Reviewer độc lập xác nhận 300 kết quả và 120 đối chứng. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead và mã KaiActor. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại tại đây sau khi cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test recover.test.mjs
node run.mjs | cmp - results.json
```

Tiếp theo thử giảm một phần tốc độ Run ngay khung 1 rồi bù phần thiếu ở khung 2. Theo dõi cả hai chỉ số tại chuỗi Unit-K chạy 5 khung, đứng 2 khung và bốn ca Kai trượt thêm.
