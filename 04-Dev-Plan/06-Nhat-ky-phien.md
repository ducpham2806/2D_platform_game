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

## 2026-11-30: ST-22-16, nước xả từ bồn ươm xuống máng

- **Nhánh:** `codex/asset-thorna-3d`, nền `bc381dd`.
- **Đã làm:** nối năm bồn vào hai tuyến máng phía tây và phía sau. Dùng lại mô-đun máng và sinh ống từ tọa độ bồn–máng.
- **Hiệu ứng:** giọt rơi từ đầu xả, mở gợn tại điểm chạm. Gợn lan và mờ trong phạm vi mặt nước, đồng bộ theo đồng hồ trận.
- **File chính:** `03-Data/thorna-arena.json`, `verdant-drainage.ts`, `verdant-water.ts`.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video cận cảnh trong trận](../05-Assets/prototype-3d/verdant-xa-nuoc-trong-tran.webm).

## 2026-11-30: ST-22-15, vòi tưới và âm thanh Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `376a975`.
- **Đã làm:** chỉnh đầu vòi trong Blender/GLB, thêm tám tia cong vào năm bồn và giọt bắn khi chạm đất. Điểm đầu và cuối nằm trong `waterAnimation.spray`.
- **Âm thanh:** tạo vòng tiếng nước và mô-tơ bằng Web Audio. Nguồn đặt tại máng và bơm, suy giảm theo khoảng cách từ Kai. Khởi động bằng thao tác vào trận và dừng theo trạng thái chơi.
- **Quyết định:** các tia là hiệu ứng cảnh quan và dùng cùng đồng hồ trận với mặt nước.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video có tiếng](../05-Assets/prototype-3d/verdant-voi-tuoi-va-am-thanh.webm).

## 2026-11-30: ST-22-14, nước chảy và hoạt ảnh hệ tưới Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `e5ef51e`.
- **Đã làm:** tách rô-to và tay van thành hai điểm xoay trong Blender/GLB. Thêm shader gợn nước liền pha trên ba đoạn máng.
- **Thông số:** nước chạy 0,84 m/s, bơm quay 1,65 vòng/s, mỗi tay van xoay 105° theo chu kỳ 5 giây và hai van lệch pha. Chỉnh trong `waterAnimation`.
- **Quyết định:** hiệu ứng cảnh quan dùng đồng hồ trận, giữ pha khi tạm dừng và trở về pha đầu khi chơi lại.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video trong trận](../05-Assets/prototype-3d/verdant-nuoc-chay-trong-tran.webm).
