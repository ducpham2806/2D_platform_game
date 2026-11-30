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

## 2026-11-30: ST-22-13, cụm bơm và máng thoát Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `f483e0e`.
- **Đã làm:** dựng máy bơm có gân, bể trụ có thước nước và máng có song chắn trong nguồn Blender và GLB. Toàn bộ GLB có 2.904 tam giác, 183.020 byte.
- **Bố trí:** ghép bể với máy bơm và tuyến ống tưới phía tây, đặt ba đoạn máng liền nhau. Dời một bồn ươm và một cây để chừa khoảng cho cụm mới.
- **Quyết định:** mô-đun là cảnh quan ngoài sàn đấu, mặt nước trong máng dùng hình học tĩnh.
- **Bản chạy:** `npm run build` đạt, lưu ảnh trong trận. Bỏ lượt QA theo yêu cầu. [Ảnh cụm bơm và máng](../05-Assets/prototype-3d/verdant-bom-va-mang-trong-tran.png).

## 2026-11-30: ST-22-12, bồn ươm và hệ tưới Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `3463b30`.
- **Đã làm:** thêm bồn ươm cây non, ống có mặt bích và van tay quay vào nguồn Blender và GLB cảnh quan. Toàn bộ GLB có 1.872 tam giác, 123.360 byte.
- **Bố trí:** đặt 5 bồn, 7 đoạn ống và 2 van theo hai cạnh nhà kính trong `03-Data/thorna-arena.json`. Ghép đầu ống và van theo cùng tâm nối. Dùng lớp vẽ lặp hiện có.
- **Quyết định:** hệ tưới là đạo cụ cảnh quan ngoài sàn đấu.
- **Bản chạy:** `npm run build` đạt và lưu ảnh trong trận. Bỏ lượt QA theo yêu cầu. [Ảnh hệ tưới](../05-Assets/prototype-3d/verdant-tuoi-trong-tran.png).

## 2026-11-30: ST-22-11, cảnh quan nhà kính Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `6c9dcee`.
- **Đã làm:** dựng cây tán lệch, dây leo rủ và khung nhà kính hở. Nguồn Blender, mã dựng và GLB 960 tam giác, 62.256 byte.
- **Bố trí:** đặt 9 cây, 8 dây và 5 khung ở phía sau và bên trái sàn đấu theo `03-Data/thorna-arena.json`. Dùng `InstancedMesh` cho các bản lặp.
- **Quyết định:** cảnh quan là lớp vẽ. Giữ phông cây đơn giản cho chế độ khối xám hoặc khi bộ GLB lỗi.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Ảnh khi Thorna báo Gai Quạt](../05-Assets/prototype-3d/verdant-canh-quan-thorna.png).
