# ST-22-109 · Phân bổ chuyển động Run ở khóa 23–25

**Đề xuất thử tiếp tỷ lệ 12,5% / 25% / 12,5%.** Chỉ thay ba quaternion mỗi khóa trên bản sao Run trong bộ nhớ. Đích SLERP là trung điểm hai khóa kề của bản gốc. GLB ST103, runtime và G1 giữ nguyên.

## Chênh vận tốc tại năm khóa

Số đo mm/s ở 128 bước mỗi khoảng. Cực đại và RMS gộp qua năm khóa 22–26, trên 6.995 đỉnh toàn thân hoặc 30 điểm đế phải. Cột cuối là độ dịch đỉnh lớn nhất so với ST103, tính bằng mm.

| Tỷ lệ (%) | Toàn thân max | RMS | Đế max | RMS | Dịch |
|---|---:|---:|---:|---:|---:|
| ST103 | 8966 | 1825 | 6471 | 4179 | 0 |
| ST107 · 0/25/0 | 8024 | 1742 | 6065 | 4112 | 19,19 |
| 12,5/25/12,5 | 7678 | 1706 | 5314 | 4000 | 19,19 |
| 25/25/25 | 7865 | 1686 | 5579 | 3940 | 19,19 |
| 25/50/25 | 7865 | 1638 | 5135 | 3910 | 38,36 |

Cả ba bản thử đạt [tiêu chí](plan.md) trên hai lưới. Hai bản đầu đồng hạng về độ dịch. Sau khi đo, dùng cực đại toàn thân thấp hơn để phân hạng. Bản 25/25/25 có RMS thấp hơn, còn bản được chọn có cực đại thấp hơn ở cả hai nhóm.

| Khóa | Toàn thân ST103 → thử | Đế phải ST103 → thử |
|---|---:|---:|
| 22 | 7491 → 7678 | 3283 → 3588 |
| 23 | 5635 → 5397 | 5516 → 5314 |
| 24 | 8966 → 6919 | 6471 → 5156 |
| 25 | 6922 → 7136 | 4197 → 4658 |
| 26 | 3221 → 3657 | 2541 → 2847 |

So với ST107, hai cực đại giảm 4,3% và 12,4%. Chênh vận tốc tăng tại 22 và 26 ở cả hai nhóm, tại 24 ở đế và toàn thân. Cần xem chuyển động ở hai đầu trước khi áp dụng.

## Kiểm tra

[Lưới đo và thông số](results.json) dùng 769 thời điểm từ khóa 21 đến 27 cho mỗi bản. Lưới 64 dùng tập con của lưới 128. Mọi đỉnh ngoài khoảng mở 22–26, chân trái và gốc Muzzle giữ nguyên ở các mẫu đo. Chân phải luôn cao hơn 312 mm trong đoạn này. Những đoạn tiếp đất nằm ngoài phạm vi nội suy của các khóa sửa. Độ xuyên sàn cũ chưa được xử lý.

```sh
d=04-Dev-Plan/qa/ST-22-109
node "$d/run.mjs" | cmp - "$d/results.json"
python "$d/check.py"
(cd "$d" && sha256sum -c SHA256SUMS)
```

Các lượt Node trùng byte. Python so lại với đối chứng ST107–108 và tính lại chỉ số, thứ hạng. OWR tuần tự, tự review. Đối chiếu Graphify xuất sẵn với asset-pipeline-lead.md của Game Studio Agent và mã SkinnedMesh.applyBoneTransform. OhMyGame ae46534 kiểm canvas. Catalog 43110 từ chối kết nối, chưa xác minh provider hoặc credit. Không gửi job.

Tiếp theo phát lại cả chu kỳ Run với thông số đã chọn, kiểm tiếp đất và so hình ảnh ở khóa 22–26. Chưa duyệt art hay runtime.
