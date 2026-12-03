# Nhật ký phiên làm việc

Quy tắc bắt buộc (xem `CLAUDE.md`): cuối mỗi phiên thêm một mục mới lên **đầu** danh sách bên dưới.

Để giảm token đầu phiên:

- File này chỉ giữ **tối đa 3 mục mới nhất**. Khi thêm mục mới mà vượt 3, chuyển mục cũ nhất lên đầu `04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md` (không sửa nội dung).
- Mỗi mục ngắn gọn, khoảng 15 dòng: chi tiết kỹ thuật thuộc về commit và `game/CONTEXT.md`, không chép lại ở đây.
- Mục "Tiếp theo" của mục mới nhất là nơi phiên sau bắt đầu.

Mẫu:

```
## YYYY-MM-DD: <tiêu đề ngắn>
- Nhánh / commit:
- Mục tiêu:
- Đã làm:
- File chính:
- Quyết định:
- Lỗi tìm thấy / đã sửa:
- Kiểm tra: test, lint, format, build, chạy thử
- Còn dở / chưa làm:
- Tiếp theo:
```

---

## 2026-12-04: Lượt giờ · review clip và chặn channel trùng

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `dbb53bd`, PR #18.
- **Mục tiêu:** hoàn tất review độc lập còn chờ và đo loop/đế chân của nguồn phục hồi.
- **OWR:** Reviewer chạy script riêng kiểm raw hierarchy/bind/topology/weights và toàn bộ đỉnh đã skin; Orchestrator sửa guard, kiểm regression và số đo chất lượng.
- **Review nguồn đạt:** 442 mẫu, 3.019.744 đỉnh so sánh, sai số vị trí 0; 312 channel giữ nguyên dữ liệu/nội suy, socket lệch tối đa 3,332e-8 m.
- **Lỗi đã sửa:** assembler chấp nhận channel trùng node/path; thêm guard, năm fixture sai bị chặn trước output. Dựng lại sạch giữ nguyên SHA GLB.
- **Đo endpoint:** Idle/Run và năm cặp chuyển nguồn có gap đỉnh 0 hoặc ở mức làm tròn; chưa duyệt vận tốc/blending/gameplay.
- **Đế chân:** mẫu nguồn Pose_Check trái thấp hơn Y=0 khoảng 13,974 mm, Jump phải 5,041 mm; reviewer xác nhận trên nguồn gốc. Ghi advisory, không gọi lỗi physics game.
- **Bàn giao:** script review/regression, JSON/CSV, biểu đồ và hướng dẫn ở [QA/ST-22-46](qa/ST-22-46/README.md); canvas cập nhật review nguồn đã đạt.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; regression5/5; native/MCP canvas hợp lệ. Nguồn GLB và runtime bất biến.
- **Quyết định:** thư viện vẫn DRAFT cho gameplay; audit tự kiểm ban đầu giữ nguyên, review mới là biên nhận riêng.
- **Điểm chặn:** catalog 3D vẫn rỗng, chưa gửi generation. Còn thiếu Fall/Land/Shoot; G1 và thiết bị thật chưa nghiệm thu.
- **Tiếp theo:** duyệt/chỉnh đế chân trên bản sao trước kiểm blend/feet trong bối cảnh chơi; tạo rig mới khi Tripo provider khả dụng.

## 2026-12-04: Tiếp tục lượt giờ · thư viện clip Unit-K nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `5e8430d`, tiếp tục phần bị ngắt của lượt trước.
- **Mục tiêu:** đóng gói nguồn chuyển động tương thích để tiếp tục duyệt/biên tập, không tạo motion mới.
- **OWR:** Worker báo tương thích sơ bộ rồi cả Worker/Reviewer không hoàn tất; Orchestrator dựng và tự kiểm, review độc lập còn chờ.
- **Đã làm:** thư viện GLB 514.152 byte, 3.626 tam giác/13 joints, tám clip nguồn giữ nguyên tên.
- **Tương thích:** cùng named hierarchy, inverse-bind bằng nhau; TRS chỉ sai khác làm tròn, đủ 39 channel mỗi clip; raw sampler được sao chép.
- **Tự kiểm:** 312 track giữ nguyên times/values/interpolation; 454 mẫu matrix xương/socket khớp nguồn. Ba fixture sai bind/TRS/tên xương đều bị từ chối.
- **Hình:** 16 mẫu WebGL active/end không lỗi; đã xem Run, Dash, AirLand. Gắn nhãn thư viện phục hồi, chờ review.
- **Canvas:** thêm board thư viện nháp; native validator/MCP xác nhận tham chiếu hợp lệ, đã lưu biên nhận.
- **File chính:** `motion-library-draft/`, [QA/ST-22-46](qa/ST-22-46/README.md), canvas và kế hoạch.
- **Kiểm game:** 890 test/77 file, lint, format, build, docs-check đạt; không đổi mã gameplay hoặc model runtime.
- **Điểm chặn:** catalog local không có model 3D; chưa gửi generation. Review độc lập chưa thực hiện được.
- **Còn thiếu:** đúng ba clip Fall/Land/Shoot của loader; loop/blend/feet, rig Tripo và G1 chưa nghiệm thu.
- **Tiếp theo:** reviewer kiểm assembler/nguồn và chuyển động trước khi nâng trạng thái; khi có provider tạo một mesh theo bộ góc đã chọn.

## 2026-12-03: Lượt giờ · kiểm lắp VFX Unit-K phục hồi

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `93ffdc3`, bổ sung PR #18.
- **Mục tiêu:** hoàn tất lát cắt asset độc lập trong lúc Tripo chưa được kết nối.
- **OWR:** Worker dựng Blender; Reviewer đo độc lập GLTFLoader; Orchestrator kiểm WebGL/canvas và bàn giao.
- **Đã làm:** study ghép chớp nòng và vệt lướt lên rig Unit-K phục hồi, 3.898 tam giác/13 joints, ba clip gốc riêng.
- **Lỗi tìm thấy / sửa:** Muzzle nguồn dùng +Y cục bộ, VFX dùng +Z; thêm wrapper đổi trục/roll/tỉ lệ, cách mặt nòng 2 mm.
- **Hình:** ba PNG và video 2 s/30 fps; đã xem ảnh Blender/WebGL và khung hình MP4 giải mã.
- **Review:** 46 mẫu pose bám socket, 26 mẫu scale giữ nguyên; sáu mẫu WebGL không lỗi. 11 checksum đầu ra đúng, nguồn/runtime bất biến.
- **Canvas:** board kiểm mới, 5 media thêm; native/MCP xác nhận project và toàn bộ tham chiếu hợp lệ.
- **File chính:** `vfx-fit-study/`, [QA/ST-22-45](qa/ST-22-45/README.md), canvas và kế hoạch.
- **Kiểm:** 890 test/77 file, lint, format, build, docs-check; năm GLB runtime và cấu trúc GLB study đạt.
- **Quyết định:** study phục vụ kiểm lắp, không xem là model Tripo hay hoạt ảnh Shoot/Dash mới; chưa duyệt VFX gameplay/G1.
- **Còn dở:** kết nối provider, tạo một mesh từ bộ góc đã chọn, duyệt rồi rig/animation; Land/Dash và kiểm nhập vẫn chờ.
- **Tiếp theo:** khi có rig mới đo lại socket và feet trước khi áp study; phần độc lập tiếp theo theo Epic, giữ lịch giờ hiện có.
