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

## 2026-11-30: Mốc bắn nạp 3D trong kế hoạch

- **Nhánh:** `codex/verdant-service-assets`, nền `2ab44d2`.
- **Đối chiếu:** EP-16 ở S12–S13, sau khi qua G1 và có lõi EP-13, triển khai Prologue 3D. P08 dạy giữ rồi thả nút Bắn để phá khối chắn cam. [Lộ trình](01-Ke-hoach-lam-viec.md) · [Đặc tả Prologue](../01-GDD/02-Dac-ta-Prologue-Stage1.md).
- **Trạng thái:** G1 chưa chốt. EP-22 chưa có Story hoặc ngày riêng để đưa nạp vào phòng thử Thorna.

## 2026-11-30: Đối chiếu bắn nạp trong bản 3D

- **Nhánh:** `codex/verdant-service-assets`, nền `6e8b375`.
- **Đối chiếu:** Trạm phản lực và Thorna dùng một viên Arc Cannon thường. Giữ nút Bắn tự lặp đạn thường. Bản trận dùng 4 sát thương mỗi viên trước các quy tắc chuyển pha của boss.
- **Thiết kế:** mã chiến dịch đã có giữ rồi thả, với mức vừa 0,5 giây ×2 và đầy 1,2 giây ×3. Bản 3D chưa nối cơ chế này. [Thông số chiến dịch](../03-Data/weapons.json).

## 2026-11-30: ST-22-20, hoạt ảnh cửa kỹ thuật Verdant

- **Nhánh:** `codex/verdant-service-assets`, nền `dc9f69e`.
- **Đã làm:** dựng hốc hai bên, tách hai cánh cửa trong Blender/GLB và cho chúng trượt khi vào hoặc thắng trận. Đèn trên cửa và tủ đổi sáng theo độ mở.
- **Quyết định:** cửa là đạo cụ, đứng ngoài sàn. Dùng đồng hồ trận để đóng và tiến trình kết trận để mở khi thắng. Giữ tư thế khi tạm dừng.
- **Kiểm:** 848 test, lint, format, build, docs-check và LAN loopback. Chromium kiểm mở, đóng, tạm dừng, thắng, chơi lại và màn ngang giả lập. [Ảnh và video](qa/ST-22-20/README.md).
- **Còn lại:** duyệt asset trên điện thoại thật.
