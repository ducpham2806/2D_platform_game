# ST-22-67 · Outgoing arm pose carry trên một rig

**DRAFT / SELF-VERIFIED · independent review NOT VERIFIED.** Nền `abd1798`, nhánh `feat/ohmygame-studio-integration`, PR #18 draft. [Nguồn/recipe](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-pose-carry-study/README.md). Một rig/character mixer và một fittedFX mixer/session; đây là cảnh thử riêng, chưa thay runtime/model/GLB hoặc cổng G1.

## Kết quả hữu hạn

- [15 kiểm nội bộ GLB thật](core-audit.json): mẫu ST66 characterclock0,42s/shotage0,25s có jumpMuzzle **0,7047509862732555m→0** ngay tại trigger. Bridge giữ actual local pose của hai khớp tay, rồi chuyển sang native target đang chạy qua0,12s.
- [Paired browser self-audit](media-audit.json):81rows mỗi variant,74live rows; clocks/actions/shot/burst/resources khớp control, protected local/world transforms gap0 trong các rows, native pose sau bridge gap0. Trong lịch movie, cut tạiwall0,90s có **0,5303383643549041m→0**. Đây là fixture khác, không gộp thành max với mẫu core.
- Kiểm skin tại một bước bridge:6.216vertex không chịu nhánh ArmR có gap0 so frozen66; không nhận bảo toàn616armweightedvertices hoặc continuous contact.
- Cache-native restoration được kiểm bằng8lần advance0 và recursive interruption; pause giữ actual pose/carry age trong khi sourceFX tiếp tục. Reset reuse/globalclocks, dispose action/binding cache0 và detach owned refs.
- [Game checks](game-checks.json):895tests/78files, lint/format/build/assets; docs-check/native project/preview/canvas đạt, ba board/98media; [native log](studio-check.txt). [Source/runtime protection](protected-files.json) giữ frozen66/oldweight/GLB và runtime/data/scripts/tests/package.

## Bằng chứng hình

[Video so sánh](media/compare.mp4): CONTROL66 bên trái / CARRY67 bên phải,1920×576/30fps,79frames, ghép từ hai lượt capture riêng cùng lịch/camera. Hai video nguồn: [control](media/control/single-rig-preview.mp4), [candidate](media/candidate/single-rig-preview.mp4). Mỗi lượt một character+FX mixer; video ghép không chứng minh bốn mixer đồng thời hoặc hiệu suất.

[Control tại cut](media/control/pc-cut.png) · [candidate tại cut](media/candidate/pc-cut.png) · [bridge đang pause](media/candidate/pc-paused-carry.png) · [sau bridge](media/candidate/pc-post-bridge.png) · [touch retry](media/candidate/touch-retry.png).

Lịch review: Shoot0,30; Burst0,48; pause0,52→0,80; retrigger0,90; Burst0,92; pause giữa carry0,94→1,04; Burst1,18; reset1,80; dispose2,40. Candidate bridgeage0,04 đứng qua các frame29/30/31 trong khi FX chạy; bridge kết thúc trước mẫu burst1,18 và native target khớp control sau1,12. TriggerBurst vẫn độc lập, không tự nối fire/cadence.

PC960×576 và Pixel7landscape dùng click/tap +Step1/30s; cả hai variant kiểm pause/FX/retry/dispose,0browser errors/warnings. Raw reports ([candidate](media/candidate/render-report.json), [control](media/control/render-report.json)) ghi14bone/socket nodes/liveactor, FX local/world/visibility/bounds và actual before/after cut snapshots. Parent đã mở các ảnh cut hai bên, pausedcarry và touchretry, cùng frame27 trích từ video ghép. Đây là sampled visual self-review, không continuous playback/art acceptance hoặc máy thật. Các still khác được giữ cho lượt review độc lập tiếp theo.

## Giới hạn và điểm chặn

[OWR status](review-status.json): Worker báo **workspace agent out of credits**; sau reconnect không có file ST67/reviewer artifact được phục hồi. Parent thực hiện implementation/test/self-review theo fallback tuần tự của Game Studio router. **Không có review độc lập mới**, không gọi các kiểm nội bộ là independent PASS. Credit này khác Tripo; không mua/refill hoặc gửi generation.

Bản thử chỉ giữ pose tại các cut đã kiểm. Không mang vận tốc, chưa chứng minh C1/C2/natural motion hoặc toàn miền C0, chưa retiming/velocity/taper parity, target aim/contact/mỹ thuật, GPU/GC/heap/performance/BFcache hoặc G1. Cần review độc lập code/raw/media trước khi nâng trạng thái hoặc xem xét tích hợp. [Provider status](provider-status.json): catalog local curl7, Tripo login/credits/jobs chưa xác minh; không kích hoạt MCP lặp lại sau ST64 app could not start. Native canvas validation tách biệt với public MCP/provider.

## Chạy lại

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-pose-carry-study/verify-study.mjs /path/to/repo /external/core
node 04-Dev-Plan/qa/ST-22-67/render-pose-carry.mjs /path/to/repo /path/to/study /external/candidate
node 04-Dev-Plan/qa/ST-22-67/render-pose-carry.mjs /path/to/repo /path/to/study /external/control --control
node 04-Dev-Plan/qa/ST-22-67/verify-media.mjs /external/candidate /external/control /external/audit.json
ffmpeg -i /external/control/single-rig-preview.mp4 -i /external/candidate/single-rig-preview.mp4 -filter_complex hstack=inputs=2 -c:v libx264 -crf 18 -pix_fmt yuv420p /external/compare.mp4
cd game
npm test && npm run lint && npm run format:check && npm run build && npm run docs-check && npm run assets-check
npm run studio:check -- /path/to/ohmygame
```

[Stamp](stamp.txt) · [scope](review-scope.json) · [checksums](SHA256SUMS). Tiếp theo hoàn tất review độc lập khi agent khả dụng, rồi đo vận tốc/đánh đổi tại retrigger trước quyết định motion; model/rig Tripo và G1 vẫn chờ.
