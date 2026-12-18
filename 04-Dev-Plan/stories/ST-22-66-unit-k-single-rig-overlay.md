# ST-22-66 · Shoot tay phải trên một rig

- **Epic / ưu tiên:** EP-22 / Asset P0, tiếp ST65; Three r170/OhMyGame beta.5.12 đã ghim.
- **Trạng thái:** PASS kỹ thuật hữu hạn; DRAFT/REVIEW ONLY.
- **GDD/ADR:** ADR-003; G1 mở, không thêm luật biên/gameplay hoặc đổi thiết kế cốt lõi.
- **Mục tiêu:** native Run của thân/chân tiếp tục khi chỉ ArmR/ForearmR quaternion nhận Shoot trên cùng mixer.

## Files

`05-Assets/prototype-3d/review/kai-unit-k/single-rig-overlay-study/`, `04-Dev-Plan/qa/ST-22-66/`, canvas và tiến độ/nhật ký. Runtime/GLB nguồn giữ nguyên.

## Nghiệm thu

- [x] Một cloned hierarchy +character mixer; ba action in-memory Run.body37/Run.arm2/Shoot.arm2, cộngmột fittedFX mixer; hai mixer tổng.
- [x] Khớp nativeRun cho thân/chân và skin không chịu arm subtree; masked quaternions khớp sourceRun/Shoot interpolation và quintic envelope đã ghim.
- [x] Explicit Shoot/Burst, không fire/cadence; pause giữ authored clocks/weights, FX tiếp tục; retry reuse/resetbasephase, dispose ownedcache/parent.
- [x] ActualGLB Worker/Reviewer và parentrepro, nguồn/inputhash nguyên; invalid/ownership/terminal/readpurity.
- [x] Movie79frames/PC+Pixel7ngang/explicitStep, rawallbones/FX/encoded/sampledvisual review và cổng game/assets/nativecanvas.
- [ ] Chưa continuity khi retrigger, targetaim/contact/art/G1; chưa retiming/p3 parity hoặc production integration/performance.

**Reviewed by:** independent single-rig mask/native/skin/resource/media Reviewer và Orchestrator. [QA](../qa/ST-22-66/README.md). VFX dùng clip nguồn~0,20s, cue game0,09s không đổi. Mọi trigger là lịch review, chưa luật bắn.
