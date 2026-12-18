# ST-22-135 · Kiểm tra toàn vòng Run theo hướng ST134

**Bước 10,24 giảm mức tăng cực đại từ 80,57 xuống 52,22 mm/s. Cả 12 phép đo vẫn chặn tích hợp.** Chỉ thử GLB nháp trong bộ nhớ, chưa đánh giá bằng mắt. Giữ nguyên runtime và G1.

Theo [kế hoạch](plan.md), thử 12 bước dương từ 0,01 đến 20,48 theo hướng ST134. Mỗi lượt là một đỉnh trong một phép đo. Ngưỡng là mức tăng độ lớn chênh vận tốc đầu và cuối vòng trên 1e-6 mm/s so với ST112. Cả 12 bước giảm toàn bộ 2.551 lượt cũ trên 1e-6 mm/s so với ST128. Bước cuối tạo thêm 12 lượt vượt ngưỡng nên bị loại.

| Bước | Lượt còn vượt | Lượt mới | Cực đại vượt ST112 (mm/s) | Chênh vận tốc cổ chân phải ở 2.048 bước, mẫu trong (mm/s) |
| --- | ---: | ---: | ---: | ---: |
| 0 (ST128) | 2.551 | 0 | 80,57 | 469,42 |
| 5,12 | 2.535 | 0 | 66,40 | 482,66 |
| 10,24 | 2.535 | 0 | 52,22 | 495,96 |
| 20,48 | 2.515 | 12 | 23,86 | 522,72 |

Bước 10,24 tương ứng trọng số đùi 14,3397024% và cẳng chân 14,1788896%. Cả 12 phép đo cổ chân đều xấu hơn ST128 nhưng vẫn tốt hơn ST112 (545,61 mm/s ở 2.048 bước, mẫu trong). Giảm trọng số dần về 0 sẽ làm mất tác dụng chỉnh cổ chân. Tiếp theo thử thay đổi thời lượng hiệu chỉnh ở hai đầu vòng, so đồng thời với ST128 về cổ chân và số lượt vượt.

Trên 4.609 mẫu, cả hai chân giữ cửa sổ tiếp đất 1 mm, Y nhỏ nhất 0,01987 mm. Độ dịch ngang lớn nhất khi tiếp đất so với ST112 giảm từ 0,01346 xuống 0,00875 mm. Muzzle giữ nguyên. Các cận gộp của hai bản đạt, gồm sai số mục tiêu 0,000207 mm và độ dài xương 0,000102 mm.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node --test select.test.mjs
node run.mjs | cmp - results.json
node cycle.mjs | cmp - cycle.json
node cycle.mjs --require-eligible
```

Lệnh cuối trả mã 1 khi còn đỉnh vượt. Worker viết bộ chọn bước, Orchestrator đo và kiểm tra toàn vòng, Reviewer độc lập rà mã. Tra Graphify xuất sẵn, kiểm lại technical-artist trong asset-pipeline-lead và thứ tự ThighR, ShinR trong ST126. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
