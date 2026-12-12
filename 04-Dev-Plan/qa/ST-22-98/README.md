# ST-22-98 · Jump Thigh.R trên toàn clip

**Chỉ bốn khóa 8–11 cần thử sửa theo tiêu chí đã chốt.** Trong bản sao của kênh quay, dùng cùng tiếp tuyến vào và ra tại từng khóa này giảm sai số góc cục bộ lớn nhất từ 1,207398° xuống 0,008808° trên 140 mẫu. Cả 25 mẫu thuộc năm khoảng bị tác động đều cải thiện. Các góc tại 115 mẫu còn lại giống hệt trước thử. Không ghi GLB hoặc thay runtime.

| Khoảng | Sai số lớn nhất bản đổi dấu ST91 | Sau thử |
|---|---:|---:|
| 7–8 | 0,750302° | 0,001185° |
| 8–9 | 1,001923° | 0,000061° |
| 9–10 | 0,703587° | 0,000072° |
| 10–11 | 0,890419° | 0,000085° |
| 11–12 | 1,207398° | 0,003209° |

Mỗi khoảng đo tại 13%, 29%, 50%, 73% và 89% thời lượng. Cực đại sau thử trên toàn clip nằm ở 73% khoảng 2–3, ngoài vùng chỉnh sửa. Độ nhảy vận tốc góc lý thuyết tại bốn khóa đã chỉnh bằng 0. Tại 23 khóa trong còn lại, độ nhảy giữ nguyên, tối đa 0,000008731 rad/s. Đây là số đo kênh quay cục bộ, chưa xác minh biến dạng toàn mesh hay chuyển động trong game.

## Đối chiếu với Blender

- [Kế hoạch 2a3677d](plan.md) tách 197 thời điểm đo khóa và ước lượng đạo hàm khỏi 140 thời điểm đánh giá. [Blender 4.3.2](source.py) khôi phục trạng thái và kiểm SHA nguồn. Vẫn có cảnh báo enum View3DShading.
- [Three r170](measure.mjs) so 29 bộ giá trị và tiếp tuyến giữa hai GLB ST91. Các khóa 1–11 đã đổi dấu. Trong 56 phía được sử dụng, 44 cùng hướng, 8 ngược hướng ở khóa 8–11 và 4 không phân loại vì độ lớn quá nhỏ (đầu ra 0, hai phía 27, đầu vào 28). Không thể dựa vào việc đổi dấu để kết luận hướng tiếp tuyến sai.
- Ở bốn khóa đủ điều kiện, dùng trung bình đạo hàm hai phía bước 2% theo [ST96](../ST-22-96/README.md). Thời điểm và giá trị mọi khóa giữ nguyên. [JSON](results.json) lưu mẫu nguồn, cosin, sai số góc theo độ, chênh lệch vận tốc theo rad/s và mảng Float32 của kênh thử để kiểm tiếp.
- [Python](check.py) đọc GLB trực tiếp, đối chiếu 280 góc bằng Hermite với chênh lệch tối đa 0,00000242°, kiểm 54 độ nhảy bằng tích quaternion và xác nhận phạm vi thay đổi. Hai lượt đầy đủ cho JSON giống từng byte.

Chạy từ gốc repo trong môi trường ST97.

```sh
node 04-Dev-Plan/qa/ST-22-98/measure.mjs | cmp - 04-Dev-Plan/qa/ST-22-98/results.json
python 04-Dev-Plan/qa/ST-22-98/check.py
```

OWR tuần tự, tác giả tự review. Tra đồ thị Graphify của Game Studio Agent 4bb7c55 và đối chiếu vai trò technical-artist trong asset-pipeline-lead.md. Kiểm công thức nội suy và chuẩn hóa trong GLTFLoader.js. OhMyGame ae46534 xác nhận project, preview và canvas. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.

## Tiếp theo

Giữ cố định trialValues và kiểm sai số đỉnh toàn mesh cùng vị trí Muzzle trên các thời điểm mới ở khoảng 7–12 và hai khoảng kề. Kiểm cả các mẫu hồi quy ST92–97 trước khi quyết định tạo GLB nháp mới. Hai GLB hiện tại vẫn là bản nháp, G1 mở.
