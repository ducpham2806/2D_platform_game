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

## 2026-11-30: ST-22-24, âm đổi pha, choáng và kết quả Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `c69ebe6`.
- **Mục tiêu:** bổ sung phản hồi âm khi trạng thái trận thay đổi.
- **Đã làm:** bốn âm tạm cho đổi pha, choáng, thắng và thua. Nối thời điểm phát với bước mô phỏng rồi dùng nhóm âm chiến đấu hiện có.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/prototype3d/main.ts`, `game/src/prototype3d/verdant-audio.ts`.
- **Quyết định:** âm kết quả nằm trong hoạt ảnh kết trận hiện có. Giữ âm trúng và âm ra đòn ở bước kết thúc hợp lệ (QB-30).
- **Kiểm:** 854 test, lint, format, build và docs-check đạt. Chromium kiểm đổi pha, choáng, thắng, thua, tạm dừng, chơi lại và cảnh quan dự phòng. [Ảnh và video](qa/ST-22-24/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** tiếp tục các mục âm lượng và tắt tiếng của bản 3D theo EP-12, cùng asset Verdant theo EP-22.

## 2026-11-30: ST-22-23, âm ra đòn Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `59f4ff8`.
- **Mục tiêu:** hoàn thiện bản âm tạm khi bốn đòn của Thorna kích hoạt.
- **Đã làm:** bổ sung cấu hình âm ra đòn và tín hiệu một bước trong mô phỏng. Phát qua nhóm âm chiến đấu và ngắt khi tạm dừng.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/logic/prototype3d/thorna-room.ts`, `game/src/prototype3d/verdant-audio.ts`, `game/src/prototype3d/main.ts`.
- **Quyết định:** phát một âm đất bật cho cả cụm Rễ Trồi. Giữ âm khi đòn hạ Kai ngay lúc kích hoạt. Hủy âm nếu đòn chưa được tung (QB-30, QB-31).
- **Kiểm:** 853 test, lint, format, build và docs-check đạt. Chromium kiểm bốn cặp âm, hủy đòn, đòn kết liễu, tạm dừng và cảnh quan dự phòng. [Ảnh và video](qa/ST-22-23/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** tiếp tục asset Verdant và âm phản hồi khi Thorna đổi pha, choáng hoặc kết thúc trận.

## 2026-11-30: ST-22-22, âm bắn và âm trúng Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `3fdf778`.
- **Mục tiêu:** bổ sung âm tạm của Arc Cannon và phản hồi sát thương trong trận Verdant.
- **Đã làm:** tiếng bắn phát theo viên đạn rời nòng, tiếng trúng theo lần HP của Thorna giảm. Nhóm âm chiến đấu nhỏ đi trong lúc âm báo đòn phát.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/prototype3d/verdant-audio.ts`, `game/src/prototype3d/main.ts`.
- **Kiểm:** 850 test, lint, format, build và docs-check đạt. Chromium kiểm bắn trúng, bắn hụt, giữ bắn, tạm dừng và QB-30, QB-31. [Ảnh và video](qa/ST-22-22/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** tiếp tục asset Verdant và âm tạm cho thời điểm Thorna ra đòn.
