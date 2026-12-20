# ST-22-146 · Giảm trọng số Jump ở đầu đoạn hòa trộn

**Giữ nguyên runtime, GLB và G1.** Cả bốn mức giảm đều làm tăng số ca trượt ở cả hai mẫu. Trên Kai, với c = 1, bước lớn nhất trong khung đầu giảm từ 182,695 xuống 70,026 mm. Tuy nhiên, cả 30 chuỗi đều có đỉnh dịch chuyển ở khung 5 và đỉnh biến thiên vận tốc ở khung 6.

| c | Kai trượt / 30 | Unit-K nháp trượt / 30 | Đỉnh bước Kai toàn đoạn Jump (mm) | Số chuỗi Kai đạt đỉnh bước ở khung 5 |
| --- | --- | --- | --- | --- |
| 0 | 22 | 10 | 182,695 | 0 |
| 0,25 | 23 | 20 | 154,706 | 20 |
| 0,5 | 27 | 22 | 178,591 | 27 |
| 0,75 | 27 | 23 | 203,950 | 29 |
| 1 | 30 | 24 | 229,369 | 30 |

Với c = 0,25, đỉnh bước lớn nhất trên cả nhóm Kai giảm nhưng 4 ca mới trượt và 3 ca hết trượt. Unit-K có 12 ca mới trượt và 2 ca hết trượt. Các thay đổi này tính so với c = 0 trên cùng chuỗi.

## Cách kiểm

- Chạy 1–5 khung, đứng 1–6 khung rồi nhảy 8 khung ở 60 Hz. Đo tâm giày phải Kai hoặc điểm FootR của Unit-K nháp với gốc cố định. Kiểm riêng chuỗi đầu vào. Chưa đánh giá cảm giác trong phòng chơi.
- Dùng [công thức đã định](plan.md) cho trọng số Jump, giữ thời gian clip và tỷ lệ Run/Idle. Đối chiếu từng bước Kai với [ST145](../ST-22-145/README.md). Đối chứng c = 0 là bản thử tuyến tính. Mốc xét trượt là KaiActor hiện tại trên cùng GLB và chuỗi.
- Theo ST143, trượt khi đỉnh dịch chuyển hoặc biến thiên vector vận tốc tăng quá 0,001 mm hoặc 0,001 mm/s trong Jump hoặc toàn đoạn từ khi nhả. Trong [kết quả](results.json), hai mảng mm và change đếm chuỗi theo khung 1–8, lấy khung đầu nếu bằng nhau.
- Worker viết hàm và test. Orchestrator chạy 300 phép so sánh. Đã tra đồ thị Graphify xuất sẵn, kiểm lại vai trò asset-pipeline-lead của Game Studio Agent và mã KaiActor. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại sau khi cài phụ thuộc game

Trong thư mục này, lệnh cuối dự kiến trả mã 1 do chưa có phương án đạt cả hai mẫu.

```sh
sha256sum -c SHA256SUMS
node --test ease.test.mjs
node run.mjs | cmp - results.json
node run.mjs --require-candidate > /dev/null
```

Tiếp theo thử đường cong giảm tốc ở cuối đoạn hòa trộn, theo dõi riêng bước 5 và 6 cùng toàn bộ tám bước để kiểm tra đỉnh có dịch chuyển tiếp hay không.
