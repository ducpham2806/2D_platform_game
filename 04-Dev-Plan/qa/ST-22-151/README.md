# ST-22-151 · Vận tốc giày phải Kai khi bắt đầu Jump

**Ưu tiên kiểm tra bước Idle cuối trước khi chỉnh tốc độ Run trong Jump.** Trong 13 chuỗi Kai vượt ngưỡng ở cả chín mức [ST150](../ST-22-150/README.md), thay riêng vector vận tốc trước Jump bằng số đo KaiActor đưa 11 chuỗi về trong ngưỡng ở cả chín mức. Đây là phép ghép số liệu. Chưa có chuyển động mới được xác minh trong game.

| Vector lấy từ KaiActor | Số chuỗi đạt ở cả 9 mức | Số phép đạt trên 117 |
| --- | --- | --- |
| Không thay | 0 | 0 |
| Bước cuối trước Jump | 11 | 99 |
| Bước Jump đầu | 1 | 9 |

Chuỗi chạy 5 khung rồi đứng 4 khung chỉ đạt khi thay vector bước Jump đầu. Chuỗi chạy 4 khung rồi đứng 4 khung vẫn trượt cả hai cách.

## Tư thế và trọng số

- Với mức giảm tốc bằng 0, khoảng cách giữa tâm giày của bản thử và KaiActor ở cuối Idle là 15,026–105,503 mm. Sau bước Jump đầu, khoảng cách là 17,190–80,943 mm. Tâm giày chỉ đại diện cho một phần tư thế.
- Ở 9/13 chuỗi có 2–4 khung Idle, tổng trọng số hiệu dụng thô của KaiActor ở bước Jump đầu vượt 1 do Run còn trọng số khi Idle và Jump đã cộng thành 1. Bản thử luôn có tổng bằng 1. Trọng số Jump hai bên bằng nhau trong sai số 0,000001.
- Trong models.ts, KaiActor chỉ gọi fadeOut cho clip hiện tại khi đổi clip. Three.js PropertyMixer.accumulate phối hợp theo tỷ lệ với tổng tích lũy cho từng thuộc tính. Tổng thô vượt 1 chưa chứng minh lỗi hình ảnh hay nguyên nhân của chênh lệch.

## Phép đo

Dùng ba vị trí tâm Boot001 liên tiếp ở 60 Hz, gốc cố định. Lấy chuẩn hiệu hai vector vận tốc (mm/s), so với đỉnh của KaiActor trong tám bước Jump cùng chuỗi cộng 0,001 mm/s. Chỉ xét tiêu chí này ở khung đầu. Trong [dữ liệu](results.json), incomingGap và outgoingGap so hai vector tại mức giảm tốc 0. Các trường passWithLive đếm cả chín mức.

Worker viết phép tính và test. Orchestrator đo hai lượt. Reviewer độc lập kiểm 13 chuỗi và 117 phép thử. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead và mã nguồn. Kiểm tra WhiteTowerAI/ohmygame ae46534 cục bộ đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại từ thư mục này khi đã cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test *.test.mjs
node run.mjs | cmp - results.json
```

Tiếp theo thử giữ nguyên quá trình nhả Run của KaiActor đến hết Idle, chỉ thay cách chuyển trọng số lúc nhảy. Đo lại toàn bộ hai cửa sổ trên Kai và Unit-K nháp. Giữ nguyên GLB, runtime và G1.
