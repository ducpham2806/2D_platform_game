# ST-22-120 · Giữ cao độ cổ chân phải trong Run

**Bản thử bị chặn.** Trên 4.609 mẫu, hai chân giữ đúng các khoảng tiếp đất của ST112. Y thấp nhất toàn thân là 0,01987 mm. Sai số cao độ cổ chân phải tối đa 0,00000986 mm (làm tròn lên), lệch hướng sau IK tối đa 0,00000320 rad. Kiểm tra Muzzle đạt. Sai số đích IK lớn nhất gộp các phương án là 0,000185 mm.

Dùng dữ liệu nháp và phép đo của [ST118](../ST-22-118/README.md). Sau khi chỉnh hai khớp và bù hướng bàn chân, giải IK với XZ đã chỉnh và Y lấy từ cổ chân sau IK của ST112 tại cùng thời điểm. Chỉ chạy trong bộ nhớ.

Chênh vận tốc tại điểm nối, mẫu trong 2.048 bước, đơn vị mm/s

| Phương án | Cực đại toàn thân | Cực đại bàn chân phải | Tâm cổ chân phải | Số đỉnh xấu hơn ST112 |
| --- | ---: | ---: | ---: | ---: |
| ST112 | 4569,63 | 612,54 | 545,61 | 0 |
| ST118 full | 2114,67 | 1627,70 | 1465,79 | 610 |
| ST120 locked | 4089,06 | 503,47 | 193,29 | 180 |

Ở phép đo trên, 138 đỉnh thuộc nhóm ShinR và 42 thuộc ThighR theo trọng số lớn nhất. Mức tăng cao nhất là 280,79 mm/s. Cả 12 phép đo đều có đỉnh vượt ngưỡng của [kế hoạch](plan.md). Lần tới tách ảnh hưởng của chỉnh đùi và cẳng chân khi cùng giữ Y để tìm nguồn tăng. Chưa duyệt chuyển động bằng mắt hay thay GLB, runtime hoặc G1.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs > /tmp/run120.json && cmp /tmp/run120.json results.json
python3 check.py
python3 check.py --require-eligible locked
```

Hai lần đo trùng từng byte. Lệnh cuối trả mã 1 theo tiêu chí tích hợp. Worker viết kiểm tra Python, Reviewer độc lập đọc phần giải IK, Orchestrator chạy kiểm tra và đối chiếu. Tra đồ thị Graphify đã xuất để tìm asset-pipeline-lead của Game Studio Agent, rồi xác nhận vai trò technical-artist trong tệp nguồn. Đã kiểm tra getWorldPosition trong Three.js. OhMyGame ae46534 từ chối kết nối catalog tại 127.0.0.1 cổng 43110. Không gửi tác vụ tạo asset.
