# ST-22-57 · So sánh Shoot restart và queue

- **Epic / ưu tiên:** EP-22 /Asset P0; phụ thuộc ST-22-56.
- **Trạng thái:** DRAFT / REVIEW ONLY; technical checks PASS, art/weapon/runtime policy chưa chọn.
- **Loại / engine:** Visual asset study, Three.js r170 từ lockfile thực tế; không thay hot-path game.
- **Mục tiêu:** người review thấy rõ pose/VFX và latency khi bắn lần hai trước khi Shoot cũ kết thúc.
- **GDD/ADR:** hướng platformer3D ADR-003; G1 giữ mở. Không thêm luật gameplay/QB; replacement-before-fire là fixture art-preview riêng, chưa thay luật bắn runtime.
- **File:** gói `retrigger-study/`, QA `ST-22-57/`, canvas motion library/asset manifest và tài liệu tiến độ/nhật ký.

## Nghiệm thu kỹ thuật của bản thử

- [x] Planner hữu hạn /ID idempotence/conflict/tie; restart suppression và queue delay có ledger.
- [x] Event intervals(a,b], seek không phát game effects hoặc thay cursor; advance partition không trùng event.
- [x] Base clock global; reuse frozen overlay/clock, mỗi rig clone từ original defaults trước FX, một rig hiện.
- [x] 88 kiểm độc lập /16profile;7.064Workerrows+32eventrows đối chiếu raw độc lập; protected body/feet theo base trong mẫu.
- [x] Cut diagnostic: queuegap0, restart skin590,110mm/Muzzle559,159mm worst; không che policy tradeoff.
- [x] Preview692frame+19still;1.422panelposes/FX/currentMuzzle/visibility, encodedPTS và sampled visual được review.
- [x] Reproduction byte-exact,12guard/reprochecks; source/GLB/runtime giữ hash; game/studio checks đạt.
- [ ] Duyệt mỹ thuật/aim/contact, giảm restart arm jump và chọn weapon cadence; full-state cancellation/runtime/G1.

[Bằng chứng, OWR và giới hạn](../qa/ST-22-57/README.md). Quyết định riêng của AI: dùng cloned-rig adapter hữu hạn để tái dùng helper đóng băng, không chọn hai policy cho game. Chưa nghiệm thu hiệu năng/điện thoại/Electron hoặc continuous contact; model Tripo mới chờ provider.

Tiếp nối: [ST-22-58](ST-22-58-unit-k-shoot-pose-carry.md) kiểm local pose carry để giữ C0 tại cut, vẫn dùng restart event schedule cũ; vận tốc/full-state cancellation còn chờ.
