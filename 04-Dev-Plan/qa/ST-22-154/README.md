# ST-22-154 · Khi nào Kai thoát Jump?

**Cả 600 chuỗi thả phím hoặc di chuyển đều giữ Jump ngay sau lệnh.** Trong phạm vi thử, không tái hiện được chuyển thẳng sang Idle hoặc Run từng ép ở [ST153](../ST-22-153/README.md), kể cả 260 ca vượt ngưỡng chuyển động. Giữ các ca đó làm kiểm tra sức chịu đựng của bộ hòa trộn. Ưu tiên đo Jump → Shoot và Jump → Dash.

| Lệnh một bước sau 1–5 bước Jump | Số chuỗi | Clip ngay sau lệnh | Diễn biến tiếp theo |
| --- | ---: | --- | --- |
| Thả phím | 300 | Jump | Fall → Land → Idle |
| Di chuyển x = 1 | 300 | Jump | Fall → Land → Idle |
| Bắn | 300 | Shoot | Jump → Fall → Land → Idle |
| Lướt | 300 | Dash | Jump → Fall → rơi khỏi sàn |
| Bắn và lướt | 300 | Dash | Vẫn bắn một phát, sau đó Jump → Fall → rơi khỏi sàn |

Tính bước cất chân là 1. Nếu chỉ thả phím hoặc di chuyển một bước, Fall bắt đầu ở bước 30, Land ở 58 và Idle ở 68. Trong room.ts, Dash và Shoot được ưu tiên trước trạng thái trên không. Khi đang bay, dấu của vận tốc dọc chọn Jump hoặc Fall. Lúc tiếp đất, Land được ưu tiên trước Run và Idle.

## Phạm vi xác minh

- Chạy PrototypeRoom.step và KaiActor.update ở 60 Hz trên Kai hiện tại và Unit-K nháp. Khởi đầu ở điểm sinh, đứng 30 bước, đi z = 0,1 trong 1–5 bước rồi thả 1–6 bước trước khi nhảy. Không gán trực tiếp vị trí hoặc trạng thái trên không. Thả hết lệnh sau xung thử. Lướt theo hướng +z ở vị trí này đưa nhân vật ra khỏi bục. Kết quả không bao quát hướng khác, giữ phím liên tục hay các phòng khác.
- Hai GLB khớp clip, thời điểm chuyển và trọng số clip ngay sau lệnh. Trong [dữ liệu](results.json), fallOut đánh dấu bộ đếm rơi tăng, không phải clip. Chưa đánh giá hình ảnh hoặc độ mượt. Giữ nguyên runtime, GLB và G1.
- Worker bổ sung [6 test Vitest](../../../game/tests/prototype3d-jump-exit.test.ts). Orchestrator chạy hai lượt và kiểm dữ liệu. Reviewer độc lập xác nhận 1.500 chuỗi. Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead và mã PrototypeRoom, KaiActor. Kiểm tra cục bộ WhiteTowerAI/ohmygame ae46534 đạt. Cổng 43110 từ chối kết nối, không gửi job.

## Chạy lại từ thư mục này khi đã cài phụ thuộc game

```sh
sha256sum -c SHA256SUMS
node --test results.test.mjs
node run.mjs | cmp - results.json
```
