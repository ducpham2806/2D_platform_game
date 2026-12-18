# ST-22-116 · Giới hạn của hiệu chỉnh cổ chân và gối

**Dừng dò thêm hệ số X, Z và xoay gối quanh ST112.** Trong 11 phép đo hợp lệ, mô hình tuyến tính dự đoán mọi hướng khác 0 đều làm tăng chênh vận tốc ở ít nhất một đỉnh. Kết quả này chỉ áp dụng cho ba tham số và hàm thời gian của ST115. Chưa thử thay đổi lớn hoặc thay đổi nội suy của clip. Giữ GLB, runtime và G1.

## Đo và kiểm đối chứng

Dùng lại phép đo biên ST113, IK ST112 và công thức ST115. Mỗi đơn vị hệ số tương ứng 0,08469 m/s trên X, 0,24373 m/s trên Z hoặc 1 rad/s xoay gối. Với từng đỉnh trong 6.995 đỉnh, lấy độ lớn hiệu vận tốc hai phía, tính sai phân trung tâm theo từng hệ số tại 0 với hai bước 0,01 và 0,005. Đã kiểm các cực đại nền và XZ với ST115. Khi chạy IK thực theo sáu hướng có dấu ở hai bước, mỗi lượt hợp lệ có ít nhất một đỉnh tăng trên 0,17 mm/s so với ST112.

**Loại mẫu trong ở 64 bước.** Truyền vectơ dịch bằng 0 vẫn kích hoạt IK khi chân đang trên không. So với đường chạy gốc bỏ qua IK khi không cần nâng chân, mức lệch lớn nhất là 0,26949 mm/s. Dòng này có trường witness rỗng trong [kết quả](results.json). 11 dòng còn lại khớp chính xác khi đặt hệ số bằng 0.

## Cách đọc kết quả

Mỗi phép đo hợp lệ có bốn đỉnh dùng chung cho cả hai bước sai phân. Bốn vectơ độ nhạy tạo thành tứ diện chứa gốc ở bên trong. Python kiểm ma trận khả nghịch và bốn trọng số dương có tổng 1, tổng có trọng số của các vectơ bằng 0. Vì vậy không thể có hướng khác 0 với cả bốn tích vô hướng không dương.

Ví dụ ở 2048 bước dùng mẫu trong, hai đỉnh đùi 2984, 3028 và hai đỉnh cẳng chân 4744, 4761 cho bán kính nội tiếp tâm 0 khoảng 9,30 ở cả hai bước. Số thứ tự tính từ 0 theo thứ tự duyệt mesh. Bán kính là cận dưới của mức tăng cực đại dự đoán cho hướng dài một đơn vị trong hệ số đã chọn. Đây là cận của mô hình tuyến tính. Với bước rất nhỏ, mức tăng có thể dưới ngưỡng 1e-6 mm/s. Hai bước sai phân không chứng minh đạo hàm chính xác của hoạt ảnh liên tục.

Tiếp theo thử làm mượt vận tốc xoay đùi và cẳng chân trước IK. Cần kiểm lại nhánh IK trên không và tiếp đất trên cả chu kỳ vì phiên này chỉ đo điểm nối.

## Tái lập

Dùng phụ thuộc game, Python và NumPy 2.3.5. Từ thư mục này chạy

```sh
sha256sum -c SHA256SUMS
(cd ../ST-22-113 && sha256sum -c SHA256SUMS)
(cd ../ST-22-115 && sha256sum -c SHA256SUMS)
out=$(mktemp -d)
node probe.mjs > "$out/raw.json"
OPENBLAS_NUM_THREADS=1 python3 -B analyze.py < "$out/raw.json" > "$out/results.json"
cmp results.json "$out/results.json"
python3 -B test_certificate.py
```

Hai lượt trên cùng môi trường trùng byte cả dữ liệu thô và báo cáo. Worker viết thuật toán tìm bốn đỉnh, Orchestrator đo và kiểm bằng ma trận nghịch đảo, Reviewer độc lập tái hiện sai lệch khi hệ số bằng 0. Đã đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead và technical-artist của Game Studio Agent, kiểm Vector3.applyAxisAngle trong Three. OhMyGame ae46534 đạt kiểm tra cục bộ. Catalog 43110 từ chối kết nối, không gửi job.
