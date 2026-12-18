# ST-22-107 · Run ở pha chân phải trên không

**Giữ thông số phối hợp để đánh giá tiếp.** Thử trên bản sao trong bộ nhớ, chưa cập nhật GLB. Chỉ thay ba quaternion Thigh.R, Shin.R và Foot.R ở khóa 24 (đếm từ 0) theo [kế hoạch](plan.md) đã chốt tại 266c6a4.

## Độ chênh vận tốc đế phải

Mỗi khóa lấy độ lớn lớn nhất của hiệu hai vectơ vận tốc hai phía trên 30 điểm đế, đơn vị mm/s. RMS tính trên ba giá trị này.

| Bản thử | Khóa 23 | Khóa 24 | Khóa 25 | RMS |
|---|---:|---:|---:|---:|
| ST103 | 5516 | 6471 | 4197 | 5475 |
| Chỉ đùi | 6125 | 5341 | 5379 | 5627 |
| Chỉ cẳng chân | 5644 | 7048 | 4223 | 5755 |
| Chỉ bàn chân | 5596 | 6224 | 4510 | 5489 |
| Phối hợp | 6065 | 4762 | 5210 | 5373 |

Bản phối hợp giảm 26,4% ở khóa 24 nhưng tăng 10,0% ở khóa 23 và 24,1% ở khóa 25. Cực đại trên ba khóa giảm 6,3% và chuyển sang khóa 23. RMS giảm 1,9%. Chênh vận tốc góc Shin.R tại khóa 24 giảm từ 26,27 xuống 19,70 rad/s.

Chân trái và cả hai chân ngoài khoảng mở 23–25 trùng gốc. Chân phải dịch tối đa 14,10 mm trong pha trên không và 0 mm khi điểm thấp nhất của chân gốc có Y ≤ 1 mm. Độ xuyên mặt phẳng có sẵn 4,54 mm vẫn còn. Mặt phẳng Y=0 thuộc hệ tọa độ asset.

## Kiểm tra

[Lưới 2.305 mẫu](results.json) tái lập đúng nền ST106. [Lưới 4.609 mẫu](dense.json) cho cùng kết luận với cực đại phối hợp 6065,13 mm/s. Python kiểm lại các quaternion từ byte GLB bằng hai lần chia đôi cung và tính lại cực đại, RMS. Hai lượt lưới chuẩn khớp byte.

```sh
d=04-Dev-Plan/qa/ST-22-107
node "$d/run.mjs" | cmp - "$d/results.json"
node "$d/run.mjs" --dense | cmp - "$d/dense.json"
python "$d/check.py"
```

OWR tuần tự theo Game Studio Agent, tự review. Đã đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md và mã SkinnedMesh.applyBoneTransform. OhMyGame ae46534 kiểm canvas. Catalog 43110 từ chối kết nối, chưa xác minh provider và credit. Không gửi job.

Tiếp theo so ảnh và chuyển động toàn thân quanh 23–25 với ST103, đặc biệt khóa 23 và 25. Chưa duyệt art, runtime hay G1.
