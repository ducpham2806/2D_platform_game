# Nhật ký phiên làm việc

Quy tắc bắt buộc (xem `CLAUDE.md`): cuối mỗi phiên thêm một mục mới lên **đầu** danh sách bên dưới.

Để giảm token đầu phiên:

- File này chỉ giữ **tối đa 3 mục mới nhất**. Khi thêm mục mới mà vượt 3, chuyển mục cũ nhất lên đầu `04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md` (không sửa nội dung).
- Mỗi mục ngắn gọn, khoảng 15 dòng: chi tiết kỹ thuật thuộc về commit và `game/CONTEXT.md`, không chép lại ở đây.
- Mục "Tiếp theo" của mục mới nhất là nơi phiên sau bắt đầu.

Mẫu:

```
## YYYY-MM-DD: <tiêu đề ngắn>
- Nhánh / commit:
- Mục tiêu:
- Đã làm:
- File chính:
- Quyết định:
- Lỗi tìm thấy / đã sửa:
- Kiểm tra: test, lint, format, build, chạy thử
- Còn dở / chưa làm:
- Tiếp theo:
```

---

## 2026-12-10: Lượt giờ · Chẩn đoán runtime Kai

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `a67243e`, PR #18 DRAFT; Git sạch/fetch0:0, không chạy chồng.
- **Mục tiêu:** đối chiếu pause/retry/roomlinks với ST63 trước adapter một rig; giữ G1/asset contract.
- **OWR:** Worker snapshot/test; Reviewer runtime/raw/mapping/browser; Orchestrator smoke/OhMyGame/integration.
- **Đã làm:** plain-value `KaiActor.snapshot` → `view.kaiSnapshot` → `cv3d().kaiPose` chỉ debug=1, giữ debug qua roomlinks.
- **Bảo toàn:**33GLB/data/logic/input/bridge byte-identical; không tick/sample/matrix update trong getter, bridge OhMyGame không mở rộng.
- **Quan sát:** pause giữ authored clock/fade, flash/yaw tiếp tục; retry reset Idle/shot nhưng giữ mixer clock; link tạo document mới.
- **Kiểm độc lập:**5test GLB thật +16Reviewerchecks,1.000reads/copy writes/rawpose; chưa GPU/GC/dispose/BFcache claim.
- **Browser:**8/8 PC/Pixel7 ngang ×hai phòng×model/gray;4PC linkhops/newdocument;0JS/console/networkerrors.
- **Phạm vi flash:** browser cue đã tắt trước pause; activeflash decay được kiểm trong actualGLB tests/Node proof.
- **Lỗi/sửa:** harness chờ Idle sau ready để tránh đọc trước frame đầu; không đổi runtime behavior.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-64](qa/ST-22-64/README.md), Story/CONTEXT/kế hoạch/canvas; source/hash/stamp và review riêng.
- **Chặn:** publicMCP app could not start/canvas nativePASS; catalog không kết nối (curl7), provider/login/credit/task mới chưa xác minh; không generation/balance/purchase.
- **Tiếp theo:** adapter một rig trong cảnh thử riêng; tạo hình đúng concept/contact/motion, fullcontroller/runtimeperf/G1 còn chờ.

## 2026-12-04: Lượt giờ · Vòng đời cảnh review Kai

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `b44744a`, PR #18; Git sạch/fetch0:0, automation trùng gộp cùngST63; envrestart đã chờready và kiểm lại.
- **Mục tiêu:** cancel/reset/dispose owned review state, giữ source/model/runtime/G1.
- **OWR:** Worker session/CLI; Reviewer lifecycle/resource/raw/allrows; Reviewer media; Orchestrator repro/render/canvas/integration, scratch tách.
- **Đã làm:** frozen62/p3 episode +livebase55, FX saucaptures; monotonicclock, generationguard, strictcancel/firetie và terminaldispose rõ.
- **Core:**33Worker/36Reviewergroups,25fixtures/632trace+64fires;19protectedfiles/defaultTRS/tracks giữ hash.
- **Cleanup:** refthật733mixers/224mounts/509roots đã nghỉ cache0/detach/defaults; rapid13→cancel1→dispose0,20resetepochs cùng13active.
- **Failures:** stale/invalidatomic, hai firetiecallorders, Worker5faultpaths/Reviewer4postconstructionfaultfixtures; sharedgeometry/material không dispose, không GPU/GCclaim.
- **Hardcut:** maxfixtureMuzzlejump0,5646178998m defaultflash; rapidmovie0,5616348747m tại0,535s; chưa C0/naturaltransition/gamepolicy.
- **Preview:** một movie676frames/18stills,1.388panelreceipts/1.213livecharacterposes; cancel/reset/replay/dispose có raw/encoded/sampled review.
- **Lỗi/sửa:** renderer đầuFAIL dohaiThreeinstances; staticimport vàrecapture toàn bộ. Replayfirestillwall1,32 localfire+1ULP, không epsilon-bậtflash/exactclaim.
- **Tái lập/kiểm tra:** parent JSON/gzip/ledger/operations byte-exact,12guards;890test/77file, lint/format/build/docs/assets/native/publicMCP đạt, cảnh báoVitecũ.
- **Bàn giao:**[QA ST-22-63](qa/ST-22-63/README.md), Story/kế hoạch/CONTEXT/canvas ba board/92media;stamp/checksum, PR DRAFT.
- **Chặn:** catalog3D0/cloudsign_in_required; chưaTripo model/rig mới, khônggeneration/balance/credit/mua gói.
- **Tiếp theo:** đối chiếu pause/retry/chuyển phòng với lifecycle trước đườngtíchhợpmộtrig; fullcontroller/art/aim/contact/runtime/perf/G1 còn chờ.

## 2026-12-04: Lượt giờ · Đối chiếu Muzzle với native cùng thời điểm

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `57852e6`, PR #18; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** làm rõ remaining arc/aim bằng guides, giữ motion/model/runtime/G1.
- **OWR:** Worker wrapper/CLI; Reviewer raw/allrows; Reviewer media; Orchestrator repro/render/canvas/integration, scratch tách.
- **Đã làm:** candidate frozen61 và native57 coordinator riêng; đo Muzzle world+Y, góc atan2, socket/2mtip separation; reference không oldC0/target.
- **Dữ liệu:**59Worker/57Reviewerchecks,52profiles/19.276trace+112ledger;80effectivefire/3.320flash/100activeaim eventrows kiểm raw.
- **Kết quả:** rapid p3 max22,880° vs constant35,962° so native; allprofile cùng59,927°/socket0,559159m/tip2,548689m tại commoncutB0,72.
- **Lỗi/sửa:** sửa làm tròn góc và tách actual/metric residual; arc vsoldC0 nhỏ hơn không tự là aimđạt; không claim p3 giảm mọimax. Guide2m không range/projectile/target/hit/miss.
- **Native:** ngoài ownbridge/activeaimfire/flash actual-native gap0 trong mẫu; bridge0,12 trướcaim0,13/fire0,18, chưa nghiệm thu hướng tới enemy.
- **Preview:** hai movie1.054frames/41stills,2.190panelposes/7.626states; mọi field motion/feet/FX cũ khớp61, guidesgeometry/encoded/sampledvisual đạt.
- **Precision:** raw position≤9,603e−13m/direction≤3,907e−13; Float32line quantization≤0,132µm tách riêng, guideamber trùngđècyan/tipcóthểsauHUD.
- **Bảo toàn/tái lập:**17protectedfiles/defaultTRS/tracks/năm runtimeGLB giữ hash; parent JSON/gzip/ledger byte-exact,12reproguards đạt.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-62](qa/ST-22-62/README.md), Story/kế hoạch/CONTEXT/canvas ba board/87media, stamp/checksum; PR DRAFT.
- **Chặn:** catalog3D0/cloudsign_in_required; chưa Tripo model/rig mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** rà full-state cancellation/reset và chuẩn bị quyết định motion; art/targetaim/contact/runtime/perf/G1 còn chờ.
