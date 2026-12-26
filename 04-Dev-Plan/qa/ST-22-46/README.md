# ST-22-46 · Thư viện clip Unit-K phục hồi

**Trạng thái: DRAFT, đã qua review độc lập tính nguyên vẹn nguồn.** Chất lượng animation và gameplay còn chờ. Các audit tự kiểm ban đầu giữ nguyên để truy nguồn; review mới được lưu riêng bên dưới.

[Gói nguồn và lệnh tái lập](../../../05-Assets/prototype-3d/review/kai-unit-k/motion-library-draft/README.md) giữ tám tên clip gốc trên mesh rig-v1, không thay model runtime. Thiếu Fall/Land/Shoot theo loader game; chưa có model/rig/animation Tripo mới.

## Bằng chứng

- Assembler xác nhận 13 joints và inverse-bind bằng nhau, hierarchy theo tên khớp, sai số TRS trong giới hạn. Không import mesh của bốn file clip khác.
- Loader audit: 312 track giữ nguyên times/values/interpolation; 454 mẫu ma trận xương và socket so với từng nguồn. Sai số matrix 0, socket tối đa khoảng 3,34×10⁻⁸ m.
- Ba fixture scratch có bind, TRS hoặc joint name sai đều bị từ chối trước khi xuất. Fixture chỉ sửa bản sao trong scratch.
- [16 mẫu WebGL](webgl/report.json), active/end của tám clip: PASS, không lỗi JavaScript/tải tài nguyên. Đã xem ảnh Run, Dash, AirLand. Không suy ra loop/foot-contact/blend hoặc chất lượng gameplay từ các mẫu này.
- 890 test/77 file, lint, format, build, docs-check đạt; mã gameplay và GLB runtime giữ nguyên. Canvas kiểm qua validator native/MCP.
- [Trạng thái provider](provider-status.json): catalog local được đọc lại, không có model 3D khả dụng; không gửi generation hay balance request.

Lệnh dựng lại ảnh, dùng toolchain Vite/Three.js/Playwright và Chromium đã có:

```sh
node 04-Dev-Plan/qa/ST-22-46/render-motion.mjs /path/to/repo/game /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/motion-library-draft/Unit-K-Motion-Library-draft.glb /path/to/output
```

## Review độc lập và sửa guard

[Reviewer](independent/review-report.json) dùng script riêng [review-motion.mjs](independent/review-motion.mjs), đối chiếu 442 mẫu gồm key và trung điểm nội suy: 3.019.744 đỉnh sau skinning, sai số vị trí 0. Joint hierarchy, inverse-bind, topology/winding và skin weights khớp. Vertex/index có thể được exporter sắp khác, nên kiểm theo vị trí/weight tương ứng và tam giác hình học, không dựa vào thứ tự raw.

Reviewer tìm ra assembler chưa chặn channel trùng node/path. Đã thêm guard `animation.channels.length === keys.size`. [Regression độc lập](independent/independent-fixtures.json) xác nhận missing-channel, changed-bind, changed-hierarchy, changed-default và duplicate-channel đều bị từ chối trước khi xuất; nguồn sạch dựng lại đúng SHA cũ. [Dấu vân tay script và phạm vi](review-scope.json).

```sh
node 04-Dev-Plan/qa/ST-22-46/independent/review-motion.mjs /path/to/repo /path/to/library.glb /path/to/report.json
python3 04-Dev-Plan/qa/ST-22-46/independent/negative-fixtures.py /path/to/repo /path/to/scratch-outside-repo
```

## Loop, đầu/cuối chuyển clip và đế chân

[Số đo](motion-quality.json) và [CSV 60 Hz](unit-k-motion-quality.csv) dùng root nguồn, mặt phẳng tham chiếu Y=0, chưa áp chuyển động world hoặc blending. Endpoint Idle trùng; Run có max vertex gap khoảng 3,49×10⁻⁷ m. Năm cặp Dash→DashToIdle→Idle và Dash→DashToFall→AirLand→Idle trùng vị trí đỉnh tại endpoint. Điều này chưa chứng minh liên tục vận tốc, blend hoặc cảm giác chơi.

Hai điểm cần duyệt được xác nhận lại trên **GLB nguồn**, không do đóng gói:

| Clip, phía chân | Thời điểm mẫu | Độ cao thấp nhất so với Y=0 |
| --- | ---: | ---: |
| Pose_Check, trái | 1,30 s | −13,974 mm |
| Jump, phải | 1/60 s | −5,041 mm |

![Độ cao đế chân trong asset-space](sole-contact.png)

Mỗi phía dùng 30 vertex đế có trọng số Foot ≥0,9, chọn trong dải 4 mm thấp nhất của bind pose. Các mẫu hữu hạn không phải cực trị liên tục. [Kiểm nguồn độc lập](independent/foot-source-check.json) xác nhận hai thời điểm; chưa gán thành lỗi physics trong game. Góc quaternion khi so endpoint được chuẩn hóa chỉ trong phép đo; không sửa dữ liệu clip.

```sh
node 04-Dev-Plan/qa/ST-22-46/motion-quality.mjs /path/to/repo /path/to/library.glb /path/to/unit-k-motion-quality.json
python3 04-Dev-Plan/qa/ST-22-46/plot-contact.py /path/to/unit-k-motion-quality.csv /path/to/sole-contact.png
```

Tiếp theo: duyệt hoặc chỉnh đế chân trên bản sao và kiểm loop/blend trong bối cảnh sử dụng trước khi đưa vào gameplay. Vẫn thiếu Fall/Land/Shoot; giữ bước rig Tripo/G1 riêng.

Plot dùng Matplotlib nếu cần dựng lại ảnh. [Biên nhận MCP sau review](mcp-review-check.json) và [catalog đọc lại](provider-status-latest.json) được lưu riêng; vẫn chưa có model 3D khả dụng.

Bước tiếp đã có [study bản sao ST-22-47](../ST-22-47/README.md): sửa hai cặp clip/chân, review kỹ thuật/ảnh nháp đạt; nội suy các clip khác và chất lượng thời gian còn chờ.
