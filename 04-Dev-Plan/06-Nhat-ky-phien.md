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

## 2026-12-10: Lượt giờ · Shoot tay phải trên một rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `15def95`, PR #18 DRAFT; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** Run thân/chân tiếp tục khi mask Shoot trên cùng character mixer, giữ source/runtime/G1.
- **OWR:** Worker helper/recipe/21actualGLBchecks; Reviewer nativequat/skin/resources/media; Orchestrator repro/render/canvas/integration.
- **Đã làm:**3derivedactions37/2/2tracks, bodyRunweight1 và haiArmR/ForearmR quaternion blend Run→Shoot;1character+1FXmixer.
- **Bảo toàn:** protectedbody/feet và6216skinvertices nativeRun gap0 trong mẫu;616armweightedvertices không thuộc claim này.
- **Giới hạn:** explicitretriggerweight1→0 có Muzzlejump0,704750986m ở Workerfixture; Reviewerfixturekhác0,618979009m, không gộpmax/C0/gamepolicy.
- **Lifecycle:** explicitShoot/Burst, pausegiữshot/baseclock/weight–FXtiếp; retryreuse/basephase0,12, disposeownedcache/parent; không GPU/GC claim.
- **Core:** Worker21/Reviewer23checks, source-track/slerp oracle riêng; parent21PASS/checks+numeric samples khớp, UUIDsignatures chỉwithinrun.
- **Preview:**79H264frames30fps/9stills,81receipts/74live×14bone/socketnodes; PC/Pixel7click/tap/Step1/30,0errors.
- **Lỗi/sửa:** beta−1,11e−15 gầnsourceend đượcclamp[0,1] ở66; oldhelper/age/clipgiữ, recapturefull. OracleFloat32→Float64 làsửaphépđo riêng.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; cảnh báo Viteconfig-native/bundle cũ. [QA ST-22-66](qa/ST-22-66/README.md).
- **Nguồn:**2GLB vàweighthelperST56ghimSHA, ST65/runtime/data/scripts/tests/package nguyên; không Tripo/model/rig mới.
- **Bàn giao:** helper/recipe/CLI, source/raw/encoded/sampledreview riêng; Story/CONTEXT/kếhoạch/nhậtký/canvas3boards/96media/stamp/checksum.
- **Chặn:** catalogcurl7, provider/login/credits/jobs mới chưa xácminh; không retryactivationMCP sauST64 appfail hoặc generation/balance/purchase.
- **Tiếp theo:** outgoingarm posecarry khiretrigger trên một rig; chưa retiming/p3/contact/aim/art/runtime/perf/G1.

## 2026-12-10: Lượt giờ · Cảnh thử Kai một rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `b029e51`, PR #18 DRAFT; Git sạch/fetch0:0, không tác vụ cũ chạy.
- **Mục tiêu:** native one-character-rig adapter trong cảnh riêng; giữ runtime/G1/asset contract.
- **OWR:** Worker helper/recipe/22checks; Reviewer native/raw/resources/media; Orchestrator repro/renderer/canvas/integration.
- **Đã làm:** một cloned character hierarchy/mixer +một fittedFX mixer, hai tổng;7native actions, explicit clip/burst/advance/reset/dispose.
- **Phân biệt:** full-body control, không retiming/overlay/taper ST55–63; burst nguồn0,200000003s khác runtimecue0,09s; không fire/cadence/gamepolicy.
- **Lifecycle:** pause giữ character clock/fade, FX tiếp tục; retry reuse/globalclocks giữ và Idle/cue reset; dispose uncache/detach owned refs.
- **Core:** Worker22/Reviewer21actualGLBchecks; nativechar+FX oracle,20reuse cycles, copied read/atomic/terminal/constructor fault proof.
- **Lỗi/sửa:** clone dependency trả object nguồn/parented có thể bị cleanup detach; kiểm ownership trướcassign đã sửa và có faultfixtures.
- **Bảo toàn:** runtime/data/scripts/tests/package và sourceGLB không đổi; sharedgeometry/material không dispose; không GPU/GC/perf claim.
- **Preview:**79H264frames30fps+8stills,81rawreceipts; PC/Pixel7 click/tap/explicitStep kiểm activeburst trong pause/retry/dispose,0errors.
- **Repro:** parent22PASS/checks+numeric samples khớp; wholeaudit khác UUIDsignature theo lượt, before/after từng lượt giữ nguyên.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; cảnh báo Vite config-native/bundle cũ. [QA ST-22-65](qa/ST-22-65/README.md).
- **Bàn giao:** helper/recipe/CLI, Story/kế hoạch/CONTEXT/nhật ký, canvas3boards/94media, source/hash/stamp và independent review.
- **Chặn:** catalog curl7, provider/login/credit/job mới chưa xác minh; không retryMCP sau ST64 appfail, không generation/balance/purchase.
- **Tiếp theo:** mask Shoot trên một rig trong cảnh thử; model Tripo đúng concept/motion/contact/art, runtime/fullcontroller/perf/G1 còn chờ.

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
