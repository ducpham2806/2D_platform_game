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

## 2026-12-11: Lượt giờ · Preview native guide3D · self-verified

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `cb18289`, PR #18 DRAFT; Git sạch/fetch0:0, không capture/agent cũ chạy chồng.
- **Mục tiêu:** phần preview nháp độc lập từ frozen71/67/70 trong lúc chờ review, không mở rộng motion/chọnprofile/runtime.
- **OWR:** chỉ parent live; lỗi credit71 chưa có bằng chứng refill, không retryagent/refill/balance. Parent serial fallback, fresh review71+72 **NOT VERIFIED**.
- **Đã làm:** model3D +cyanactual/ambernative +Y guides2m/bốnmarker, sidebar sourceAGE vsactualmanualFX; camera riêngreview.
- **Ngữ nghĩa:** normalizedworldforward, depthtestfalse overlay xuyên sàn;2m không range/target/miss/hit, không auto dispatch.
- **Capture:** mỗi variant79PCframes+2touchrows,74live×14nodes;11PNG/3H264MP4, compare1920×576; hai capture riêng/2mixers mỗi lượt.
- **Tự kiểm:**9groups/rawGLBtopology-TRS FK không gọi71oracle; matrices residual≤4,441e−16, metrics≤1,295e−15.
- **Rendered:** Float32lineendpoint residual≤1,064e−7m; marker≤7,772e−16m, guide/bodyNDC/UItext/button bounds đạt trong mẫu.
- **Bảo toàn:** actor/bone/FX/action/clock receipts khớp exactfrozen70;182oldfiles/6runtime roots giữ; guide không thêm rig/mixer.
- **Lifecycle:** pause giữ guide/pose, FXtiếp/hết hạn; retryreuse/globalclocks, dispose0helpermixers/guideẩn/nullDTO, không GPU/GCclaim.
- **Media:**8still/H264+4hstackhalfcomparisons đạt; parent mởpaused/touchcut/controlearly/postbridge/decodedcomparecut, nguyên ảnh cuối.
- **Repro:** audit từ retainedgzip/PNG/MP4 khớp auditJSON/compareMP4/comparePNG bytes; không drop/round rawrows.
- **Kiểm tra:**895tests/78files, lint/format/build/assets đạt; docs/native saucậpnhật; canvas109assets/157motionnodes append. [QA72](qa/ST-22-72/README.md).
- **Chặn:** catalogcurl7/Tripo login-credit-jobs chưa xácminh; không activationretry/generation/purchase. Source/model/preview DRAFT, G1/PRdraft mở.
- **Tiếp theo:** fresh independent audit71 source/raw/cue/plots và72 source/raw/encoded/visual; chưa chọnprofile hoặc promote runtime.

## 2026-12-11: Lượt giờ · Hướng nòng native / cue · self-verified

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `a44d327`, PR #18 DRAFT; Git sạch/fetch0:0 đầu lượt, gộp hourly trùng và không chạy chồng.
- **Mục tiêu:** diagnostic riêng trên frozen67/70; không sửa motion/GLB/runtime hoặc chọn game policy.
- **OWR bị chặn:** Worker báo workspace hết credit; chỉ recipe và Reviewer scaffold phục hồi, không completed review. Không retry/refill/mua credit.
- **Cách tiếp:** parent serial fallback triển khai/test/self-review; fresh independent review **NOT VERIFIED**.
- **Đã làm:** observer copied native masked FK cùng thời điểm, world Muzzle+Y chuẩn hóa sau transform; không rig/mixer mới trong observer.
- **Raw:**10profiles×2 +manualpause/FX riêng,7.688trace/322cue; giữ command before/after và double gần nhau, cue annotation không dispatch.
- **Kết quả:** rapid maxangle17,621945° pose67 vs30,194023° velocity70; sampled2m tipgap0,808799/1,371627m, không range/target/miss/hit.
- **Biên:** source aim→fire260rows/flashage777rows vàngoàicarry3.218live rows mỗi variant gap0; actualmanualFX167rows có thể trùng carry khác hướng lớn.
- **Sửa:** r170 worldmatrix dirtyflag không đủ làm freshness proof; observer dùng numeric TRS/local/world coherence, rejectdirty/staticchain.
- **Tự kiểm:**10coregroups/5repro-guardgroups;3outputs byte-identical qua2lượt vàretained; native66matrix comparator residual0.
- **Hình:**2PNG+SVG từ raw/12series lineage đã mở, appendnativecanvas106assets/153motionnodes; chưa render model/animatedguide mới.
- **Kiểm tra:**895tests/78files, lint/format/build/assets logs phục hồi trên cùng source; docs/native check sau cập nhật. [QA71](qa/ST-22-71/README.md).
- **Bảo toàn:**142frozenfiles/6runtime roots nguyên; source/manifest/SHA, Story/plan/CONTEXT/canvas vànhật ký cập nhật.
- **Chặn:** catalogcurl7; Tripo login/credit/jobs chưa xác minh; không publicMCPactivationretry/generation/balance/purchase. G1/PRdraft giữ.
- **Tiếp theo:** fresh independent audit frozen71 source/raw/cue/plots khi agent khả dụng; sau đó animatednativeguide và arc/aim trade-off trước chọnprofile/runtime.

## 2026-12-10: Lượt giờ · Velocity carry một rig · candidate

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `d61aacb`, PR #18 DRAFT; Git sạch/fetch0:0 đầu lượt, không tác vụ cũ chạy chồng.
- **Mục tiêu:** candidate riêng sau diagnostic69; giữ source67/69/GLB/runtime và G1 mở.
- **OWR:** Worker helper/config/25categories; Reviewer core/source/raw/media; parent reproduce/render/plot/canvas/integration.
- **Đã làm:** outgoing actualpose+authoredlocalomega từ4Float64samplers; integratedtaper3/quintic0,12s→currentnative, vẫn1character+1FXmixer, không historygrow.
- **Biên:** same-time/adaptive/tinyh/pausedShoot cómetadata; pausegiữauthoredrate, FXtiếp; cache/invalid/read/resetrefs/dispose/source kiểm.
- **Sửa:** review phát hiện nativecontinuation thay historicalleft ngay saucompletedbridge; helper92c0 dùngretainedlastbridge khi offsetâm lọtpreT, khôngthêmmixer/history.
- **Regression:** T/T+1e−8capturerate khớphistoricalleft trong~1e−11rad/s độc lập; trướcfixlệch~2,85e−5/1,91e−5rad/s, sourcecũ khôngđổi.
- **Số:**10profiles/19seams/4h mỗi variant,912pairedposes/metrics+131arcrows; rapid.34gap6,9411→2,0437e−5m/s, recursive.46→2,7994e−5.
- **Đánh đổi:** sampledarcmax145,577mmrapid/120,148mmrecursive; default không cải thiện; hholdout1/61440 nonmonotonic nên chưaC1/art/G1.
- **Repro:** Worker22core+3guards; parent4outputsbyte-identical saufix; controlmetricskhớpfrozen69, ghostcurrentresidual2,78e−17.
- **Media:** capturelạihelperfinal PC/Pixel7mỗivariant79frames/81rows; protected/nativeoutsidebridge/clockgap0,4owncutjump0, pauseFX/retry/dispose đạt;10PNG+3MP4+plot.
- **Review:**23corePASS; 6independentmediaPASS; source/matrix/skin6832/6216protected và finerholdout được kiểm, không performance claim.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native;3boards/104media; warningsVitecũ. [QA ST-22-70](qa/ST-22-70/README.md).
- **Bảo toàn:**91source/evidencefiles+6runtime/data/package roots nguyên; Story/kếhoạch/CONTEXT/canvas/stamp/SHA vànhật ký cập nhật.
- **Chặn / tiếp:** catalogcurl7, Tripo login/credit/jobs chưa xácminh; không activationretry/generation/purchase. Tiếp theo hướng nòng current/native/cue vàarc trade-off trước chọnprofile/runtime; PRdraft/G1mở.
