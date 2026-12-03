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

## 2026-12-03: Tích hợp OhMyGame và lập lịch tiếp tục

- **Nhánh:** `feat/ohmygame-studio-integration`, `928f61e` và đồng bộ main `953ec98`.
- **Mục tiêu:** dùng OhMyGame cho công cụ QA và pipeline asset Kai.
- **Đã làm:** đọc/cài upstream beta.5.12 `ae465347`; đăng ký đúng repo qua daemon và public MCP launcher.
- **Canvas:** 16 node, 10 media; lưu concept, bốn góc và VFX Blender nháp, 13 checksum đúng. Hai node Tripo chưa chạy.
- **Runtime:** snapshot chỉ đọc có opt-in, phản ánh world mới sau retry; smoke kiểm đối chiếu phase/world trong hai phòng.
- **File chính:** cấu hình `.ohmygame/`, canvas, `ohmygame-playtest.ts`, runner và [bàn giao ST-21-02c](qa/ST-21-02c/README.md).
- **Quyết định:** giữ thứ tự Tripo front/left/back/right, chuẩn hóa +X → +Z khi nhập; Land/Dash cần dựng riêng.
- **Review:** asset và adapter đã kiểm độc lập; phát hiện mất opt-in khi chuyển phòng, đã bổ sung giữ query và ca chuyển qua lại.
- **Kiểm:** sau đồng bộ main đạt 890 test/77 file, 17 test asset, năm GLB, lint/format/build/docs-check/studio:check. MCP xác nhận đúng project/canvas; smoke cuối 8/8 đạt, gồm chuyển phòng hai chiều.
- **Lịch:** chủ dự án yêu cầu chạy tiếp mỗi giờ trong phiên này, lượt đầu 21:54 ngày 03/12 giờ Việt Nam; lịch đang bật.
- **Còn dở:** cấu hình Tripo provider/API key, tạo và duyệt mesh/rig/clip; xác minh Electron game_use; G1/người chơi và máy thật.
- **Tiếp theo:** nối Tripo provider, chạy một mesh từ bộ góc đã chọn rồi duyệt trước rig/animation; phần độc lập tiếp tục theo kế hoạch và lịch đã bật.

## 2026-12-03: Chuẩn bị bốn góc Unit-K và VFX thử

- **Mẫu:** ảnh Kai / Unit-K trắng sứ pha xanh dầu do chủ dự án chọn cho đợt này.
- **Ảnh đầu vào:** tạo trước, sau và hai bên, cùng tư thế A nhẹ. Đã tách bốn PNG 512 × 855 để nạp Multi-View.
- **VFX thử:** hai GLB có clip chớp nòng cyan và vệt lướt. Kiểm cấu trúc và xem ảnh Blender. Chờ thử với rig đã xuất.
- **Tripo:** tab Studio chờ chủ dự án đăng nhập. Chưa nạp ảnh hay gửi lệnh tạo mesh/rig/clip.
- **Bàn giao:** nguồn và checksum ở `/workspace/work/kai-unit-k-tripo/` trong Cloud.
