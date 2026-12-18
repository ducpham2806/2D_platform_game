# ST-22-141 · Nhả chạy rồi chuyển sang Jump hoặc Dash

**Chưa có phương án đạt.** Hệ số 0,25 có ít ca xấu đi nhất, vẫn còn 10/30 ca. Giữ nguyên runtime, GLB và G1.

Theo [kế hoạch](plan.md), mỗi hệ số được đo trên hai rig, năm nhịp nhả và ba clip đích. Dùng tâm các đỉnh giày phải của Kai hiện hành và xương FootR của Unit-K nháp. So từng ca với KaiActor cùng rig và chuỗi clip. Một ca bị tính một lần nếu tăng bước dịch lớn nhất hoặc tăng độ lớn thay đổi vectơ vận tốc lớn nhất trong tám bước sau nhả. Dung sai tương ứng 0,001 mm và 0,001 mm/s.

| Hệ số | Idle | Jump | Dash | Tổng ca xấu đi |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 3 | 5 | 3 | 11 |
| 0,25 | 3 | 5 | 2 | 10 |
| 0,50 | 4 | 5 | 2 | 11 |
| 0,75 | 4 | 6 | 2 | 12 |
| 1 | 4 | 6 | 1 | 11 |

Khi nhả sau một khung rồi Jump, hệ số 0,25 giảm bước dịch giày cực đại của Kai từ 213,86 xuống 150,70 mm. Tuy nhiên, với Unit-K nháp, cả bốn ca Jump sau 2–5 khung Run đều xấu đi. Bước tới tách ảnh hưởng của thời điểm Jump bằng cách thay đổi số khung Idle trước khi ngắt, giữ hệ số 0,25 và đối chứng tuyến tính.

Trong [dữ liệu](results.json), firstWeight là trọng số Run khi nhả, firstTarget là trọng số clip đích ở bước thứ hai. peakSumError đo độ lệch tuyệt đối của tổng trọng số các action đang chạy so với 1. Tổng này đạt 1,607843 trên KaiActor khi Jump hoặc Dash ngắt hòa trộn. Three.js phối trọng số tương đối theo từng thuộc tính trong PropertyMixer. Tổng trên không cho biết biên độ tư thế. Sai số tổng lớn nhất của các bản thử là 1,11 × 10⁻¹⁶.

PrototypeRoom.step tạo được 15 chuỗi clip với đầu vào z = 0,1 rồi nhả. Phép đo tư thế riêng dùng gốc cố định và điều khiển trực tiếp mixer sau khi nhả ở bản thử. Kiểm tra tạm dừng bằng cách bỏ qua cập nhật bản thử tại hai khung đầu. Chưa kiểm tra đổi clip trong lúc tạm dừng, clip bị giữ ở khung cuối, thiết bị nhập hoặc hình ảnh trong phòng chơi.

## Tái lập từ thư mục này

Dùng Node 24 và thư viện game.

```sh
sha256sum -c SHA256SUMS
node --test weights.test.mjs
node run.mjs | cmp - results.json
node run.mjs --require-candidate
```

Lệnh cuối trả mã 1 khi mọi phương án đều trượt. Worker viết hàm trọng số và test. Reviewer độc lập tính lại danh sách ca trượt. Orchestrator chạy lại trùng từng byte. Tra Graphify xuất sẵn, kiểm lại technical-artist trong asset-pipeline-lead, models.ts, room.ts và PropertyMixer.js. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
