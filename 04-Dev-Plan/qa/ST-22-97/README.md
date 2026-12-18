# ST-22-97 · Jump Thigh.R, khoảng 10–11

**Giữ nguyên GLB.** Sau khi chiếu lên mặt phẳng tiếp tuyến, cả out10 và in11 của bản đổi dấu ST91 đều gần như ngược hướng so với ước lượng Blender (cosin dưới −0,99999999). Thay riêng một đầu làm sai số tăng. Thay cả hai giảm sai số tư thế nhưng tạo bước nhảy vận tốc góc 15,34 rad/s tại khóa 10 và 17,34 rad/s tại khóa 11 do hai khoảng liền kề chưa đổi.

| Thử trong bộ nhớ | 5 mẫu ST96 (mm) | 10 mẫu mới (mm) | Độ dài trước chuẩn hóa |
|---|---:|---:|---:|
| Giữ bản đổi dấu | 12,111 | 12,374 | 0,961615–1,038060 |
| Bỏ thành phần dọc, giữ hướng chiếu | 10,696 | 11,484 | 0,999717–1,000000 |
| Chỉ thay in11 | 13,951 | 14,929 | 0,941062–1,000000 |
| Chỉ thay out10 | 16,754 | 16,978 | 1,000000–1,058714 |
| Thay cả hai theo Blender | 0,125 | 0,124 | 1,000000–1,000003 |
| Thay cả hai rồi cộng lại thành phần dọc cũ | 2,657 | 2,636 | 0,961727–1,038159 |

Hai cột mm là sai số đỉnh lớn nhất toàn mesh so với Blender trên từng tập mẫu. Độ dài được đo tại 1.001 điểm cách đều gồm cả hai khóa. Bỏ thành phần dọc giúp độ dài gần 1 nhưng vẫn còn sai số lớn. Khi giữ hướng ước lượng mới, cộng lại thành phần dọc cũ làm sai số tăng. Chuẩn hóa sau nội suy không loại bỏ tác động của thành phần này lên đường cong.

## Tái lập và tự kiểm tra

- [Kế hoạch 73fffd1](plan.md) tách 10 mẫu mới khỏi 5 đối chứng và các mẫu ước lượng. [Blender 4.3.2](source.py) đo hai phía khóa 10, dùng lại ước lượng khóa 11 của [ST96](../ST-22-96/README.md). Chênh lệch lớn nhất giữa các ước lượng vận tốc tại khóa 10 là 0,000941 rad/s. Kiểm tra khôi phục nguồn đạt. Cảnh báo enum View3DShading vẫn còn.
- [Three r170](measure.mjs) dùng 90 rig mỗi lượt, đối chiếu 6.995 đỉnh theo 6.832 ID. Hai cấu hình đối chứng khớp ST96 tại cả năm thời điểm. Hai lượt cho [JSON](results.json) giống từng byte. Kết quả lưu theo mét, độ và rad/s.
- [Python](check.py) đọc GLB theo SHA, tính lại các cực trị độ dài trên cùng lưới, 90 sai lệch góc và 12 bước nhảy vận tốc bằng công thức tích quaternion. Dung sai kiểm tra số học tương ứng là 10⁻¹², 10⁻⁵ độ và 10⁻¹⁰ rad/s. Chưa có ngưỡng nghiệm thu hoạt ảnh.

Chạy từ gốc repo với môi trường ST96.

```sh
node 04-Dev-Plan/qa/ST-22-97/measure.mjs | cmp - 04-Dev-Plan/qa/ST-22-97/results.json
python 04-Dev-Plan/qa/ST-22-97/check.py
```

OWR tuần tự, tác giả tự review. Tra đồ thị Graphify của Game Studio Agent, đối chiếu vai trò technical-artist và kiểm tra phép nội suy trong GLTFLoader.js. OhMyGame ae46534 kiểm project, preview và canvas. Chưa xác nhận credit review độc lập. Catalog cổng 43110 không kết nối được.

## Tiếp theo

Lập bảng hướng tiếp tuyến vào và ra cho toàn kênh Jump Thigh.R, đối chiếu với các khóa đã đổi dấu trong ST91. Xác định phạm vi sai lệch trước khi thử sửa đồng bộ cả hai phía của từng khóa. Chưa ghi asset hay thay runtime. Hai GLB vẫn là bản nháp và G1 còn mở.
