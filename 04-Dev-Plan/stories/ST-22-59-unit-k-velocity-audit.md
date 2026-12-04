# ST-22-59 · Đo vận tốc tay qua Shoot retrigger

- **Epic / ưu tiên:** EP-22 /Asset P0; phụ thuộc ST-22-58.
- **Trạng thái:** audit kỹ thuật PASS; motion velocity mismatch còn NEEDS WORK, DRAFT / REVIEW ONLY.
- **Loại / engine:** QA asset diagnostic, Three.js r170; không thay motion, runtime hoặc hot-path.
- **Mục tiêu:** phân biệt pose C0 với giữ vận tốc trước khi đánh giá độ mượt.
- **GDD/ADR:** ADR-003 hướng3D; G1 còn mở. Không thêm luật gameplay/QB, frozen art-preview restart/fire schedule giữ nguyên.
- **File:** velocity-audit package, QA ST-22-59/plots, canvas và tài liệu tiến độ/nhật ký.

## Nghiệm thu kỹ thuật của audit

- [x] Tách old/new anchor và pose jump khỏi finite branch velocity; quaternion normalize bản sao diagnostic, không sửa pose.
- [x] 34profile/51seam/7h,4.284pose+4.284metric rows (actual+base),72ledger có đối chiếu độc lập.
- [x] 91kiểm; units/frame/hidden-continuation flash/key distance/boundary flags minh bạch.
- [x] Default cut gap0,307300m/s và rapid8,289872/1,735171m/s được giữ làm kết quả cần cải thiện, không gọi motion đạt.
- [x] Ba biểu đồ PNG/SVG có data/hash và review; ST58 movie chỉ tham chiếu nguyên hash, không giả fresh3D/rapid playback.
- [x] Parent byte-exact reproduction/12guards và game/studio checks đạt; source/GLB/runtime giữ nguyên.
- [ ] Candidate mang vận tốc outgoing, native source knots/độ mượt/contact/aim trong context; art/runtime/G1.

[Bằng chứng và giới hạn](../qa/ST-22-59/README.md). Reviewed by independent core/plot Reviewer, Orchestrator integration. Quyết định riêng của AI: diagnostic second-order stencil với7h, không chọn threshold tự nghiệm thu mỹ thuật/C1 hoặc thay weapon cadence. Tripo mới chờ provider.

Tiếp nối: [ST-22-60](ST-22-60-unit-k-velocity-carry.md) candidate giữ pose/ước lượng vận tốc góc, giảm finite mismatch nhưng đổi rapid arc đáng kể; chưa universal C1/art acceptance.
