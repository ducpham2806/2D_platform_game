# ST-22-108 · Run toàn thân ở khóa 23–25

**Giữ bản thử ST107 để so sánh tiếp.** Chênh vận tốc đỉnh lớn nhất giảm 10,5% trên ba khóa và RMS toàn thân giảm 6,0%. Cả hai chỉ số tăng ở 23 và 25. Điểm có chênh lệch lớn nhất chuyển từ 24 sang 25. Chưa ghi GLB hoặc thay runtime.

![Hàng trên ST103 và hàng dưới ST107, năm tư thế Run](poses.png)

Hai đầu trùng tư thế. Độ dịch đỉnh lớn nhất là 19,19 mm ở khóa 24, ID nguồn 674. Góc trực giao cố định cho thấy dáng tổng thể nhưng cánh tay che một phần chân phải. Ảnh tĩnh chưa đủ để duyệt độ mượt hoặc loại trừ giao hình.

## Chênh vận tốc tại mỗi khóa

Bảng dùng mm/s, lưới 128 bước mỗi khoảng. Tính độ lớn hiệu hai vectơ vận tốc bằng sai phân một phía bậc hai. Cực đại lấy trên 6.995 đỉnh. RMS gộp tính trên mọi đỉnh ở cả ba khóa, khác cách tổng hợp riêng đế chân ST107.

| Khóa | Cực đại ST103 | Cực đại thử | RMS ST103 | RMS thử |
|---|---:|---:|---:|---:|
| 23 | 5635 | 6162 | 1452 | 1464 |
| 24 | 8966 | 6655 | 2581 | 1919 |
| 25 | 6922 | 8024 | 1983 | 2324 |
| Cả đoạn | 8966 | 8024 | 2058 | 1935 |

[Hai lưới đo](results.json) có 257 và 513 mẫu từ khóa 22 đến 26. Cả hai đạt [tiêu chí](plan.md) tại 7140fb1. Gốc Muzzle và 5.725 đỉnh không chịu trọng số ba khớp giữ nguyên. Ngoài khoảng mở 23–25, toàn bộ đỉnh trùng gốc. Số đo chỉ phản ánh thay đổi giữa hai bản.

## Tái lập

```sh
d=04-Dev-Plan/qa/ST-22-108
node "$d/measure.mjs" | cmp - "$d/results.json"
node "$d/capture.mjs" "$(mktemp -d)/poses.png"
(cd "$d" && sha256sum -c SHA256SUMS)
```

Các báo cáo Node khớp byte. Lượt đầu so hash giữa Chromium và Node khác ở tư thế nội suy. Giữ kiểm hash bên Node, đối chiếu trực tiếp từng tọa độ giữa hai môi trường với ngưỡng 10⁻⁹ m. [Kết quả](capture.json) trên 10 tư thế lệch tối đa 5,56 × 10⁻¹⁶ m. Không yêu cầu byte ảnh giống nhau trên GPU khác.

Game Studio Agent OWR tuần tự, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md và mã SkinnedMesh.applyBoneTransform. OhMyGame ae46534 kiểm canvas. Catalog 43110 từ chối kết nối, chưa xác minh provider và credit. Không gửi job. Art, runtime và G1 còn mở.

Tiếp theo thử phân bổ điều chỉnh trên ba khóa 23–25, kiểm thêm 22 và 26 để tránh dời chênh lệch ra hai đầu. Giữ điều kiện tiếp đất ST107.
