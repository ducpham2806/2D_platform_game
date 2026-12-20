# ST-22-150 · Giảm tốc Run một phần rồi bù ở khung Jump 2

**Chưa tích hợp.** Trong chín mức thử, giảm 25–62,5% giúp hai chuỗi Kai về trong ngưỡng mà không làm Unit-K nháp trượt thêm so với lịch tuyến tính. Các mức có cùng tổng số ca trượt có thể xử lý các chuỗi khác nhau.

| Giảm tốc Run khung 1 | Kai trượt / 30 | Unit-K trượt / 30 | Trượt trong 4 ca Kai theo dõi |
| --- | --- | --- | --- |
| 0% | 22 | 10 | 4 |
| 12,5% | 21 | 10 | 3 |
| 25%, 37,5%, 50% | 20 | 10 | 2 |
| 62,5% | 20 | 10 | 3 |
| 75%, 87,5% | 20 | 11 | 3 |
| 100% | 19 | 11 | 4 |

Bốn ca Kai là những chuỗi trượt thêm ở mức 100% so với giữ Run không bù trong [ST149](../ST-22-149/README.md). Unit-K chạy 5 khung rồi đứng 2 khung chỉ trượt ở ba mức cao nhất. Trong [dữ liệu](results.json), added và resolved so với mức 0%, newVsHold và fixedVsHold so với giữ không bù.

## Giới hạn của việc chỉnh tốc độ Run

Có 15 chuỗi Kai và 10 chuỗi Unit-K trượt ở cả chín mức. Trong nhóm Kai, 14 chuỗi đã vượt ít nhất một ngưỡng ở khung đầu tại mọi mức, trong đó 13 chuỗi luôn vượt ngưỡng biến thiên vận tốc. Unit-K không có chuỗi nào như vậy. Tiếp theo đối chiếu tư thế và trọng số thực tế của KaiActor ngay trước và sau khi nhảy ở 13 chuỗi này, ưu tiên các chuỗi chờ 4–5 khung Idle.

## Phép đo

- Mỗi mẫu chạy 1–5 khung, đứng 1–6 khung rồi nhảy 8 khung ở 60 Hz. Đo tâm giày phải Kai hoặc điểm FootR của Unit-K tại gốc cố định. Chưa đánh giá cảm giác trong phòng chơi. Giữ nguyên GLB, runtime và G1.
- Nhân tốc độ Run với 1−r rồi 1+r trong hai bước đầu. Kiểm pha Run từ bước 2, đồng hồ Idle, Jump và lịch trọng số. So với KaiActor cùng chuỗi và GLB, trượt nếu đỉnh bước hoặc biến thiên vector vận tốc vượt thêm 0,001 mm hoặc 0,001 mm/s trong Jump hoặc toàn đoạn từ khi nhả.
- Worker viết hàm và 11 test. Orchestrator chạy hai lượt. Reviewer độc lập xác nhận 540 kết quả và 120 đối chứng. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead và mã KaiActor. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại từ thư mục này khi đã cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test shift.test.mjs
node run.mjs | cmp - results.json
```
