# ST-22-74 · Bridge0,08s so với0,12s · DRAFT

**Một timing candidate được chọn trước khi đo; chưa chọn profile hoặc promote runtime.** Nền `20c163e126b49275e5b712465e9baaf725062f50`, Three r170/OhMyGame beta.5.12. Worker triển khai/config/CLI/raw, parent Orchestrator reproduce/plot/render/integration; fresh Reviewer74 kiểm độc lập ở scratch riêng. **Technical review PASS trong phạm vi hữu hạn:28PASS (27kiểm/quan sát riêng+1supplementalsharedCLI),0NEEDS WORK,2scope NOT VERIFIED.** Candidate/model/preview vẫn DRAFT.

## Candidate và hợp đồng

[Gói11file](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-short-bridge-study/README.md): candidate config hash`088fcdd…272e` là exactJSON clone canonical70, **chỉ đổi `bridgeDurationSeconds: .12→.08`**. Metadata/legacy trajectory offsets và baselineHelper67 reference trong config giữ nguyên theo clone; metadata thử nghiệm đúng nằm ở study recipe. Cả control70 vàshort74 đều chạy **cùng helper70 hash92c0e60…ed31**, không dùng pose67 làm control, không fork helper hoặc đổi GLB/envelope/observer71/runtime.

Estimatorh giữ1/15360, Run phase.12, Shootfadein.06/fadeout.08, mask2quaternion vàmọi giá trị khác giữ. Helper một character rig/mixer +một fittedFX mixer;3character actions37/2/2tracks +1FX action, không nhầm2mixers là2actions. Observer thêm0rig/mixer; diagnosticcomparators riêng được dispose. Đây là study read-only-source, chưa art/contact/target/controller/runtime/performance/human/G1 acceptance.

## Kết quả hữu hạn và đánh đổi

10unpausedprofiles×2,23receipts/19seams mỗi variant;76primary +4declaredholdout stencils mỗi variant,960poses/960metrics. Primaryh1/240,1/960,1/3840,1/15360; finer1/61440 chỉ ở default-cut-1,early-cut-1,rapid-cut-1,recursive-cut-2. Sáu pose slots với hai same-time anchors riêng; không jump/h. NativeRun vector/key/wrap/fade/carry/command flags giữ trong raw.

Dense exact-double union1/240 +cả.08/.12bridge ends/cues/triggers±1/1920, before/after commands riêng. Manualpause/FX/reset/dispose fixture tách. Tổng7.784trace/7.682live,322cues,3.841paired trajectory rows và5.346supplementary rate intervals; combinedraw19.693rows. [Schema/source details](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-short-bridge-study/trace-schema.md).

| Profile | Max native angle .12→.08 | Max fixed-grid socket-rate proxy .12→.08 (m/s) |
| --- | ---: | ---: |
| default fixture |76,178651°→76,022210°|6,889352→10,704197|
| early |15,761828°→15,226240°|9,472141→8,188569|
| shifted |52,502067°→50,228592°|6,411427→10,280715|
| rapid |30,194023°→23,637725°|7,307326→7,361842|
| recursive |62,169034°→60,371893°|7,678876→8,741797|

Rapid sampledangle giảm6,556298°,tip2m gap1,371626764→1,080564149m. Maxima mỗi metric có thể ở thời điểm khác; raw/report giữwitness riêng. Default ở đây là tên fixture, không settinggame. Supplementaryrate chỉ adjacent **uniform1/240 samples,unpaused10profiles**, actualpositive deltaT≈1/240 vàcommandcrossingflags; loại commandrows/zero-time/EPSdouble khỏi ratepopulation nhưng giữ chúng trongtrace. Đây là proxy tốc độ cấu hình in-place, không instantaneousvelocity/game speed/acceleration/smoothness bound hoặc isolatedcarryerror. Không có cải thiện phổ quát/weightedscore/winner.

| Cut | Muzzle finite gap h1/15360: .12→.08 (m/s) | hholdout1/61440: .12→.08 (m/s) |
| --- | ---: | ---: |
| default.42 |3,540788e−5→1,193067e−4|5,383434e−6→1,059095e−5|
| early.20 |9,799614e−6→1,419042e−5|5,566606e−5→5,629400e−5|
| rapid.34 |2,043715e−5→2,362702e−5|4,991788e−5→5,029657e−5|
| recursive.46 |2,799354e−5→8,561270e−5|1,100813e−5→2,943209e−5|

Finestprimaryh trùng helperestimatorh, không limiting-velocity/C1 proof. Finerholdout không monotonic ởmọi cut; sourcekeycusps/nativeRun comparator giữ riêng, không trừ hai gapnorm để gọi carryerror. ShorterT không được gọi velocity upgrade chỉ từ vài số nhỏ.

Max sampled paired socket-path deviation giữa **hai velocityconfigs** là165,131mm(default); không cùng comparator/profile với145,577mm rapid70-vs-pose67 trước đây. Sampled carriedcutjump0; protected Pelvis/feet vsnativeRun residual≤9,992e−16m, pairedmarkers/globalclocks exact trongtrace. Không new fullskin/contact/skinvelocity proof. Sourceaim→fire/flashAGE vàoutsidebridge geometry gap0 trongsample; actualmanualFX167rows/variant có thể overlap carry. Cue annotation khôngdispatch; incomingnative reference có thể nhảy lúcretrigger;2m không range/target/miss/hit.

## Plot và preview mới

[Trade-off plot](plots/short-bridge-tradeoff.png) · [SVG](plots/short-bridge-tradeoff.svg) · [10series lineage](plots/plot-manifest.json) · [Script](plot-tradeoff.py). Parent đã mở PNG: rapidangle giảm, finitegap/holdout không được gọi C1,10profileanglemax vàfixed-grid ratecost đều hiện. Trục/màu/legend đọc được; chỉ nối retainedrows, không animationresampling. NativeRun dottedcurve là baseline, không subtract.

[Video so sánh](media/compare.mp4): **CONTROL70_T120 trái /SHORT74_T080 phải**,1920×576/79frames/30fps/H264; hai capture riêng, không bốn mixer cùngcảnh. [Candidate](media/candidate/single-rig-preview.mp4)/[control](media/control/single-rig-preview.mp4)960×576.11PNG/3MP4 và2fullrawJSONgzip giữ trong[retention](capture-retention.json).

[Candidate paused](media/candidate/pc-paused-carry.png) · [touch cut](media/candidate/touch-cut.png) · [decoded compare cut](media/compare-cut.png) · [postbridge](media/candidate/pc-post-bridge.png) · [dispose](media/candidate/pc-disposed.png). Parent đã mởcandidatepaused/touchcut vàplot; keyframes khác bàn giao Reviewer. Caption reviewpending là trạng thái lúc capture, không thay kết luận cuối trongreview74.

Lịch manual71 giữ: Shoot.30/.34/.38, Burst.40,pause.42→.70,Shoot.75,Burst.76,pause.78→.90,Burst1.08,reset1.80,dispose2.40,end2.60. Frame23/wall.766666667 là16,7ms saucut.75, không exactseam; angle30fpsmanualcontrol66,291145°/short63,136262°, không trộn với denseunpaused rapidmax. SourceFX~.20s khác runtimeflash.09s vàsourcepreviewfire.18s; sourceAGE label không phát Burst.

[Parent media audit](parent-media-audit.json):9selfgroups/162rows/148live×14nodes,rawGLBtopology/currentTRS FK,actualFloat32buffers/marker/style/NDC/DOM bounds,12lossyencodedcomparisons. Controlpose/FX/action/clock khớp frozen70candidate exact; candidatearm thayđổi cóchủđích, protectedbody/native/clocks pairedexact. Pausedguide/pose giữ trongkhiFXtiếp/hết hạn; retryreuse/globalclock,dispose0helpermixers/guideẩn/nullDTO.6debugprimitives vẫn giữbuffers/materials; khôngGPU/GC/perfclaim. Depthtestfalse overlay xuyênsàn, khôngraycast. PC/Pixel7landscape giảlập, chưaphone thật.

## Review độc lập và tái lập

[Reviewer report](reviewer/review.md)/[machine report](reviewer/report.json):9core raw/config/flags/summary +10actualsession +4media/plot +3freshWebGL/PC/touch +1visual record +1supplementalsharedCLI =28PASS,0lỗichặn.27nhóm là phép kiểm/quan sát riêng,1nhóm gọiCLI gốc không được tính oracle độc lập. Bằng chứng28files/54pins/5portable runners copy nguyên bytes. RawGLB sampler utility từ independent73 được reuse có provenance; các kết quả.08/.12 đều tính lại, không lấyWorker selfchecks làm independentPASS.

Independent nativeGLB maxmatrix residual8,66662e−8 tại control70/mid/sample87,wall.30000000000000004,shotage5,55e−17/tinyweightnormalize; khôngrawGLBexactness. Branch scalar/vector residual≤2,396e−11, rate≤7,239e−14. Reviewer kiểm đủ19.693compositeIDs,960metrics/flags,7.784trace/322cues/3.841trajectories/5.346rates,allsummary/witness và10plotseries/680raw-IDreferences. FreshChromium8PCframes +PCclicks/Pixel7landscape taps0errors;actualbuffers/markers/style/hiddenretaineddisposegeometry vàvisualkeyframes đã kiểm.

[Parent reviewer repro](parent-reviewer-reproduction.json): chạy nguyên5vendored runners trên pinnedsource,fresh external outputs; cả5report byte-identical vàgroups/stats/witnesses/render samples/PC-touchUI/hashes khớp. Đây là Orchestrator reproduce, không reviewer thứhai. GóiWorker vàcaptionpending giữ trạng thái lúc tạo; QA74/reviewer là trạng thái kỹ thuật hiện tại.


[Parent numeric repro](parent-reproduction.json) chạy originalvendored verifier: report/raw byte-identical,8guardrejections. Worker50self-check executions/8guards là tựkiểm; [media/plotrepro](parent-media-plot-reproduction.json) tái tạo audit/compareMP4/decodedPNG từretainedgzip vàcảPNG/SVG/manifestplot byte-identical trên môi trường này. Không hứa bit-identical encoding qua mọi máy. Independent reviewer báo riêng; parentchecks không là independentPASS.

[Protection](protected-files.json):277oldfiles/6runtime-data-package-script roots nguyên. [Game checks](game-checks.json):895tests/78files,lint/format/build/assets đạt trong lượt này; docs/native saucậpnhật. NativeOhMyGame dùngupstream beta.5.12/ae465347; không chứng minh publicMCP/provider. [Provider](provider-status.json):catalogcurl7,Tripo login/credit/jobs NOT VERIFIED; khôngactivationretry/generation/balance/purchase.

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-short-bridge-study/verify-short-bridge-study.mjs REPO FRESH_EXTERNAL/numeric
node 04-Dev-Plan/qa/ST-22-74/render-short-bridge.mjs REPO CANDIDATE_CONFIG FRESH_EXTERNAL/candidate
node 04-Dev-Plan/qa/ST-22-74/render-short-bridge.mjs REPO CANDIDATE_CONFIG FRESH_EXTERNAL/control --control
python3 04-Dev-Plan/qa/ST-22-74/audit-media.py REPO CANDIDATE_CAPTURE CONTROL_CAPTURE FRESH_EXTERNAL/media-audit
python3 04-Dev-Plan/qa/ST-22-74/plot-tradeoff.py STUDY_PACKAGE FRESH_EXTERNAL/plots
```

Không C1/C2/whole-domainC0/naturalness/targetaim/contact/art/controller/policy/runtime/performance/human/G1 acceptance. Giữ hai cấu hình trong thư viện review, tiếp theo đánh giá đánh đổi trước profiledecision; không mergePR hoặc promote runtime.

[Story](../../stories/ST-22-74-unit-k-short-bridge.md) · [Stamp](stamp.txt) · [Scope](review-scope.json) · [Checksums](SHA256SUMS).

[Story](../../stories/ST-22-74-unit-k-short-bridge.md) · [Review độc lập](reviewer/review.md) · [Stamp](stamp.txt) · [Scope](review-scope.json) · [Checksums](SHA256SUMS).
