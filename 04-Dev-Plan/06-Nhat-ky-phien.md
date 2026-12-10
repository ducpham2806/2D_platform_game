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

## 2026-12-10: Lượt giờ · Review độc lập frozen pose carry

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `afa36f2`, PR #18 DRAFT; Git sạch/fetch0:0 và không có tác vụ cũ chạy chồng.
- **Mục tiêu:** hoàn tất independent review còn thiếu của67; không tạo candidate hoặc bắt đầu velocity trước review.
- **OWR:** fresh `/root/carry_audit_reviewer` audit độc lập; parent Orchestrator reproduce/integration; không Worker implementation mới.
- **Core:**18groups/136poses với raw glTF quaternion/FK/skin oracle; cut0,704750986m control→0 candidate trong fixture cũ.
- **Bảo toàn:**6.216protectedvertices/feet đối chiếu nguồn trong mẫu;616armweightedvertices tách riêng, không contact/art claim.
- **Lifecycle:** dt0×50/recursive24/pause+FX/read/invalid/resetrefs/constructor/dispose/source audit đạt; không thấy defect helper trong phạm vi.
- **Media:**6groups/162pairedrows/148live×14nodes; protected/outsidebridge pairgap0; moviecut0,530338364m→0, fixture khác core.
- **Hình:** reviewer mở9PNG;3MP4×79frames/30fps,7PCstills và10hstackhalves đối chiếu encoded; không recapture/fullplayback/art review.
- **Oracle:** sửa giả định audit tạm một primitive/fade linear thành sáu primitive/quintic theo source; không sửa helper/tăng tolerance.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; parent reproduce18core/6media đạt. [QA ST-22-68](qa/ST-22-68/README.md).
- **Files:** review scripts/reports/manifest/SHA, Story/kế hoạch/CONTEXT/canvas/nhật ký; QA/source67 nguyên byte,3board/98media.
- **Quyết định:** review kỹ thuật hữu hạn PASS; model/motion DRAFT, PR vẫn draft; G1 mở, không promote runtime/model/gamepolicy.
- **Chặn:** catalogcurl7, Tripo login/credit/jobs chưa xác minh; không activationMCP retry/generation/balance/purchase; lỗi agentcredit67 là lịch sử.
- **Giới hạn:** chưa velocity/C1/C2/wholeC0/natural motion/aim/contact/art/runtime/deviceperformance/G1.
- **Tiếp theo:** đo vận tốc/quỹ đạo tại retrigger trên frozen67 bằng trace riêng; không suy kết quả nhiều rig ST59–61 sang một rig.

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
