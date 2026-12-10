# ST-22-69 · Đo vận tốc tại retrigger trên một rig

- **Epic:** EP-22 Asset P0; Three r170 / OhMyGame beta.5.12 đã ghim.
- **Trạng thái:** DONE cho diagnostic hữu hạn; motion DRAFT / REVIEW ONLY, không thay source.
- **Nền:** `e618fd45fad28d4b12114a1739991434fb410658`; frozen67 đã có independent review68.
- **GDD/ADR:** ADR-003, G1 mở; hợp đồng GLB runtime giữ nguyên.

## Phạm vi

Đo hữu hạn hai phía của cut và surviving bridge-end trên nguyên helper67. Tách old/new anchor, positional jump và branch velocity; không lấy jump/h làm vận tốc. Quaternion diagnostics dùng spatial-parent rotation vector trên bản sao chuẩn hóa, không sửa source pose. Công thức và grid nằm trong recipe diagnostic riêng; không chọn fire/cadence/gameplay policy.

Source package dự kiến `05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-audit/`; [QA69](../qa/ST-22-69/README.md) lưu raw, báo cáo, biểu đồ, review và bảo toàn. Worker/Reviewer ghi scratch riêng, parent Orchestrator tích hợp; frozen source67/QA67/QA68 và runtime không đổi.

## Nghiệm thu

- [x] Raw pose/metric có lineage và units, bốn h, hai anchor riêng; cut và bridge-end chỉ khi có interval hợp lệ.
- [x] Muzzle/Pelvis/FootL/FootR m/s; ArmR/ForearmR local spatial-parent rad/s; keys/wrap/fade/bridge/explicit-command boundary flags.
- [x] Math fixtures độc lập, byte reproduction, prewrite guards và source integrity đạt; diagnostic execution khác motion acceptance.
- [x] 17independent review groups raw/formula/scenario/source/plot; parent baoutputs byte-identical và3biểu đồ đối chiếu raw.
- [x] Game/docs/assets/native canvas checks, protection/checksum và nhật ký hoàn tất.
- [ ] C1/C2/natural motion/whole-domain C0/target aim/contact/art/runtime/performance/G1 chưa nghiệm thu.

**Reviewed by:** `/root/carry_audit_reviewer`,17groups [đạt hữu hạn](../qa/ST-22-69/reviewer/review.md); parent Orchestrator kiểm reproduction/integration. Không dùng kết quả study nhiều rig ST59–61 để suy kết quả một rig.
