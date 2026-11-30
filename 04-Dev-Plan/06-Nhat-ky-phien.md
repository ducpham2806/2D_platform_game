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

## 2026-11-30: ST-22-22, âm bắn và âm trúng Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `3fdf778`.
- **Mục tiêu:** bổ sung âm tạm của Arc Cannon và phản hồi sát thương trong trận Verdant.
- **Đã làm:** tiếng bắn phát theo viên đạn rời nòng, tiếng trúng theo lần HP của Thorna giảm. Nhóm âm chiến đấu nhỏ đi trong lúc âm báo đòn phát.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/prototype3d/verdant-audio.ts`, `game/src/prototype3d/main.ts`.
- **Kiểm:** 850 test, lint, format, build và docs-check đạt. Chromium kiểm bắn trúng, bắn hụt, giữ bắn, tạm dừng và QB-30, QB-31. [Ảnh và video](qa/ST-22-22/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** tiếp tục asset Verdant và âm tạm cho thời điểm Thorna ra đòn.

## 2026-11-30: ST-22-21, âm báo đòn Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `555af73`.
- **Mục tiêu:** đưa phần âm tạm của EP-12 vào đấu trường Verdant trong lúc chờ G1.
- **Đã làm:** bốn âm báo phát cùng bước với tín hiệu của Gai Quạt, Dây Quất, Rễ Trồi và Hoa Nở. Âm dừng khi tạm dừng hoặc báo đòn bị hủy.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/prototype3d/verdant-audio.ts`, `game/src/prototype3d/main.ts`.
- **Quyết định:** tạo âm bằng Web Audio. Giữ âm báo khi dùng cảnh quan dự phòng.
- **Kiểm:** 849 test, lint, format, build và docs-check đạt. Chromium kiểm đủ bốn đòn, tạm dừng, tiếp tục, chơi lại và lỗi tải cảnh quan. [Ảnh và video](qa/ST-22-21/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt, bắn nạp vẫn ở EP-16.
- **Tiếp theo:** tiếp tục asset Verdant và âm tạm cho phản hồi bắn, trúng đích theo EP-12.

## 2026-11-30: Mốc bắn nạp 3D trong kế hoạch

- **Nhánh:** `codex/verdant-service-assets`, nền `2ab44d2`.
- **Đối chiếu:** EP-16 ở S12–S13, sau khi qua G1 và có lõi EP-13, triển khai Prologue 3D. P08 dạy giữ rồi thả nút Bắn để phá khối chắn cam. [Lộ trình](01-Ke-hoach-lam-viec.md) · [Đặc tả Prologue](../01-GDD/02-Dac-ta-Prologue-Stage1.md).
- **Trạng thái:** G1 chưa chốt. EP-22 chưa có Story hoặc ngày riêng để đưa nạp vào phòng thử Thorna.
