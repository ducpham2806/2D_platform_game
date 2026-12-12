# ST-22-94 · Tiếp tuyến Jump của Unit-K

**Tiếp tuyến đi ra từ khóa 11 của Thigh.R gần như ngược hướng với chuyển động đo trong Blender.** Trên GLB đã đổi dấu, sau khi bỏ thành phần dọc quaternion, cosin giữa hai hướng là −0,99999999985 ở đầu ra 11 và +0,99999999994 ở đầu vào 12. Góc lệch tại hai đầu đo được là 0° trong độ chính xác phép tính. Đây là so sánh với đạo hàm ước lượng của tư thế đã đánh giá, chưa xác định bước nào tạo ra sai lệch.

## Thử trên bản sao trong bộ nhớ

| Tập đo | Đỉnh lệch lớn nhất trước thử (mm) | Sau thay hai tiếp tuyến (mm) |
|---|---:|---:|
| 5 thời điểm [ST93](../ST-22-93/README.md) | 13,759570 | 0,061666 |
| 7 thời điểm mới | 16,362540 | 0,107476 |

Cả 12 mẫu đều giảm sai số. Trong tập mới, cực đại ban đầu nằm ở 37,5% khoảng, còn cực đại sau thử nằm ở 25%. Mỗi phép đo so 6.995 đỉnh theo 6.832 ID nguồn trên toàn mesh. Hai cột lấy cực đại riêng. Kết quả chưa chứng minh độ chính xác trên cả đường cong hoặc tính liên tục tại hai khóa.

- [Kế hoạch bd7d9b8](plan.md) tách sáu mẫu ước lượng khỏi 12 mẫu kiểm tra. [Blender 4.3.2](source.py) đo tại thời gian thực sau frame_set, khôi phục trạng thái và kiểm SHA nguồn. Vẫn có cảnh báo enum View3DShading khi đọc trạng thái.
- [Three r170](measure.mjs) kiểm SHA bản đổi dấu, căn dấu quaternion theo từng đầu rồi tính đạo hàm đa thức bậc hai một phía. Chỉ ghi 8 thành phần Float32 tại vị trí 140–147 của track sao chép. Giá trị khóa giữ nguyên. Mỗi phép so dùng rig mới. [JSON](results.json) ghi mét, độ, tiếp tuyến theo giây và thời điểm thực.
- [Tự kiểm tra](check.py) tính lại 24 góc bằng đa thức Hermite. Chênh lệch tối đa với Three khoảng 0,00000102°. Năm đối chứng trùng ST93. Hai lượt đầy đủ cho JSON giống từng byte. Đây là kiểm tra số học của tác giả, chưa có review độc lập.

Chạy từ gốc repo với môi trường ST93.

```sh
node 04-Dev-Plan/qa/ST-22-94/measure.mjs | cmp - 04-Dev-Plan/qa/ST-22-94/results.json
python 04-Dev-Plan/qa/ST-22-94/check.py
```

OWR tuần tự. Tra đồ thị Graphify của Game Studio Agent và đối chiếu vai trò technical-artist trong asset-pipeline-lead.md. Kiểm trực tiếp công thức nhân tiếp tuyến với độ dài khoảng và chuẩn hóa quaternion trong GLTFLoader.js của Three. OhMyGame ae46534 xác nhận project, preview và canvas. Catalog cục bộ cổng 43110 từ chối kết nối. Credit review độc lập chưa được xác nhận.

Hai GLB vẫn là bản nháp. Không xuất, ghi nguồn, thay runtime hay duyệt G1. Tiếp theo tách riêng tác động của out11 và in12, đo hai phía của khóa 11–12 trước khi quyết định áp dụng thay đổi lên tệp.
