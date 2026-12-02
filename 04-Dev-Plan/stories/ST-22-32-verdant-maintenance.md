# ST-22-32 · Họ đạo cụ bảo trì Verdant

- **Epic:** EP-22; **Ưu tiên:** P1; **Trạng thái:** DONE (02/12/2026, phạm vi prototype/smoke).
- **Loại:** Visual, Config/Data, Integration; **Engine:** Three.js r170.
- **Phụ thuộc:** bộ scenery ST-22-30 đã có; không phụ thuộc quyết định G1.
- **Bằng chứng bắt buộc:** cấu trúc GLB, pivot cũ, cấu hình và hình trong game.

## Mô tả và bối cảnh

Người chơi thấy một tuyến kỹ thuật nhất quán quanh nhà kính. ADR-003 đã chốt dùng nguồn Blender/GLB và cảnh quan tách khỏi mô phỏng. Bộ mới gồm `CableTray`, `JunctionCabinet`, `ServiceSupport`; dùng mảng thép xanh xám và vật liệu mờ theo art direction. Không dùng cam/tím dành cho đòn Thorna. Quyết định trong phạm vi được giao: nối bộ mới vào khu kỹ thuật bên ngoài sàn đấu.

## Files

- `05-Assets/prototype-3d/build_verdant_maintenance.py`, `build_verdant_scenery.py`, `verdant-scenery.blend` và GLB tương ứng.
- `game/src/core/thorna-arena-config.ts`, `03-Data/thorna-arena.json`: Orchestrator đăng ký và đặt module.
- Manifest, art direction, README asset, `04-Dev-Plan/qa/ST-22-32/` và tài liệu tiến độ.

## Tiêu chí nghiệm thu

- [x] Ba module có nguồn và gốc lắp rõ ràng; phần tăng thêm ≤1.800 tam giác, ≤200 KiB GLB.
- [x] Giữ hình học, vật liệu, tên và pivot của module cũ, gồm bơm, van và hai cánh cửa.
- [x] Module được parser chấp nhận, nạp/vẽ bằng pipeline hiện có, nằm ngoài vùng mô phỏng; không thêm va chạm hoặc cập nhật riêng trong vòng lặp.
- [x] Có ảnh game PC/Pixel 7 ngang, kiểm fallback; test/lint/format/build/docs-check đạt.

## Ngoài phạm vi

Không đổi gameplay, bố trí sàn/bục, âm thanh, tính tương tác tủ điện, G1 hoặc bản tập độc lập đã khóa.

## Bằng chứng và review

- **Bằng chứng:** đã lưu tại `04-Dev-Plan/qa/ST-22-32/`.
- **Reviewed by:** studio_reviewer — PASS phạm vi được giao; không nghiệm thu G1 hoặc tạo hình Kai.
- **Chơi thử người thật:** DEFERRED, chưa nghiệm thu máy thật/tạo hình cuối.
