# ST-22-145 · Đỉnh chuyển động giày phải Kai

**Trong cả hai bản thử ST144, cả hai đỉnh đều ở khung Jump đầu tiên trên 30/30 chuỗi.** Khi giữ clip Jump ở t = 0, vị trí các đỉnh không thay đổi. Chênh lệch tuyệt đối lớn nhất giữa hai phép đo dịch chuyển khung 1 cùng chuỗi là 0,171 mm sau làm tròn. Phép thử chỉ tách ảnh hưởng của việc đồng hồ Jump chạy. Tư thế ban đầu vẫn tham gia hòa trộn.

| Chế độ | Khung đạt đỉnh dịch chuyển (số ca) | Đỉnh lớn nhất (mm) | Khung đạt đỉnh biến thiên vận tốc (số ca) |
| --- | --- | ---: | --- |
| KaiActor hiện tại | 1 (12), 2 (8), 3 (5), 4 (5) | 213,864 | 1 (15), 6 (15) |
| b0 | 1 (30) | 182,695 | 1 (30) |
| frozen0 | 1 (30) | 182,855 | 1 (30) |
| b1 | 1 (30) | 190,787 | 1 (30) |
| frozen1 | 1 (30) | 190,954 | 1 (30) |

Đỉnh lớn nhất của KaiActor xuất hiện khi chạy một khung, đứng một khung rồi nhảy. Với các bản thử, chuỗi tương ứng là chạy năm khung và đứng một khung. Không dùng cực đại của hai chuỗi khác nhau để kết luận bản thử tốt hơn.

## Phạm vi

- Đo tâm giày Boot001 tại gốc cố định, 60 Hz, chạy 1–5 khung rồi đứng 1–6 khung. Trong [dữ liệu](results.json), frame 1 tính từ điểm cuối Idle đến điểm đầu Jump. mm là độ dài bước, change là độ lớn chênh lệch hai vector vận tốc liên tiếp (mm/s). Mỗi chuỗi có tám bước Jump cho từng chế độ.
- Kiểm lại live với ST142 và b0, b1 với [ST144](../ST-22-144/README.md) tại a = 0. Với frozen0 và frozen1, dừng riêng Jump khi mixer cập nhật. Kiểm tra hai nhánh có cùng vị trí trước Jump, trọng số và đồng hồ Run, Idle từng bước. Không áp dụng phép dừng cho live.
- Đây là chẩn đoán trên Kai. Chưa kiểm cảm giác trong phòng chơi, chưa đổi GLB, runtime hoặc G1. Tiếp theo thử giảm trọng số Jump ở bước đầu và kiểm xem đỉnh có chuyển sang bước sau hay không.
- Worker viết phép đo, Orchestrator chạy đối chứng, Reviewer độc lập kiểm mã và kết quả. Đã tra Graphify xuất sẵn, kiểm lại vai trò asset-pipeline-lead của Game Studio Agent và mã KaiActor, AnimationAction. Kiểm tra cục bộ WhiteTowerAI/ohmygame đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại từ thư mục này khi đã cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test frames.test.mjs
node run.mjs | cmp - results.json
```
