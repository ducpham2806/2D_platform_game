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

## 2026-11-30: Tích hợp đợt Verdant và âm thanh 3D vào main

- **Nhánh:** `main`, fast-forward từ `bd8f185` đến `4b7dc25`. Mốc `origin/main` trước khi đẩy là `4270696`.
- **Đã làm:** tích hợp mọi commit cục bộ, gồm cửa kỹ thuật Verdant, âm báo, âm chiến đấu, bảng Âm thanh và nhạc hai phòng (ST-22-19 đến ST-22-26).
- **Quyết định:** giữ PR #9 trên nhánh nguồn để chuyển phần phù hợp theo [EP-21](stories/EP-21-chuyen-PR9.md). Dùng fast-forward để bảo toàn lịch sử.
- **Kiểm:** 858 test game, lint, format, typecheck, build và docs-check đạt. Gói Verdant độc lập đạt 219 test và trùng checksum bản dựng. Chromium kiểm hai phòng, nhạc qua ba pha, cài đặt và chạm trên Pixel 7 ngang giả lập.
- **Còn lại:** bỏ lượt đo theo yêu cầu. Quyết định G1 vẫn theo [cổng Prototype](05-Cong-Prototype.md).
- **Tiếp theo:** tiếp tục asset tái sử dụng cho nhà kính Verdant theo EP-22.

## 2026-11-30: ST-22-26, nhạc nền hai phòng 3D

- **Nhánh:** `codex/verdant-service-assets`, nền `b70583d`.
- **Đã làm:** nhạc riêng cho Trạm phản lực, ba lớp đồng bộ cho Thorna và thanh Nhạc lưu qua `cv.audio`. Nhạc hạ lúc báo đòn và tạm dừng. Mất tiêu điểm ngưng cả Web Audio.
- **File chính:** `03-Data/audio.json`, `05-Assets/prototype-3d/build_music.py`, `game/public/assets/audio/`, `game/src/prototype3d/room-music.ts` và `verdant-audio.ts`.
- **Quyết định:** phối nhạc tổng hợp nguyên bản, đóng gói bằng M4A/AAC. Nạp nhạc sau thao tác bắt đầu, dùng âm hiệu ứng nếu tệp nhạc lỗi.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Chromium kiểm ba pha, choáng, báo đòn, tạm dừng, kết trận, chơi lại, chạm chỉnh và lỗi nạp. [Ảnh và video](qa/ST-22-26/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. Các bản nhạc menu và kết quả theo EP-12.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho nhà kính Verdant theo EP-22.

## 2026-11-30: ST-22-25, cài đặt âm thanh 3D

- **Nhánh:** `codex/verdant-service-assets`, nền `93eb285`.
- **Đã làm:** bảng Âm thanh có bốn thanh theo nấc 0–10, âm mẫu, tắt tiếng và nút tắt nhanh khi tạm dừng. Lưu thiết lập chung của hai phòng ở `cv.audio`.
- **File chính:** `03-Data/audio.json`, `game/src/core/audio-config.ts`, `game/src/prototype3d/audio-panel.ts`, `game/src/prototype3d/verdant-audio.ts` và `game/index.html`.
- **Quyết định:** tách đường âm mẫu khỏi âm trận. Âm đổi pha đi cùng nhóm Cảnh báo. Giữ định dạng lưu EP-12 và đưa thanh Nhạc vào khi có nhạc nền.
- **Kiểm:** 857 test, lint, format, build và docs-check đạt. Chromium kiểm bàn phím, lưu và tải lại, tắt tiếng, âm mẫu và chạm trên Pixel 7 ngang giả lập. [Ảnh và kết quả](qa/ST-22-25/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** nhạc nền và thanh Nhạc theo EP-12, song song asset Verdant theo EP-22.
