# ST-22-118 · Bù hướng bàn chân phải khi chạy

**Chưa tích hợp.** Bù toàn phần giữ hướng bàn chân trong dung sai và giảm chênh vận tốc so với bản xoay hai khớp ST117. Chân phải vẫn chạm sớm hai mẫu và có chênh vận tốc lớn hơn IK ST112. Giữ GLB, runtime và G1.

## Phương pháp

Lấy quaternion thế giới của FootR từ tư thế gốc ở cùng thời điểm. Sau chỉnh ThighR và ShinR như [ST117](../ST-22-117/README.md), nội suy hướng bàn chân về hướng gốc bằng SLERP rồi dùng nghịch đảo hướng thế giới của khớp cha để đổi về hệ cục bộ. Đo lại độ cao chân trước IK. Lưu hướng sau IK trước khi khôi phục tư thế. Không chỉnh ngoài vùng 1/8 khoảng khóa ở mỗi đầu.

## Kết quả

Góc là sai lệch lớn nhất tính bằng microradian so với hướng gốc tại cùng thời điểm. Chênh vận tốc tính bằng mm/s theo công thức dùng mẫu trong ở 2048 bước mỗi khoảng. Cột tiếp đất ghi mẫu đầu tiên của lần chạm cuối vòng trên lưới 4.609 mẫu đánh số từ 0.

| Bản | Góc trước IK | Góc sau IK | Tiếp đất | Tâm cổ chân | Cực đại bàn chân |
|---|---:|---:|---:|---:|---:|
| ST112 | 0 | 3,19 | 4604 | 546 | 613 |
| ST117 hai khớp | 1862,80 | 1862,80 | 4604 | 1474 | 3366 |
| Bù 50% | 931,41 | 931,41 | 4603 | 1468 | 2453 |
| Bù 100% | 0,89 | 3,19 | 4602 | 1466 | 1628 |

Cả hai bản giữ Y thấp nhất 0,01987 mm và gốc Muzzle. Sai số mục tiêu và chiều dài dưới 0,001 mm. Bản bù 100% đạt ngưỡng góc 10 microradian nhưng vẫn có 610 đỉnh tăng chênh vận tốc so với ST112 ở phép đo trên, gồm 95 đỉnh đùi, 213 cẳng chân và 302 bàn chân. [Báo cáo 12 phép đo](results.json) cho thấy cả hai bản đều có đỉnh tăng trên từng phép đo. Chưa đánh giá cảm giác khi chơi. Tiếp theo tách vận tốc tâm cổ chân khỏi phần vận tốc do xoay ở từng đỉnh để tìm nguyên nhân.

## Tái lập

Từ thư mục này với phụ thuộc game đã cài, chạy

```sh
sha256sum -c SHA256SUMS
(cd ../ST-22-113 && sha256sum -c SHA256SUMS)
(cd ../ST-22-117 && sha256sum -c SHA256SUMS)
out=$(mktemp)
node run.mjs > "$out"
cmp results.json "$out"
python3 check.py
```

Hai lượt khớp byte. Đối chứng ST117 đạt. Chế độ --require-eligible với partial và full đều trả mã 1 như dự kiến.

OWR dùng Graphify xuất sẵn và kiểm lại vai trò asset-pipeline-lead với technical-artist trong Game Studio Agent. Đối chiếu Object3D.getWorldQuaternion và Quaternion.slerp trong Three r170. Worker viết kiểm tra Python, Reviewer độc lập đọc mã, Orchestrator thực hiện và kiểm thử bản nháp. OhMyGame ae46534 đạt kiểm tra cục bộ. Catalog 43110 từ chối kết nối, không gửi job.
