# ST-22-148 · Đồng hồ Run và Idle ở khung Jump đầu

**Giữ Run một bước giúp 7 chuỗi Kai về trong ngưỡng nhưng làm 3 chuỗi Unit-K nháp vượt ngưỡng.** Giữ nguyên GLB, runtime và G1. Trong 15 chuỗi Kai chỉ vượt ngưỡng biến thiên vận tốc ở khung đầu của đối chứng, giữ Run làm giảm chỉ số này hơn 0,001 mm/s ở 14 chuỗi. Chỉ 4 chuỗi đạt cả hai cửa sổ đo.

| Clip giữ một bước | Kai trượt khung đầu | Kai trượt tổng | Unit-K trượt tổng | Đạt trong nhóm 15 |
| --- | --- | --- | --- | --- |
| Không giữ | 22 | 22 | 10 | 0 |
| Run | 14 | 15 | 13 | 4 |
| Idle | 22 | 22 | 10 | 0 |
| Cả hai | 15 | 16 | 13 | 4 |

Mỗi mẫu có 30 chuỗi. Khi chỉ giữ Run, ba ca mới trượt của Unit-K đều vượt đỉnh dịch chuyển của KaiActor tại khung Jump 3. Theo thứ tự số khung chạy và đứng, mức vượt là 1,914 mm ở (5, 2), 0,813 mm ở (3, 3) và 0,367 mm ở (1, 4). Trên Kai, chuỗi (5, 3) qua khung đầu nhưng bước thứ hai vượt 4,592 mm.

## Phương pháp

- Lặp [ST147](../ST-22-147/README.md) với c = 0. Giữ thời gian clip đã chọn khi mixer tiến một bước 1/60 giây, sau đó chạy tiếp từ thời gian đã giữ. Clip này chậm một bước trong phần hòa trộn còn lại. Kiểm trọng số từng bước, vị trí trước Jump và thời gian Jump. Thử nghiệm đo ảnh hưởng của đồng hồ clip, chưa tách riêng ảnh hưởng của từng xương.
- Đo tâm giày phải Kai và FootR của Unit-K ở gốc cố định. Chạy 1–5 khung, đứng 1–6 khung, nhảy 8 khung. So với KaiActor trên cùng chuỗi và GLB, trượt nếu đỉnh dịch chuyển hoặc biến thiên vector vận tốc tăng quá 0,001 mm hoặc 0,001 mm/s trong Jump hoặc toàn đoạn từ khi nhả. Chưa đánh giá trong phòng chơi.
- Worker viết hàm giữ thời gian và 6 test. Orchestrator chạy phép đo. Reviewer độc lập xác nhận 240 phép so sánh và 60 đối chứng trong [dữ liệu](results.json). Đã kiểm lại đồ thị Graphify xuất sẵn với vai trò asset-pipeline-lead và mã KaiActor. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại từ thư mục này sau khi cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test hold.test.mjs
node run.mjs | cmp - results.json
```

Tiếp theo giữ Run ở khung đầu rồi bù thời gian trong khung 2–3. So với cả đối chứng và phương án giữ Run để tách ảnh hưởng của độ trễ pha kéo dài, theo dõi ba ca Unit-K trên.
