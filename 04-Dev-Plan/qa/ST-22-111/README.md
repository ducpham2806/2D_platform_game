# ST-22-111 · Thử nâng bàn chân trong Run

**Loại bản thử.** Nâng trực tiếp từng Foot sau AnimationMixer giữ thời điểm tiếp đất và hết xuyên tại các mẫu. Đổi lại, khoảng cách cục bộ từ gối đến cổ chân thay đổi tới 4,43 mm và chân phải giật mạnh hơn ở điểm nối. GLB ST103, runtime và G1 giữ nguyên.

## Độ sâu và pha chống chân

[Đối chứng ST110](../ST-22-110/results.json) phát lại ST109 trong bộ nhớ. Mỗi chân lấy 302 đỉnh có trọng số ≥ 0,9. Tính mức nâng lớn nhất cần thiết để từng đỉnh đạt Y ≥ 0,01 mm sau khi nhân trọng số. Chuyển vị trí mới về hệ của xương cha rồi đo lại mọi đỉnh. Khôi phục vị trí trước mẫu sau.

Trên 4.609 mẫu đánh số từ 0, cả hai chân xuyên sâu nhất 4,54 mm. Chân phải đạt cực trị tại mẫu 64, chân trái tại 2368, tương ứng khóa 0,5 và 18,5. Với điều kiện Y < 0 nghiêm ngặt, chân trái xuyên ở mẫu 2304–3712, chân phải ở 0–639, 641–1408 và 4608. Các mẫu sát 0 nhạy với làm tròn.

Bản thử nâng tối đa 4,55 mm. Y nhỏ nhất toàn thân đạt khoảng 0,01 mm. Cả hai lưới giữ tập mẫu tiếp đất Y ≤ 1 mm, gốc Muzzle và XZ. Sai số dịch so với dự đoán theo trọng số dưới 1e-6 mm trên 6.995 đỉnh.

## Biên vòng lặp

So hiệu vectơ vận tốc hai phía bằng sai phân một phía bậc hai tại đầu và cuối Run. Bảng ghi cực đại theo nhóm đỉnh, đơn vị mm/s. Lưới 64 dùng mẫu chẵn của lưới 128.

| Bước mỗi khoảng | Toàn thân trước và sau | Trái trước và sau | Phải trước | Phải sau |
|---:|---:|---:|---:|---:|
| 64 | 4685,10 | 1143,38 | 615,24 | 1549,16 |
| 128 | 4685,02 | 1143,57 | 616,65 | 1492,04 |

Chênh vị trí đầu và cuối giảm từ 0,000300 xuống 0,000281 mm. Tuy vậy, 302 đỉnh chịu ảnh hưởng tăng chênh vận tốc hơn 1e-6 mm/s ở cả hai lưới. Mức tăng lớn nhất trên cùng một đỉnh là 899,38 mm/s ở lưới 128. Đây là số đo rời rạc. Chưa đánh giá hình ảnh hoặc độ trượt chân. Tiếp theo thử IK hai khớp với mục tiêu nâng trơn qua biên.

## Tái lập và review

Từ thư mục này sau khi cài phụ thuộc game, chạy

```sh
sha256sum -c SHA256SUMS
out=$(mktemp)
node run.mjs > "$out"
cmp "$out" results.json
python3 check.py
```

OWR dùng Graphify đã xuất và kiểm lại vai trò asset-pipeline-lead với technical-artist trong Game Studio Agent. Đối chiếu Object3D.worldToLocal của Three r170. Orchestrator triển khai phép thử, Worker viết kiểm tra Python, Reviewer độc lập đọc mã và cảnh báo về cực đại toàn thân. Đã bổ sung đo theo đỉnh và kiểm tra hồi quy chân phải sau review. Python kiểm báo cáo, không tính lại skinning. OhMyGame ae46534 kiểm cục bộ, catalog 43110 từ chối kết nối. Không gửi job.
