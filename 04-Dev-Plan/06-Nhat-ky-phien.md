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

## 2026-11-30: ST-22-19, cụm cửa kỹ thuật Verdant

- **Nhánh:** `codex/verdant-service-assets`, từ `main` cục bộ `bd8f185`.
- **Đã làm:** dựng cửa hai cánh, tủ điều khiển và đèn bảo trì trong Blender. Ba mô-đun thêm 484 tam giác vào GLB cảnh quan.
- **Bố trí:** một cửa, một tủ và bốn đèn ở phía sau và cạnh phải sàn. Dời một dây leo để lộ mặt cửa. Dùng ánh xanh dịu cho đạo cụ.
- **Quyết định:** các mô-đun dùng lại điểm đặt cảnh quan và để cửa ở dạng đạo cụ ngoài vách sàn.
- **Kiểm:** 848 test, lint, format, build, docs-check và LAN loopback đạt. Chromium hiển thị cửa cùng vùng báo trên PC và màn ngang giả lập. Trận vẫn vào được khi GLB cảnh quan trả 404. [Ảnh và kết quả](qa/ST-22-19/README.md).
- **Còn lại:** duyệt tạo hình tại góc chơi trên thiết bị thật.

## 2026-11-30: ST-22-18, kiểm repo và tích hợp Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `b9a318e`. Đích là `main` cục bộ theo yêu cầu.
- **Đã làm:** thêm bọt ở điểm nước đổ, dao động ±0,065 m theo chu kỳ 3,6 giây và nguồn tiếng riêng của bể. Dòng đổ theo mực nước.
- **Kiểm repo:** 848 test, lint, format, build, docs-check và hai LAN loopback đạt. Gói Verdant độc lập đạt 219 test, TypeScript strict và checksum build. Git và liên kết Markdown tương đối đã được kiểm.
- **Kiểm trình duyệt:** nguồn tiếng bể, tạm dừng, chơi lại và hai phòng ở màn ngang giả lập đạt. [Ảnh và video có tiếng](qa/ST-22-18/README.md).
- **Quyết định:** nhánh Verdant đã chứa `main` cục bộ và `origin/main`, phù hợp tích hợp fast-forward.
- **Còn lại:** lượt điện thoại thật và nghiệm thu G1 vẫn chờ.

## 2026-11-30: ST-22-17, hồi nước từ máng về bể Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `6542dd8`.
- **Đã làm:** nối cuối hai máng về bơm hồi, thêm ống đứng và miệng xả trên bể. Mở lòng bể trong Blender/GLB và đặt mặt nước bên trong.
- **Hiệu ứng:** nước rơi và tạo gợn bên trong bể. Đường ống và điểm rơi chỉnh được trong `waterAnimation.returnFlow`.
- **Quyết định:** thêm một bơm hồi dùng lại mô-đun bơm của Verdant để thể hiện bước đưa nước lên cao. Bể cấp lại tuyến tưới qua bơm cũ.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video cận cảnh](../05-Assets/prototype-3d/verdant-hoi-nuoc-ve-be.webm).
