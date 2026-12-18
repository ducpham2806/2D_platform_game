# ST-22-121 · Chỉnh riêng từng khớp khi giữ Y cổ chân phải

**Hai bản nháp đều bị chặn.** Cả hai giữ cửa sổ tiếp đất của ST112 trên 4.609 mẫu, nhưng đều tăng chênh vận tốc ở điểm nối trên một phần lưới trong cả 12 phép đo. Giữ GLB, runtime và G1 như cũ.

Chỉ thay khớp nhận hiệu chỉnh trước IK. Vẫn bù toàn bộ hướng bàn chân, giữ Y cổ chân theo ST112 và giải IK cả hai khớp như [ST120](../ST-22-120/README.md). Mẫu trong 2.048 bước cho kết quả sau. Đơn vị vận tốc là mm/s. Nhóm xương tính theo trọng số lớn nhất.

| Chỉnh trước IK | Đỉnh xấu hơn ST112 | Trong đó thuộc đùi / cẳng chân / bàn chân | Trùng với ST120 theo chỉ số (đùi / cẳng chân) | Chênh vận tốc cực đại bàn chân |
| --- | ---: | --- | --- | ---: |
| Cả hai, giữ Y (ST120) | 180 | 42 / 138 / 0 | 42 / 138 | 503,47 |
| Chỉ đùi | 1.222 | 269 / 651 / 302 | 31 / 101 | 8.388,43 |
| Chỉ cẳng chân | 896 | 174 / 420 / 302 | 36 / 138 | 8.043,70 |

Chỉnh riêng cẳng chân làm xấu cả 138 đỉnh nhóm ShinR vốn xấu ở ST120. Chưa thể quy nguyên nhân cho một khớp vì IK điều chỉnh cả hai. Lần tới thử giảm đồng thời biên độ hai khớp, theo dõi nhóm này và kiểm tra lại đủ 6.995 đỉnh. Chưa duyệt bằng mắt.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs > /tmp/run121.json && cmp /tmp/run121.json results.json
python3 check.py
python3 check.py --require-eligible thigh
python3 check.py --require-eligible shin
```

Đối chứng ST120 đạt. Hai lệnh cuối đều trả mã 1 theo [tiêu chí tích hợp](plan.md). Worker viết kiểm tra Python. Reviewer độc lập đọc mã đo. Orchestrator bổ sung đếm phần giao theo nhóm xương và kiểm tra lại các số đo cũ.

Tra đồ thị Graphify đã xuất để tìm asset-pipeline-lead, xác nhận technical-artist trong tệp nguồn Game Studio Agent và kiểm tra getWorldPosition trong Three.js. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job tạo asset.
