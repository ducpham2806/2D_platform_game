# ST-22-147 · Giảm tốc cuối đoạn hòa trộn Jump

**Dừng thử các đường cong giữ nguyên bước đầu của đối chứng tuyến tính.** Ngay khung Jump đầu, 22/30 chuỗi Kai đã vượt đỉnh của KaiActor trên cùng chuỗi. Trong đó 15 chuỗi chỉ vượt ngưỡng biến thiên vận tốc, 2 chỉ vượt ngưỡng dịch chuyển và 5 vượt cả hai. Thay đổi các khung sau không thể xóa các đỉnh này. Unit-K nháp có 0/30 chuỗi vượt ngay khung đầu.

| c | Kai trượt / 30 | Unit-K trượt / 30 | Bước Kai lớn nhất khung 5 (mm) | Biến thiên vận tốc Kai lớn nhất khung 6 (mm/s) |
| --- | --- | --- | --- | --- |
| 0 | 22 | 10 | 128,11 | 7039,91 |
| 0,25 | 22 | 19 | 119,38 | 6688,21 |
| 0,5 | 26 | 20 | 110,67 | 6338,06 |
| 0,75 | 26 | 21 | 101,98 | 5989,43 |
| 1 | 26 | 22 | 93,31 | 5642,30 |

Không có ca nào hết trượt. Với c = 1, đỉnh dịch chuyển chuyển sang khung 4 ở 24/30 chuỗi Kai. Đỉnh biến thiên vận tốc nằm ở khung 5 trong cả 30 chuỗi Unit-K. Giữ nguyên GLB, runtime và G1. Tiếp theo đo riêng đóng góp của Run và Idle bằng cách giữ từng clip ở tư thế ngay trước Jump trong bước đầu, ưu tiên 15 chuỗi Kai chỉ vượt ngưỡng biến thiên vận tốc.

## Đối chứng và giới hạn

- Theo [kế hoạch](plan.md), giữ nguyên hai bước đầu và thời gian clip. Dùng điểm đo và tiêu chí [ST146](../ST-22-146/README.md) trên 1–5 khung Run, 1–6 khung Idle và 8 khung Jump ở 60 Hz. Gốc cố định, chưa kiểm cảm giác trong phòng chơi.
- So với KaiActor trên cùng mẫu, trượt nếu đỉnh bước hoặc đỉnh biến thiên vector vận tốc vượt thêm 0,001 mm hoặc 0,001 mm/s trong Jump hoặc toàn đoạn từ lúc nhả. Cột c = 0 dùng hòa trộn tuyến tính thử nghiệm. Trong [dữ liệu](results.json), late lưu riêng khung 5 và 6.
- Worker viết đường cong và test. Orchestrator kiểm hai bước đầu và thêm test giới hạn khung 1. Reviewer độc lập xác nhận 300 phép so sánh và 60 đối chứng ST146. Đồ thị Graphify xuất sẵn đã được đối chiếu với vai trò asset-pipeline-lead và mã KaiActor. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại từ thư mục này khi đã cài phụ thuộc game

Lệnh cuối trả mã 1 theo dự kiến vì mọi phương án đều còn ca trượt.

```sh
sha256sum -c SHA256SUMS
node --test *.test.mjs
node run.mjs | cmp - results.json
node run.mjs --require-candidate > /dev/null
```
