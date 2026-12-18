# ST-22-106 · Tiếp xúc chân khi Run

**Loại thử nghiệm SLERP 25% trên Shin.R.** Giữ nguyên GLB ST103. Khi qua biên, chân phải đang đặt xuống. Ở khóa 24, đế phải cao 377,19 mm trong khi chân trái ở sát mặt phẳng. Hai thời điểm cần xử lý riêng.

| Số đo | ST103 | Bản thử trong bộ nhớ |
|---|---:|---:|
| Độ sâu lớn nhất dưới Y=0 của chân phải (mm) | 4,537 | 15,951 |
| Độ sâu lớn nhất dưới Y=0 của chân trái (mm) | 4,537 | 4,537 |
| Chênh vận tốc góc Shin.R ở biên (rad/s) | 24,91 | 18,68 |
| Chênh vận tốc góc Shin.R ở khóa 24 (rad/s) | 26,27 | 19,70 |
| Chênh vận tốc đế phải ở biên (mm/s) | 560 | 3.794 |
| Chênh vận tốc đế phải ở khóa 24 (mm/s) | 6.471 | 7.048 |

Độ dịch lớn nhất của chân phải khi điểm thấp nhất của chân gốc có Y ≤ 1 mm là 30,58 mm. Ngay ở khóa 0 chân gốc sát mặt phẳng, bản thử xuống dưới gần 16 mm. Bản thử trượt cả ba tiêu chí [đã chốt](plan.md) tại b1654d1.

## Phạm vi đo

- Theo ST46–47, chọn trọng số Foot ≥ 0,9. Kiểm đầu tiên dừng vì mỗi bên có 302 đỉnh xuất thay vì 300. Thuộc tính nguồn xác nhận 300 ID riêng biệt. Giữ đủ 302 đỉnh, chọn 30 điểm đế thấp nhất trong dải 4 mm ở bind pose.
- [Kết quả](results.json) lấy 2.305 mẫu gồm cả hai đầu, 64 bước mỗi khoảng. Chân phải thấp nhất tại khóa 0,5 và chân trái tại 18,5 trên ST103. Khoảng cách theo hệ tọa độ asset, Y=0 là mặt phẳng tham chiếu. Chưa kết luận về va chạm trong game.
- Đo độ lớn hiệu hai vectơ vận tốc bằng sai phân một phía bậc hai, lấy cực đại trên 30 điểm đế phải. So LoopRepeat với LoopOnce ở năm pha mỗi bản. Kiểm lại vận tốc góc gốc bằng Python ST105. Hai báo cáo cuối trùng byte.

Chạy từ gốc repo với Three r170 và Node 24.

```sh
d=04-Dev-Plan/qa/ST-22-106
node "$d/run.mjs" | cmp - "$d/results.json"
python 04-Dev-Plan/qa/ST-22-105/check.py
(cd "$d" && sha256sum -c SHA256SUMS)
```

Game Studio Agent OWR tuần tự, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md và mã SkinnedMesh.applyBoneTransform. OhMyGame ae46534 kiểm canvas. Catalog 43110 từ chối kết nối, chưa xác minh provider hoặc credit. Không gửi job.

Tiếp theo giữ cố định tư thế tiếp đất và thử chỉnh đồng thời Thigh.R, Shin.R, Foot.R trong pha chân phải trên không quanh khóa 24. Chưa duyệt art, runtime hay G1.
