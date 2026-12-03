# ST-22-46 · Thư viện clip Unit-K phục hồi

**Trạng thái: DRAFT, tự kiểm đạt; chờ reviewer độc lập.** Hai agent không hoàn tất lượt review, nên không gán kết quả tự kiểm dưới đây thành review OWR.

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

Tiếp theo: reviewer độc lập kiểm assembler và đối chiếu nguồn, kiểm loop/seam/feet/clip transitions; sau đó mới cân nhắc dùng làm nguồn biên tập. Giữ các bước tạo rig mới và duyệt gameplay riêng.
