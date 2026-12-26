# ST-22-142 · Thời điểm Jump sau nhả Run

**Hai hệ số cùng trượt 32/60 ca.** Không thay đổi thời điểm nhận đầu vào, runtime, GLB hay G1. Đây là thử nghiệm ngoại tuyến ở 60 Hz, gốc nhân vật cố định. Chưa đánh giá độ giật bằng mắt.

Theo [kế hoạch](plan.md), mỗi hàng gồm năm thời lượng Run từ 1 đến 5 khung trên hai rig. So từng bản thử với KaiActor ở cùng nhịp nhập. Mỗi ca tính một lần trong từng cột nếu tăng bước dịch lớn nhất trên 0,001 mm hoặc tăng độ lớn thay đổi vectơ vận tốc cực đại trên 0,001 mm/s so với đối chứng.

| Khung Idle | Tám bước Jump, a=0 | Tám bước Jump, a=0,25 | Toàn đoạn, a=0 | Toàn đoạn, a=0,25 |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 5 | 5 | 5 | 5 |
| 2 | 8 | 8 | 6 | 7 |
| 3 | 7 | 7 | 5 | 5 |
| 4 | 5 | 5 | 3 | 3 |
| 5 | 5 | 5 | 3 | 3 |
| 6 | 2 | 2 | 1 | 1 |

Đo toàn đoạn có thể che sai khác lúc nhảy nếu bước nhả chạy đã lớn hơn. Cả hai phương án trượt cùng 22 ca trên giày Kai hiện hành và 10 ca trên cổ chân Unit-K nháp khi xét riêng Jump. Đã kiểm lại số đo tám bước từ lúc nhả của ST141 ở một khung Idle.

## Hai ca còn trượt sau sáu khung Idle

Trọng số Run đều đã về 0. Thay đổi vận tốc đầu tiên vẫn dùng bước giữa hai khung Idle cuối. Trường laterPeakChange trong [dữ liệu](results.json) chỉ xét các bước Jump thứ hai đến thứ tám.

- Kai giữ Run một khung. Với a=0,25, chênh vận tốc đầu tiên tăng từ 8.319,91 lên 8.360,37 mm/s. Cực đại bảy bước sau giảm từ 7.076,43 xuống 6.906,07 mm/s.
- Unit-K giữ Run ba khung. Cực đại bảy bước sau tăng khoảng 0,00638 mm/s ở cả hai hệ số. Đồng hồ Idle trước Jump là 0,65 giây ở bản thử và 0,10 giây ở đối chứng. Chưa xác định quan hệ nhân quả hay ý nghĩa thị giác.

Tiếp theo thử đối chứng đặt lại pha Idle khi nhả, giữ nguyên hai hệ số và thời điểm Jump để tách ảnh hưởng của pha.

## Tái lập từ thư mục này

Dùng Node 24 và thư viện game.

```sh
sha256sum -c SHA256SUMS
node --test windows.test.mjs
node run.mjs | cmp - results.json
node run.mjs --require-candidate
```

Lệnh cuối trả mã 1 khi cả hai phương án trượt. PrototypeRoom.step xác nhận riêng 30 chuỗi clip. Phép đo tư thế dùng mixer trực tiếp ở bản thử, khi tạm dừng chỉ bỏ qua cập nhật. Worker viết phép đo hai khoảng, Reviewer độc lập kiểm lại các ca trượt. Orchestrator đo thêm bảy bước sau và chạy lại trùng từng byte. Tra Graphify xuất sẵn, kiểm lại technical-artist trong asset-pipeline-lead, models.ts và room.ts. WhiteTowerAI/ohmygame ae46534 đạt studio:check. Catalog cổng 43110 từ chối kết nối. Không gửi job.
