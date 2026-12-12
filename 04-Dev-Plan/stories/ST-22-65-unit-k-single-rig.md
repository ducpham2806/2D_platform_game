# ST-22-65 · Single character rig review

- **Epic / ưu tiên:** EP-22 / Asset P0, tiếp ST64; Three r170, OhMyGame beta.5.12 đã ghim.
- **Trạng thái:** PASS kỹ thuật hữu hạn; DRAFT/REVIEW ONLY.
- **GDD/ADR:** ADR-003; G1 mở, không đổi luật biên hoặc thiết kế cốt lõi.
- **Mục tiêu:** cảnh thử một hierarchy nhân vật + mixer riêng cho fitted FX, quan sát pause/retry/dispose trước tích hợp.

## Files

`05-Assets/prototype-3d/review/kai-unit-k/single-rig-study/`, `04-Dev-Plan/qa/ST-22-65/`, canvas, Story/tiến độ/nhật ký. Không đổi runtime hoặc GLB.

## Nghiệm thu

- [x] Một bản sao hierarchy nhân vật/character mixer, một mount/effect mixer, hai mixer tổng; bảy action native, copied diagnostics chỉ đọc.
- [x] Pause giữ character clock/fade nhưng sourceFX tiếp tục; retry reuse/reset Idle/flash, dispose terminal/idempotent/uncache/detach, không sharedresource dispose.
- [x] Worker22/Reviewer21actualGLBchecks, parent22reproduction; constructor failure không nhận ownership của input nguồn.
- [x] Movie79frames/8stills, PC/Pixel7ngang click/tap/explicitStep; source/rawFX/alignment/encoded/sampledvisual review riêng.
- [x] Cổng asset/game checks và runtime/source hash giữ; native OhMyGame canvas, progress/nhật ký cập nhật.
- [ ] Không parity ST55–63 advanced motion/overlay, không motion/aim/contact/art acceptance hoặc game fire/cadence policy.
- [ ] Chưa runtime integration, BFcache/GPU/GC/performance/máy thật/G1 hoặc model Tripo mới.

**Reviewed by:** independent single-rig/native/resource/media Reviewer và Orchestrator; [QA](../qa/ST-22-65/README.md). Quyết định review: burst dùng đầy đủ clip nguồn~0,20s, không đổi cue0,09s hiện tại. Tiếp theo mask Shoot trên một rig trong cảnh thử riêng, giữ cổng asset/G1.
