# ST-22-63 · Vòng đời cảnh review Unit-K

- **Epic / ưu tiên:** EP-22 / Asset P0; tiếp ST-22-62, Three.js r170.
- **Trạng thái:** technical PASS hữu hạn; DRAFT / REVIEW ONLY, chưa controller/runtime/G1.
- **Mục tiêu:** hủy, reset và dispose tài nguyên do cảnh review sở hữu; giữ motion/model nguồn.
- **GDD/ADR:** ADR-003, G1 mở; không chọn luật hủy/cadence gameplay, không thêm QB.

## Files

`05-Assets/prototype-3d/review/kai-unit-k/lifecycle-study/`, `04-Dev-Plan/qa/ST-22-63/`, canvas và tài liệu tiến độ/nhật ký.

## Nghiệm thu kỹ thuật

- [x] Active dùng frozen62/p3, cancelled dùng live base55 cùng clock; VFX gắn sau captures, chỉ selected effective flash.
- [x] Monotonic advance/cancel/reset/dispose; event halfopen/strictcancel, hai firetie callorders, generation guard và terminal dispose rõ.
- [x] Worker33checks/25fixtures/632trace/64fire; Reviewer36nhóm kiểm và toàn dữ liệu đối chiếu độc lập.
- [x] Reference thật733mixers/224mounts/509roots đã nghỉ có cache0/detach; rapid13→cancel1→dispose0,20resetepochs giữ13active.
- [x] Source/defaultTRS/tracks/19protected files giữ nguyên; không dispose sharedgeometry/material, không claim GPU/GC/performance.
- [x] Một movie mới676frames/18stills; actual source/base/FX, operation clock và encoded/sampled visual review riêng; parent byte-exact/12guards/game/studio checks.
- [ ] Hard cancel còn posejump tới0,564618m; chưa C0/naturaltransition/art/contact. Full game-state/pause/retry/room teardown và runtime/G1 còn chờ.

**Reviewed by:** independent lifecycle/resource/raw Reviewer và media Reviewer; Orchestrator integration. [QA](../qa/ST-22-63/README.md). Quyết định AI: cancel cắt về base chỉ để kiểm ownership trong cảnh thử, chưa là cancellation policy của game. Model/rig Tripo mới chờ provider.
