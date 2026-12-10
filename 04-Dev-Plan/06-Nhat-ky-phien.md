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

## 2026-12-10: Lượt giờ · Outgoing pose carry · self-verified

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `abd1798`, PR #18 DRAFT; gộp hourlytrùng, Git sạch/fetch0:0 trước67.
- **Chặn OWR:** Worker báo workspaceagent outofcredits; sau reconnect không phục hồiST67/reviewerartifact, không retryagent/mua credit.
- **Cách tiếp:** parent làm implementation/test/self-review tuần tự theo routerfallback; **independentreview NOT VERIFIED**, không OWRindependentPASS.
- **Đã làm:** fork66 nguyênnguồn, outgoing ArmR/ForearmRpose→currentnative quaquinticbridge0,12s khi interrupt; firstshot giữ66.
- **Cache:** restore native trước validcharupdate rồi capture native/applycarry; rejectinvalid trướcposemutation, tránh PropertyMixer skip-write feedback.
- **Core:**15selfgroups actualGLB: samplecut0,704750986m→0, dt0/recursive/pause/reset/invalid/source/dispose, một mẫu6216skinvertices gap0.
- **Browser:** mỗivariant79frames/81rows PC/Pixel7; moviecut0,530338364m→0 tạiwall0,9; pairedprotected/native ngoài bridge gap0 trong rows.
- **Lifecycle:** bridge/authoredpause, FXtiếp; resetreuse/globalclocks+basephase, disposeownedcache/parent; không GPU/GCclaim.
- **Hình:**2sourcevideo+compare1920×576, retainedstills vàrawbefore/aftercuts; parentmởkeyframes/comparecut, không continuous/artreview.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; cảnh báoVitecũ. [QA ST-22-67](qa/ST-22-67/README.md).
- **Bảo toàn:** GLB/source66/oldweight/runtime/data/scripts/tests/package giữ; không Tripo/model/rig/cadence/G1change.
- **Bàn giao:** helper/recipe/CLI, selfaudit/mediareports, OWRblocker, Story/kếhoạch/CONTEXT/canvas3boards/98media vànhậtký/stamp/SHA.
- **Chặn provider:** catalogcurl7, Tripo login/credit/jobs chưa xácminh; publicMCP khôngactivationretry sauST64appfail; khônggeneration/balance/purchase.
- **Giới hạn:** sampledposecontinuity, không velocity/C1/C2/wholeC0/naturalmotion/aim/contact/art/runtime/perf/G1acceptance.
- **Tiếp theo:** independent code/raw/media review khiagentkhảdụng, rồi đo velocity/đánhđổi trước quyết địnhmotion hoặc tíchhợp.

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
