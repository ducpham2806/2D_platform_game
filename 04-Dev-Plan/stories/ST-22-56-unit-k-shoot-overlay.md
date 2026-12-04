# ST-22-56 · Shoot tay phải khi Fall → Land vẫn chạy

- **Trạng thái:** DRAFT / REVIEW ONLY — 108 kiểm core đạt; chưa nghiệm thu mỹ thuật/contact/gameplay/G1.
- **Phạm vi:** partial-body Shoot interruption trên helper riêng; không hủy full state, không sửa GLB/runtime/physics.
- [x] Chỉ hai rotation ArmR/ForearmR nhận Shoot; 37 track khác giữ weights/clock của base retimed.
- [x] 18 cấu hình masked giữ 11 joint/protected skin/feet đúng base trong mẫu; full-body negative control có 15/18 ca dip sàn, được giữ riêng.
- [x] Global event windows sửa lỗi float ở trigger0,54 + fire0,18; flash nằm trong overlay weight1.
- [x] Toàn bộ21.840 dòng Worker đối chiếu raw weighted FK/skinning độc lập; gzip lossless và source/track hashes bảo toàn.
- [x] 980 panel pose/event/socket/FX scale, 476 timestamp và mẫu burst/witness được kiểm độc lập.
- [ ] Duyệt nhịp, aim/contact, repeated/retrigger và full-state cancellation trước runtime/G1.

[Bằng chứng và giới hạn](../qa/ST-22-56/README.md). Tái dùng Shoot/MuzzleBurst nguồn, offset socket2mm; chưa thêm projectile/damage/audio/weapon cadence.

Tiếp nối: [ST-22-57](ST-22-57-unit-k-shoot-retrigger.md) kiểm repeated Shoot restart/queue, giữ các policy tradeoff; full-state cancellation vẫn chưa giải quyết.
