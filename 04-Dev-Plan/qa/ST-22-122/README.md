# ST-22-122 · Giảm biên độ hai khớp chân phải

**Cả ba bản nháp đều bị chặn ở 12 phép đo.** Giữ đúng cửa sổ tiếp đất trên 4.609 mẫu. Hạ đồng thời biên độ chỉnh đùi và cẳng chân trước IK giúp giảm mức tăng chênh vận tốc lớn nhất so với ST112. Vẫn còn đỉnh vượt ngưỡng của [kế hoạch](plan.md).

Mẫu trong 2.048 bước, vận tốc tính bằng mm/s. Hai cột cuối lần lượt là mức tăng lớn nhất trên từng đỉnh so với ST112 và chênh vận tốc cực đại trên bàn chân phải.

| Biên độ | Số đỉnh xấu hơn ST112 | Trong đó trùng với mức 100% | Tăng lớn nhất | Đỉnh bàn chân |
| --- | ---: | ---: | ---: | ---: |
| 25% | 164 | 164 | 65,64 | 549,92 |
| 50% | 164 | 164 | 132,96 | 506,09 |
| 75% | 168 | 168 | 201,57 | 488,38 |
| 100% (locked) | 180 | 180 | 280,79 | 503,47 |

Ở 25%, 38 đỉnh thuộc nhóm ThighR và 126 thuộc ShinR theo trọng số lớn nhất. Mẫu trong 64 bước vẫn có 769 đỉnh xấu hơn ST112. Không suy ra hai tập 164 đỉnh giống hệt nhau chỉ từ số lượng. Mức 75% có đỉnh bàn chân thấp nhất trong bảng nhưng chưa đạt yêu cầu trên toàn thân.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs > /tmp/run122.json && cmp /tmp/run122.json results.json
python3 check.py
for k in q25 q50 q75
do
  python3 check.py --require-eligible "$k"
done
```

Hai lần đo trùng từng byte. Đối chứng [ST121](../ST-22-121/README.md) đạt. Ba lệnh kiểm tra tích hợp trả mã 1. Worker viết kiểm tra Python, Reviewer độc lập đọc mã, Orchestrator chạy kiểm thử. Mã JS so chỉ số từng đỉnh, Python kiểm tra tổng và giới hạn theo nhóm. Đối chứng zero bỏ qua giữ Y và bù hướng. Tiếp theo chạy thêm mức 0% qua đủ hai bước này để đo riêng ảnh hưởng của IK. Chưa duyệt bằng mắt. Giữ GLB, runtime và G1.

Tra Graphify đã xuất để tìm asset-pipeline-lead, xác nhận technical-artist trong tệp nguồn Game Studio Agent và kiểm tra getWorldPosition trong Three.js. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
