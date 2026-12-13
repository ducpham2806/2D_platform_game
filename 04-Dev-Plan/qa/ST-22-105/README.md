# ST-22-105 · Biên vòng lặp Unit-K

**Run cần kiểm chuyển động cẳng chân phải.** 18/18 lần qua biên trên GLB nháp ST103 phát đúng một sự kiện mỗi lần, pha đúng trong 10⁻¹² giây. Cả 6.995 đỉnh và gốc Muzzle trùng với LoopOnce tại pha thực. Tuy nhiên, hai phía biên Run có vận tốc khác nhau. Dữ liệu của cả 39 kênh mỗi clip và kiểu nội suy trùng ST91.

| Clip | Lệch vị trí đỉnh lớn nhất ở biên (µm) | Chênh vận tốc đỉnh lớn nhất (mm/s) | Chênh vận tốc gốc Muzzle (mm/s) | Chênh vận tốc góc lớn nhất (rad/s) |
|---|---:|---:|---:|---:|
| Idle | 0 | 7,10–7,15 | 2,48 | 0,0100 ở Spine |
| Run | 0,300 | 4685,19–4686,10 | 1648,15–1648,16 | 24,9113 ở Shin.R |
| Fall | 0,078 | 0,057–0,225 | 0,012–0,045 | 0 |

[Phép đo](results.json) theo [kế hoạch](plan.md) tại 8e27446. Mỗi clip có ba lần chạm biên và ba lần vượt biên nửa bước ở 60 Hz. Các khoảng vận tốc là kết quả ở ba bước sai phân, tính độ lớn hiệu hai vectơ. Fall nhạy với bước lấy mẫu nên chưa kết luận có giật. Vận tốc góc tính trong hệ cha, dùng góc quay ngắn nhất cho LINEAR và đạo hàm quaternion chuẩn hóa cho CUBICSPLINE.

Python giải mã GLB trực tiếp và kiểm lại 13 kênh quay Run. Chênh vận tốc góc Shin.R ở biên đứng thứ 2 trong 36 điểm nối. Lớn nhất tại khóa 24 (đếm từ 0) với 26,2719 rad/s. Tiếp theo đo tiếp xúc bàn chân và xem tư thế quanh cả hai điểm trước khi thử chỉnh trên bản sao. Chưa duyệt độ mượt, runtime, art hay G1.

## Tái lập từ gốc repo

```sh
d=04-Dev-Plan/qa/ST-22-105
node "$d/loops.mjs" | cmp - "$d/results.json"
python "$d/check.py"
(cd "$d" && sha256sum -c SHA256SUMS)
```

Hai lượt cuối trùng byte. Lượt đầu dừng vì loader tạo hàm nội suy cubic riêng cho mỗi lần nạp. Đã so kiểu nội suy và cờ cubic thay cho tham chiếu hàm.

Game Studio Agent OWR tuần tự, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md, kiểm mã AnimationAction và QuaternionLinearInterpolant của Three r170. OhMyGame ae46534 kiểm canvas. Catalog 43110 từ chối kết nối, chưa xác minh provider hay credit. Không gửi job.
