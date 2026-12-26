# ST-22-124 · Bù xoay theo nghiệm 0% của Run

**Mức 0% tái tạo chính xác ST112. Mức 25% bị chặn ở cả 12 phép đo.** Hai bản thử giữ thời điểm tiếp đất trên 4.609 mẫu. Chưa duyệt bằng mắt. Giữ nguyên GLB, runtime và G1.

Trong vùng chỉnh, lấy quaternion cục bộ của đùi, cẳng chân và bàn chân phải sau IK. Nhân lần lượt tư thế ST112, nghịch đảo nghiệm thô 0% và nghiệm thô đang thử. Khi hai nghiệm giống hệt nhau, giữ nguyên thành phần quaternion của ST112. Ở 0%, giải lại độc lập và so chính xác mọi tọa độ đỉnh và cổ chân với ST112 tại mỗi mẫu trước khi thử 25%. Ngoài vùng chỉnh, dùng lại ST112.

Ở 2.048 bước, số đỉnh tăng chênh vận tốc so với ST112 và mức tăng lớn nhất (mm/s)

| Phép đo | 25% thô | 25% sau bù |
| --- | ---: | ---: |
| Dùng điểm nối | 172 / 67,831 | 164 / 65,468 |
| Chỉ mẫu trong | 164 / 65,639 | 164 / 65,641 |

Sau bù, cả hai phép đo có 38 đỉnh nhóm ThighR và 126 đỉnh nhóm ShinR vượt ngưỡng. Số lượng bằng nhau chưa xác nhận cùng chỉ số đỉnh. Chênh vận tốc cực đại bàn chân khi dùng điểm nối tăng từ 581,36 lên 595,46 mm/s so với 25% thô. Lần tới đối chiếu theo chỉ số và hướng thay đổi vận tốc để tìm nguyên nhân ở hai nhóm này.

## Kiểm chứng

Từ thư mục này, hai lần đo trùng từng byte. Lệnh cuối trả mã 1 theo [kế hoạch](plan.md).

```sh
sha256sum -c SHA256SUMS
node run.mjs > /tmp/run124.json && cmp /tmp/run124.json results.json
python3 check.py
python3 check.py --require-eligible relative25
```

Worker viết mã Python để đối chiếu dữ liệu thô với ST122 và ST123. Reviewer độc lập đọc mã và chỉ ra giới hạn của sai số gộp. Orchestrator bổ sung kiểm tra chung cho cả hai mức bằng bất đẳng thức tam giác. Tổng sai số tối đa từ đích đến cổ chân sau IK và từ đó đến cổ chân sau bù nhỏ hơn 0,000207 mm. Thử tăng riêng số hạng sau lên 0,0009 mm trong bộ nhớ xác nhận bộ kiểm tra từ chối tổng vượt 0,001 mm.

Tra Graphify xuất sẵn để tìm asset-pipeline-lead, đối chiếu technical-artist trong nguồn Game Studio Agent. Kiểm tra Quaternion.invert của Three.js yêu cầu quaternion đơn vị. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
