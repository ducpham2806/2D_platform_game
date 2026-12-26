# ST-22-144 · Chuyển trọng số Run sang Idle khi nhảy

**Giữ nguyên runtime và GLB.** Ở a = 0, b = 1, số ca trượt của Kai vẫn là 22/30. Đỉnh dịch chuyển một bước trong đoạn Jump trên 30 ca Kai tăng từ 182,695 lên 190,787 mm. Unit-K bản nháp giảm từ 10 xuống 5 ca trượt. Sau hai khung Idle, chỉ Unit-K chạy bốn khung trở về trong ngưỡng.

## Kết quả

| a nhả Run | b chuyển sang Idle | Trượt sau 2 khung Idle / 10 | Trượt tổng / 60 | Hết trượt | Mới trượt |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 8 | 32 | 0 | 0 |
| 0 | 0,25 | 8 | 31 | 1 | 0 |
| 0 | 0,5 | 8 | 31 | 1 | 0 |
| 0 | 1 | 7 | 27 | 5 | 0 |
| 0,25 | 0 | 8 | 32 | 0 | 0 |
| 0,25 | 0,25 | 8 | 31 | 1 | 0 |
| 0,25 | 0,5 | 7 | 30 | 2 | 0 |
| 0,25 | 1 | 7 | 28 | 5 | 1 |

Ca mới trượt là Kai chạy bốn khung rồi đứng một khung. Số ca trượt không phản ánh hết mức thay đổi bên trong mỗi ca. Với a = 0, b = 1, một ca Kai tăng đỉnh dịch chuyển tới 11,516 mm so với b = 0.

## Cách đo và giới hạn

Giữ pha Idle và dùng đối chứng thủ công keep của [ST143](../ST-22-143/README.md). Tại mỗi bước Jump có trọng số J, chuyển b × J × trọng số Run của đối chứng sang Idle. Giữ nguyên lịch Jump 85 ms. So với KaiActor, tính trượt khi đỉnh dịch chuyển hoặc biến thiên vận tốc tăng quá 0,001 mm hoặc 0,001 mm/s trong tám khung Jump hoặc toàn đoạn từ lúc nhả. Hai cột cuối so với b = 0 cùng a. Xem [dữ liệu từng ca](results.json).

Đo tại gốc cố định ở 60 Hz trên giày phải Kai và điểm FootR của Unit-K. Chuỗi đầu vào được kiểm riêng. Chưa xác minh cảm giác khi chơi hoặc thay đổi G1. Tiếp theo xác định khung nào tạo đỉnh dịch chuyển trên Kai và tách ảnh hưởng của tư thế đầu Jump.

Worker viết chuyển trọng số và test. Orchestrator chạy phép đo. Reviewer độc lập đối chiếu đủ 120 dòng b = 0 với ST143. Đã tra Graphify xuất sẵn và kiểm lại vai trò asset-pipeline-lead của Game Studio Agent cùng mã KaiActor. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại trong thư mục này với phụ thuộc game đã cài

```sh
sha256sum -c SHA256SUMS
node --test transfer.test.mjs
node run.mjs | cmp - results.json
node run.mjs --require-candidate > /dev/null
```

Lệnh cuối trả mã 1 vì cả tám tổ hợp còn ca trượt.
