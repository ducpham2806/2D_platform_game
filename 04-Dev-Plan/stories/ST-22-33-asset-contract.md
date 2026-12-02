# ST-22-33 · Kiểm hợp đồng asset GLB từ manifest

- **Epic:** EP-22; **Trạng thái:** DONE (02/12/2026, phạm vi hợp đồng kỹ thuật); **Ưu tiên:** P1; **Engine:** Three.js r170.
- **Nền:** main 77c681a; năm GLB prototype đã có. Kai hiện tại chưa đúng tạo hình được yêu cầu.
- **Phạm vi:** cổng kiểm kỹ thuật chạy bằng Node có sẵn, không cần Blender hoặc dependency mới. Không sửa model.

## Hợp đồng và tiêu chí nghiệm thu

- [x] Lệnh `npm run assets-check` kiểm đủ năm GLB manifest; CLI tính đường dẫn repo từ vị trí script, chạy được khi cwd ở ngoài repo; có báo cáo JSON/hash và lỗi trả mã khác 0.
- [x] Kiểm GLB2/header/chunk/buffer trong phạm vi định dạng hiện dùng, số byte/tam giác/primitive/texture/clip và hash đã khai báo.
- [x] Kiểm module có hình học, socket Muzzle/rig Kai, pivot/vật liệu runtime và nguồn/recipe/provenance; các hợp đồng được ghi trong manifest.
- [x] Test âm tính chứng minh lỗi file bị cắt, thiếu socket/clip/module/pivot và metadata sai bị phát hiện; job CI chạy cổng này và test.
- [x] Reviewer chạy độc lập; thống kê chỉ ra asset được kiểm và giới hạn thật. Không đánh dấu duyệt tạo hình Kai hoặc nghiệm thu hình ảnh dựa trên script.

## Quyết định

Công cụ kiểm hợp đồng nội bộ cho GLB prototype hiện dùng, không tự nhận là Khronos glTF Validator hoặc phép kiểm topology/rig deformation/hiệu năng. Hình ảnh, hướng trục thực tế và tạo hình vẫn cần kiểm trong game. Không sửa GLB/Blender, physics, map hoặc runtime.

## Review

**Reviewed by:** studio_reviewer — PASS 5/5 GLB, 17 Node test và 12 fixture lỗi độc lập; source/hash và giới hạn tại [QA](../qa/ST-22-33/README.md). CI đã được nối gate; kết quả trên Cloud không tự được ghi thành một lượt CI GitHub đã chạy.
