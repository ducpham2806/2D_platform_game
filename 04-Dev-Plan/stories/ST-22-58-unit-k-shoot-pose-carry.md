# ST-22-58 · Giữ pose tay ở điểm Shoot retrigger

- **Epic / ưu tiên:** EP-22 /Asset P0; phụ thuộc ST-22-57.
- **Trạng thái:** DRAFT / REVIEW ONLY; technical PASS, chưa chọn runtime/weapon policy hoặc nghiệm thu art/G1.
- **Loại / engine:** Visual asset study, Three.js r170 từ lockfile thực tế; không đổi hot-path game.
- **Mục tiêu:** bỏ bước nhảy pose tay tại request mới, giữ base/global clocks và lịch VFX/fire nguồn.
- **GDD/ADR:** hướng platformer3D ADR-003; G1 còn mở. Không thêm luật gameplay/QB; frozen art-preview planner replacement-before-fire giữ nguyên.
- **File:** gói pose-carry-study, QA ST-22-58, canvas motion library, tài liệu tiến độ/nhật ký.

## Nghiệm thu kỹ thuật của bản thử

- [x] Reuse frozen57/56/55, chỉ postblend hai local quaternion; raw snapshot tại cut và native pose tại bridge end.
- [x] Carry bắn dồn lấy outgoing đã sửa; same-time zero intervals/first/gap/end tie được kiểm.
- [x] 126 kiểm độc lập /24profile, toàn9532Workerrows+48eventrows kiểm raw riêng.
- [x] Protected body/feet theo base, candidate C0 cut và native identity ở aim/fire được đo riêng; hard jump giữ làm control.
- [x] Event/flash cũ tắt theo frozen schedule; sample/advance giữ partition/seek semantics.
- [x] 548frame+19still, 1134panelposes/currentMuzzle/FX/visibility, encodedPTS và sampledvisual có review.
- [x] Parent reproduction/guard và game/studio checks đạt; source/GLB/runtime giữ nguyên.
- [ ] Vận tốc/C1, mỹ thuật/aim/contact trong context; full-state cancellation, runtime/performance/weapon cadence/G1.

[Bằng chứng và giới hạn](../qa/ST-22-58/README.md). Reviewed by OWR core Reviewer +media Reviewer; Orchestrator integration. Quyết định riêng của AI: captured local pose easing0,06/0,12s chỉ là candidate review; không coi C0 là C1 hoặc tự chọn nhịp bắn của game. Tripo mới chờ provider.

Tiếp nối: [ST-22-59](ST-22-59-unit-k-velocity-audit.md) đo finite velocity: default và rapid còn mismatch dù C0; cần candidate giữ vận tốc, không đánh dấu art/C1 đã đạt.
