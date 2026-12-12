# ST-22-64 · Chẩn đoán vòng đời Kai trong runtime

- **Epic / ưu tiên:** EP-22 / Asset P0; tiếp ST-22-63, Three.js r170.
- **Phạm vi:** quan sát runtime hiện tại; không tích hợp adapter nhiều rig hoặc thay model/animation/VFX.
- **GDD/ADR:** ADR-003, G1 mở; không đổi luật biên, cadence, physics hay chọn cancellation policy.

## Files

`game/src/prototype3d/{models,view,main}.ts`, `game/tests/kai-actor-snapshot.test.ts`, `game/scripts/smoke-check.mjs`, [QA](../qa/ST-22-64/README.md), canvas và tiến độ/nhật ký.

## Nghiệm thu

- [x] Snapshot chỉ cấp phát khi đọc, gồm clip/mixer clock/root/action/flash bằng plain-value copies; đọc không tick, sample hoặc cập nhật matrix.
- [x] Chỉ nối vào `cv3d().kaiPose` với `debug=1`; giữ debug khi chuyển phòng. Không mở rộng bridge OhMyGame hoặc thêm quyền điều khiển game.
- [x] Test GLB thật chứng minh copy isolation, read purity, pause giữ authored clock/flash vẫn hết hạn, retry reset Idle và shot counter nhưng giữ mixer clock.
- [x] Built smoke PC + Pixel 7 ngang, hai phòng × model/gray: pause/resume/retry; link PC đi/về tạo document mới; URL thường không có debug/bridge.
- [x] Review độc lập đối chiếu runtime một mixer với review lifecycle ST63; protected data/logic/GLB giữ hash.
- [ ] Chưa kiểm browser history/BFcache, pagehide/visibility lifecycle bằng browser, GPU/GC/dispose, máy thật/performance/G1.

Không thay toàn bộ actor vào pause snapshot: root/yaw smoothing vẫn cập nhật, chỉ mixer ngừng tick. `action.paused` có thể false và `running` true khi phase paused; phải đọc clock để biết authored pose có tiến hay không. Sau `resetShotFlash()` cue đã ẩn nhưng opacity còn giá trị trước đó cho tới render tiếp. Đây là hành vi cũ đã được quan sát, không phải luật mới.

**OWR:** Worker getter/test, Reviewer runtime/mapping và browser evidence, Orchestrator smoke/integration. Tripo model/rig mới chưa xác minh vì catalog không phản hồi; không gửi generation/balance/purchase. Tiếp theo chuẩn bị adapter một rig trong cảnh thử riêng, giữ nghiệm thu art/contact/motion và G1 độc lập.
