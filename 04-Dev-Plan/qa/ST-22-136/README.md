# ST-22-136 · Thời lượng hiệu chỉnh hai đầu vòng Run

**Không phương án nào qua sàng lọc.** Giữ GLB nháp, runtime và G1. Kết quả là số đo trong bộ nhớ, chưa đánh giá chuyển động bằng mắt.

Theo [kế hoạch](plan.md), giữ trọng số ST128. Mã a-b chỉ thời lượng chỉnh bằng 1/a khoảng giữa hai khóa đầu và 1/b khoảng giữa hai khóa cuối. Mỗi lượt vượt là một đỉnh trong một phép đo có độ lớn chênh vận tốc tăng trên 1e-6 mm/s so với ST112.

| Mã | Lượt vượt | Lượt mới so với ST128 | Mức tăng lớn nhất (mm/s) | Phép đo cổ chân xấu hơn ST128 |
| --- | ---: | ---: | ---: | ---: |
| 8-8 (ST128) | 2.551 | 0 | 80,57 | 0 |
| 4-4 | 2.551 | 0 | 92,43 | 0 |
| 4-16 | 2.543 | 0 | 62,41 | 12 |
| 8-16 | 2.551 | 0 | 56,24 | 12 |
| 16-16 | 2.554 | 3 | 47,19 | 12 |

Ở 8-16, cả 2.551 lượt đều cải thiện nhưng vẫn vượt. Chỉ dùng mẫu trong ở 2.048 bước, chênh vận tốc cổ chân tăng từ 469,4177 lên 469,4363 mm/s. Cả năm phương án giảm cực đại đều làm chỉ số cổ chân tăng ở cả 12 phép đo. [Dữ liệu](results.json) gồm chín cặp và đối chứng st135 với trọng số khác.

Độ lớn đạo hàm của hàm hiệu chỉnh ngay tại hai đầu luôn bằng 1 với mọi thời lượng thử. Kết quả sai phân hữu hạn chưa chứng minh vận tốc liên tục tại điểm nối. Hai lần chạy cho dữ liệu trùng từng byte.

Trên 4.609 mẫu, mọi cặp giữ cửa sổ tiếp đất 1 mm, Y không âm và Muzzle. Sai số mục tiêu gộp tối đa 0,000208 mm sau làm tròn lên. Tiếp theo dựng đoạn xem chậm cùng góc máy cho ST112, ST128 và 8-16 để đánh giá độ giật nhìn thấy trước khi thử thêm tham số. Giữ nguyên tiêu chí tích hợp.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node --test timing.test.mjs
node run.mjs | cmp - results.json
python3 check.py
python3 check.py --require-eligible
```

Lệnh cuối trả mã 1 khi không có phương án đủ điều kiện. Orchestrator chạy phép đo, Worker viết kiểm tra Python, Reviewer độc lập rà mã. Tra Graphify xuất sẵn và kiểm lại technical-artist trong asset-pipeline-lead, clampWhenFinished trong Three.js. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
