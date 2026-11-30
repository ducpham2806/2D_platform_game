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

## 2026-11-30: ST-22-11, cảnh quan nhà kính Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `6c9dcee`.
- **Đã làm:** dựng cây tán lệch, dây leo rủ và khung nhà kính hở. Nguồn Blender, mã dựng và GLB 960 tam giác, 62.256 byte.
- **Bố trí:** đặt 9 cây, 8 dây và 5 khung ở phía sau và bên trái sàn đấu theo `03-Data/thorna-arena.json`. Dùng `InstancedMesh` cho các bản lặp.
- **Quyết định:** cảnh quan là lớp vẽ. Giữ phông cây đơn giản cho chế độ khối xám hoặc khi bộ GLB lỗi.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Ảnh khi Thorna báo Gai Quạt](../05-Assets/prototype-3d/verdant-canh-quan-thorna.png).

## 2026-11-30: ST-22-10, bộ địa hình Verdant 3D

- **Nhánh:** `codex/asset-thorna-3d`, nền `450e3d6`.
- **Yêu cầu:** tạm hoãn lượt đo QA và làm tiếp asset.
- **Đã làm:** dựng sàn, bục, gờ và vách Verdant trong Blender. GLB gồm 360 tam giác, 26.560 byte. Đấu trường ưu tiên kit mới và có kit mẫu dự phòng.
- **Quyết định:** giữ mặt đáp tại Y=0 và để dữ liệu đang có quyết định bố trí, va chạm và vùng báo. Dùng sàn xanh trầm và đai sứ xanh nhạt trên bục.
- **Bản chạy:** xuất được Blender và GLB, `npm run build` đạt, lưu ảnh để xem trong trận. Tạm hoãn QA theo yêu cầu và dừng máy chủ LAN của lượt Thorna. [Ảnh khi Gai Quạt báo đòn](../05-Assets/prototype-3d/verdant-trong-tran.png).
- **Tiếp theo:** dùng lại quy ước kit khi làm thêm asset cho Verdant. [EP-22](stories/EP-22-platformer-3d.md).

## 2026-11-30: ST-22-08, đo trận Thorna qua Wi-Fi

- **Nhánh:** `codex/asset-thorna-3d`, nền `be108ec`.
- **Đã làm:** mở bản build đấu trường trên Wi-Fi. Biểu mẫu ghi thời gian tải, FPS trong trận, các đòn đã báo và mức dễ đọc do người chơi chọn.
- **File chính:** `game/src/prototype3d/measurement.ts`, `game/scripts/prototype3d-lan.mjs`, `game/vite.config.ts`.
- **Quyết định:** phiên Thorna có loại báo cáo, dấu vân tay bản build và bản lưu trình duyệt riêng. Dữ liệu phiên nằm cục bộ.
- **Kiểm:** 848 test, lint, format, build, docs-check và LAN loopback cho hai phòng đều đạt. Chromium cảm ứng giả lập đã thấy Gai Quạt, gửi HTTP 201, khôi phục sau tải lại và tách bản lưu giữa hai phòng. [Cách đọc kết quả và ảnh](qa/ST-22-08/do-lan.md).
- **Còn lại:** chờ báo cáo từ lượt điện thoại thật của trận Thorna. Lượt kiểm điểm đáp của ST-22-07 vẫn chờ riêng.
