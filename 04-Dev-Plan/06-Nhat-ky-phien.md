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

## 2026-12-04: Lượt giờ · review nhịp chuyển động Kai

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `8b11ba0`, PR #18.
- **Mục tiêu:** xem đầy đủ clip và đo nhịp của bản sao IK trước bước blend; không sửa GLB/gameplay.
- **OWR:** Worker dựng media; Reviewer đo số liệu riêng và xác minh video/chuỗi ảnh; Orchestrator đóng gói trang review, biểu đồ và kiểm dự án.
- **Đã làm:** hai video 60 fps/960×540, góc 3/4-ngang-sau, 1×/0,25×; tổng 1.758 frame, giữ endpoint và ghi timeline từng frame.
- **Review số liệu:** 16 kiểm hiệu chuẩn/SLERP/Three đạt; audit 1.920 Hz xác định góc gãy vận tốc mới ở Jump ~29,167 ms và Pose_Check ~0,825 s.
- **Phát hiện:** shin đầu Jump 1.950,83 so với 157,46°/s của nguồn; cuối Pose_Check 189,59 so với 10,79°/s, dù endpoint tư thế trùng.
- **Media:** reviewer kiểm frame/duration/tốc độ, một frame giải mã khớp thời điểm; đã xem bốn chuỗi ảnh và frame side/rear, chưa có nghiệm thu từ người xem liên tục.
- **Bàn giao:** [QA/ST-22-48](qa/ST-22-48/README.md) có video, JSON/CSV, biểu đồ, trang HTTP local và mã tái lập; canvas thêm năm media, tổng 28.
- **UI:** hai video tải/seek/phát được, 12 nút đoạn đúng; sửa chọn đoạn theo frame để tránh sai số timestamp, không tràn ngang ở 390 px.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; native/MCP canvas hợp lệ. Nguồn, bản sao IK và Kai runtime giữ nguyên SHA.
- **Quyết định:** review kỹ thuật hoàn tất có advisory; DRAFT tiếp tục. Vận tốc lớn hơn không tự tạo ngưỡng fail mỹ thuật; cần chỉnh profile/quỹ đạo rồi kiểm lại.
- **Điểm chặn:** catalog local vẫn 0 model 3D; không gọi generation/mua gói. Chưa có rig Tripo, đúng Fall/Land/Shoot hoặc G1.
- **Tiếp theo:** chỉnh nhịp kích hoạt/nhả/kết thúc của hai cặp chân trên bản sao mới, kiểm lại clearance và chuyển động trước blend hoặc mở rộng sang clip khác.

## 2026-12-04: Lượt giờ · bản sao IK chỉnh hai cặp đế chân

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `a385994`, PR #18.
- **Mục tiêu:** xử lý hai advisory đế chân trên bản sao; giữ gói phục hồi/runtime bất biến.
- **OWR:** Worker dựng IK; Reviewer kiểm script riêng và sáu ảnh; Orchestrator dựng lại, kiểm WebGL/game/canvas và bàn giao.
- **Đã làm:** study chỉ thay sáu rotation samplers của Pose_Check trái/Jump phải; không dịch root/bone, giữ mesh/rig/306 sampler khác và sáu clip còn lại.
- **Kết quả:** lấy mẫu 1.920 Hz cộng key cho hai clip sửa: min Pose_Check trái −0,000173 mm, Jump phải −0,061994 mm; đạt ngưỡng −0,1 mm.
- **Review:** 101 kiểm độc lập đạt; endpoint có gap đỉnh 0, chiều dài đoạn chân/hướng bàn chân giữ trong sai số đã ghi. Sáu ảnh không có khớp sập/mesh rời nhìn thấy.
- **Phát hiện mới:** nội suy Run/Dash/DashToIdle/AirLand nguồn còn dip khoảng 1–6 mm; không sửa ngoài phạm vi hoặc đánh dấu toàn thư viện đạt.
- **Tái lập:** dựng sạch đúng SHA `2a7b258…d047f`; chặn output bằng/trong repo trước khi ghi. Nguồn/runtime giữ nguyên.
- **Bàn giao:** `clearance-study/`, [QA/ST-22-47](qa/ST-22-47/README.md), Story/kế hoạch/canvas; ba media mới, tổng 23.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; native/MCP canvas hợp lệ; WebGL sáu ảnh không lỗi.
- **Quyết định:** DRAFT/REVIEW ONLY; ảnh tĩnh và sampling chưa duyệt vận tốc/độ mượt, contact/blend hoặc gameplay/G1.
- **Điểm chặn:** catalog local vẫn 0 model 3D; không gửi generation/mua gói. Chưa có đúng Fall/Land/Shoot hoặc rig Tripo mới.
- **Tiếp theo:** preview phát liên tục và contact trên bản sao, rồi xử lý dip clip nguồn khác theo phạm vi riêng; nối Tripo khi provider khả dụng.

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
