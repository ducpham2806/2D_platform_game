# ST-22-158 · Từ lướt trên không về nhảy

Trong cả 300 cặp, Dash kết thúc sau bước 12. Jump được chọn từ bước 13 và đạt toàn bộ trọng số ở bước 18. Trong sáu bước này, dịch chuyển chân phải và biến thiên vận tốc đều cao hơn khi tiếp tục nhảy cùng tiền tố. Đây là chênh lệch giữa hai động tác, chưa đủ kết luận lỗi hình ảnh.

| Bước từ lệnh Dash | Trọng số Jump | Kai, mm/bước | Unit-K nháp, mm/bước |
| --- | ---: | ---: | ---: |
| 13 | 19,6% | 216,0 | 75,8 |
| 14 | 39,2% | 214,3 | 23,0 |
| 15 | 58,8% | 209,8 | 40,0 |
| 16 | 78,4% | 205,7 | 36,2 |
| 17 | 98,0% | 199,7 | 48,9 |
| 18 | 100% | 18,3 | 39,6 |

Các giá trị đã làm tròn. Trên Kai, chân giảm mạnh quãng đường ở bước 18 khi kết thúc hòa trộn. Unit-K dùng mốc FootR, còn Kai dùng tâm các đỉnh Boot001 sau biến dạng. Chỉ so với đối chứng cùng rig. Bước tiếp theo là thử đường cong hòa trộn mềm ở hai đầu riêng cho Dash → Jump trong QA, kiểm lại cả sáu bước và thời điểm trở về toàn bộ trọng số Jump trước khi cân nhắc sửa game.

## Cách đo

Từ thư mục này với Node 24 và phụ thuộc game đã cài, chạy `node run.mjs > replay.json`, `cmp replay.json results.json` và `node --test results.test.mjs`. Dùng `sha256sum -c SHA256SUMS` để kiểm tệp lưu.

- Phát lại [300 tiền tố ST155](../ST-22-155/README.md) bằng PrototypeRoom và KaiActor tại 60 Hz. Sau 30 bước đứng, chạy 1–5 bước, đứng 1–6 bước, nhảy 1–5 bước. Bước 1 nhấn Dash một lần hoặc thả phím. Giữ nguyên GLB, runtime và G1.
- [Dữ liệu](results.json) ghi bước 12–18 trong hệ tọa độ nhân vật. mm là độ dài dịch chuyển, dv là độ lớn hiệu hai vector vận tốc liên tiếp theo mm/s. Mỗi dòng summary ghi khoảng nhỏ nhất đến lớn nhất ở nhánh Dash và số cặp vượt đối chứng hơn 0,001 theo từng đơn vị.
- Worker viết kiểm thử, phát hiện Dash chưa chạy có trọng số mặc định 1. Orchestrator sửa phép đo để chỉ ghi trọng số Dash khi action được lên lịch. Reviewer độc lập tính lại 12 dòng tổng hợp và đối chiếu 14 mẫu với [ST157](../ST-22-157/README.md).
- Đối chiếu Graphify xuất sẵn với vai trò asset-pipeline-lead của Game Studio Agent và kiểm logic chọn clip cùng khoảng hòa trộn 85 ms trong mã nguồn. WhiteTowerAI/ohmygame ae46534 đạt studio:check cục bộ. Daemon 43110 từ chối kết nối, không gửi job.
