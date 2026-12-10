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

## 2026-12-10: Lượt giờ · Đo vận tốc retrigger một rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `e618fd4`, PR #18 DRAFT; Git sạch/fetch0:0 trước lượt, không chạy chồng.
- **Mục tiêu:** chẩn đoán vận tốc trên frozen67 sau review68, chưa sửa motion hay tích hợp runtime.
- **OWR:** Worker source/recipe/raw; Reviewer audit độc lập; parent reproduce/plots/canvas/integration.
- **Đã đo:**10unpausedprofiles/23triggers/19seams/4h,76six-slotstencils,456pose+456metricrows; pause+FX fixture riêng.
- **Toán:** hai anchor riêng, second-order one-sided derivative; Muzzle/bodymarkers m/s, localArmR/ForearmR spatial-parent rad/s; không jump/h.
- **Kết quả:** cutjump0 trong mẫu nhưng rapid.34 finestgap6,941105953m/s, recursive.46 là5,002395276m/s; chưa C1/art/G1.
- **Default:** gap0,0750373→0,00795399→0,000511096→0,0000321615m/s; không nhận limiting mismatch hoặc C1 counterexample.
- **Nguồn:** nativeRun LEFT/RIGHT/DELTA vectors và key/wrap/fadeflags giữ; rapid.38 có inheritedRun cusp, không quy mọi gap cho carry.
- **Bảo toàn:**58source/evidence files và6runtime/data/package roots nguyên; protectedmarkerpositions max9,993e−16m, không fullskin/contactvelocityclaim.
- **Kiểm tra:** Worker12execution+8guard/repro; parent3outputs byte-identical,3plots mở/đối chiếu raw;895tests/78files, lint/format/build/docs/assets/native.
- **Review:** 17independentgroups PASS; allraw/formula/source/flags và3plots đối chiếu;114finestslot replays residual0.
- **Bàn giao:** diagnosticpackage10files, QA69/PNG+SVG/plotmanifest, Story/kếhoạch/CONTEXT/nhật ký/canvas3boards/101media/checksums.
- **Chặn:** catalogcurl7/connectionrefused, Tripo login/credit/jobs chưa xác minh; không activationretry/generation/balance/purchase.
- **Quyết định:** diagnostic execution PASS; model/motion DRAFT, PRdraft/G1mở; không chọn gameplaypolicy hoặc promote runtime.
- **Tiếp theo:** cân nhắc velocity carry riêng một rig cho early/recur witnesses; giữ sourcebaseline, đo gap và trade-off quỹ đạo trước tích hợp.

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
