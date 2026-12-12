# ST-22-70 · Velocity carry trên một rig

- **Epic:** EP-22 Asset P0; Three r170 / OhMyGame beta.5.12 đã ghim.
- **Trạng thái:** DONE trong phạm vi review hữu hạn; candidate DRAFT / REVIEW ONLY.
- **Nền:** `d61aacb970493168eec0ec3ed8025182ba052f89`; source67 và diagnostic69 đóng băng.
- **GDD/ADR:** ADR-003, G1 mở; không thay hợp đồng GLB runtime hoặc game policy.

## Phạm vi

Candidate riêng mang actual outgoing pose và local spatial-parent angular velocity của ArmR/ForearmR khi ngắt Shoot. Dùng integrated taper3 và quintic bridge0,12s sang current moving native target. Read-only native samplers và private bridge math ước lượng rate theo authored time; không seek mixer, tạo thêm rig/mixer hoặc tăng history theo số trigger. Pause giữ authored state/rate, khác wall-time velocity khi đang đứng hình.

Source dự kiến `05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-carry-study/`; [QA70](../qa/ST-22-70/README.md) giữ numeric/raw/media/ảnh mới. OWR: Worker implementation/diagnostic trong scratch riêng, Reviewer độc lập, parent Orchestrator render/reproduce/integration.

## Nghiệm thu

- [x] Sampler/native parity, actual pose capture và spatial-parent omega; stable taper, finite/representable h, same-time/near-start semantics rõ.
- [x] Một character rig/mixer +một fittedFX mixer;37/2/2tracks và mask hai quaternion; native cache restoration, protected body/feet và nguồn giữ.
- [x] Cùng10profile/19seams/4h với diagnostic69, raw row lineage/nativeRun vectors/keyflags; đo finite gap và đánh đổi quỹ đạo so frozen67.
- [x] Recursive/dt0/pause+FX/reset refs/invalid/read purity/constructor/dispose/source checks phù hợp; không dùng endpoint easing làm C1 proof.
- [x] New paired PC/Pixel7 capture/raw/encoded/stills, independent core/media review và parent reproduction đạt phạm vi đã nêu.
- [x] Game/docs/assets/native canvas checks, protection/checksums và nhật ký hoàn tất.
- [ ] C1/C2/whole-domainC0/natural motion/target aim/contact/art/runtime/performance/G1 chưa nghiệm thu.

**Reviewed by:** `/root/carry_audit_reviewer`,23core/6media [đạt hữu hạn](../qa/ST-22-70/reviewer/review.md), có23rd regression cho historicalleft ở completedbridge. Không suy số liệu ST61 nhiều rig sang candidate này hoặc đưa thông số study thành gameplay threshold.
