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
