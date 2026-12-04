# ST-22-60 · Candidate nối pose và vận tốc góc khi bắn lại

- **Epic / ưu tiên:** EP-22 /Asset P0; phụ thuộc ST-22-58/59.
- **Trạng thái:** technical PASS hữu hạn; DRAFT, rapid arc tradeoff chưa duyệt art/runtime/G1.
- **Loại / engine:** Visual asset study, Three.js r170; không đổi hot-path game.
- **Mục tiêu:** giảm vận tốc mismatch tại cut, giữ pose/base và native aim/fire.
- **GDD/ADR:** ADR-003 hướng3D; G1 mở. Không thêm luật gameplay/QB; frozen art-preview restart/fire schedule giữ nguyên.
- **File:** velocity-carry-study, QA ST-22-60, canvas và tài liệu tiến độ/nhật ký.

## Nghiệm thu kỹ thuật của candidate

- [x] Reuse frozen factories/topology/clock/math; recursive captured raw pose+finite angular velocity, adaptive step nằm trong outgoing branch.
- [x] Cut raw pose, protected skin/body/feet và native aim/fire bảo toàn trong phạm vi mẫu; ledger/cursor semantics giữ nguyên.
- [x] 288 kiểm/55profile/90seam;7.560pose+7.560metric rows (actual/base) và116ledger kiểm raw riêng.
- [x] Finite Muzzle gap default2,736e−5m/s, rapid6,634e−6/1,932e−5m/s; baseline cũ giữ để so, không gọi universal C1.
- [x] Integrity raw18.809mẫu ghi tradeoff rapid trajectory deviation345,121mm tại0,35s; không giấu để nhận motion đạt.
- [x] Preview default+rapid mới1.054frame/39still,2.186panelposes/7.610actorstates, raw/encoded/sampled visual có review.
- [x] Parent byte-exact reproduction/12guards và game/studio checks đạt; source/GLB/runtime giữ nguyên.
- [ ] Review/giảm rapid arc deviation, contact/aim/natural motion trong context; fullstate/runtime/performance/weapon policy/G1.

[Bằng chứng và giới hạn](../qa/ST-22-60/README.md). Reviewed by independent core/integrity Reviewer và media Reviewer; Orchestrator integration. Quyết định AI: constant angular prediction/quintic blend và capture step1/15360s chỉ là candidate review, chưa chọn gameplay cadence hoặc C1/art threshold. Tripo mới chờ provider.

[Tiếp ST-22-61](ST-22-61-unit-k-tapered-velocity.md): integrated taper3 giảm max deviation vs oldC0 còn170,308mm trong mẫu; remaining arc và acceleration vẫn cần review.
