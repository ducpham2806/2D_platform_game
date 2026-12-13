# Kai / Unit-K — nguồn mỹ thuật thử

Bộ này giữ lại concept ngày 27/11, model dựng từ concept, rig, animation và bản chỉnh bàn tay trái đã bàn giao để nhóm tiếp tục làm. Các file Blender, GLB, ảnh và video ở đây là bản gốc, không phải file runtime.

- Concept Unit-K là bản concept giáp trắng sứ/xanh dầu từng duyệt để thử, không phải bằng chứng đã tìm thấy mẫu thân gọn/giáp xanh navy được nhắc ngày 02/12.
- Bản bàn tay là chỉnh sửa riêng trên bản sao. Các file chuyển động là nguồn từng clip, không phải một bộ GLB thay thế sẵn cho game. Không gộp các rig/clip có hợp đồng khác nhau.
- Không đổi `game/public/assets/prototype3d/kai.glb`, bảng asset runtime hay hành vi game. Không có mẫu Tripo hoặc demo web build trong bộ nguồn.
- Đọc [biên bản tìm nguồn Kai](../../../../04-Dev-Plan/qa/kai-provenance-2026-12-02.md) để phân biệt nguyên mẫu mặc định với đích tạo hình. Vị trí hướng dẫn: [mỹ thuật 3D](../../art-direction.md).

[Góc concept](concept/Kai-Unit-K-concept-review.png) · [đối chiếu v1](concept/Kai-Unit-K-v1-doi-chieu.jpg) · [tay trái trước/sau](left-hand-v2/Kai-Ban-Tay-Truoc-Sau.jpg) · [chạy](run-v1/Unit-K-Run-preview.mp4) · [lướt](dash-v1/Unit-K-Dash-preview.mp4) · [trên không/tiếp đất](air-v1/Unit-K-Air-preview.mp4) · [nhảy](jump-v1/Unit-K-Jump-preview.mp4)

| GLB thử | Xương trong skin | Clip đi kèm | Nút Muzzle |
| --- | ---: | --- | --- |
| [Unit-K-Air.glb](air-v1/Unit-K-Air.glb) | 13 | DashToFall, AirLand | Có |
| [Unit-K-Dash.glb](dash-v1/Unit-K-Dash.glb) | 13 | Dash, DashToIdle, Idle | Có |
| [Unit-K-DashTrail.glb](dash-v1/Unit-K-DashTrail.glb) | 0 | DashTrail | Không |
| [Unit-K-Jump.glb](jump-v1/Unit-K-Jump.glb) | 13 | Jump | Có |
| [Kai-Tay-Trai-v2.glb](left-hand-v2/Kai-Tay-Trai-v2.glb) | 13 | Pose_Check | Có |
| [Unit-K.glb](model-v1/Unit-K.glb) | 0 | — | Có |
| [Unit-K-Rig.glb](rig-v1/Unit-K-Rig.glb) | 13 | Pose_Check | Có |
| [Unit-K-Run.glb](run-v1/Unit-K-Run.glb) | 13 | Run | Có |

GLB được đối chiếu phần đầu GLB 2, JSON, mesh/nút và dữ liệu nhúng; kiểm này không thay cho nghiệm thu hình hoặc thay Kai mặc định. [SHA-256](SHA256SUMS.txt).

[Study gắn VFX](vfx-fit-study/README.md) dùng rig phục hồi và hai VFX Blender, có nguồn, GLB, ảnh/video và kiểm Three.js độc lập. Socket Muzzle của rig này hướng +Y cục bộ, cần wrapper đổi trục khi lắp VFX +Z. Không có model Tripo hoặc clip gameplay mới trong study.

[Thư viện chuyển động NHÁP](motion-library-draft/README.md) đóng gói tám clip gốc sau khi đối chiếu cùng skin/hierarchy/bind, có assembler và tự kiểm dữ liệu/454 mẫu loader. Review độc lập giữ nguyên nguồn đã đạt; đế chân/chất lượng chuyển động còn chờ; không thay runtime và không đổi tên clip để giả định đủ Fall/Land/Shoot.

[Study bản sao IK](clearance-study/README.md) chỉnh riêng Pose_Check trái/Jump phải; đã kiểm số liệu và ảnh nháp, chưa duyệt toàn thư viện, độ mượt hoặc runtime.

[Review nhịp chuyển động](../../../../04-Dev-Plan/qa/ST-22-48/README.md) có video nhiều góc và trang xem local. Số đo cho thấy bản sao IK có góc gãy vận tốc mới; cần chỉnh profile trước khi nâng trạng thái animation.

[Bản sao curve C1](smooth-motion-study/README.md) giảm đỉnh vận tốc của sáu rotation chân, có 138 kiểm độc lập và đánh đổi góc/XZ được ghi rõ. Giữ nháp; không thay Kai runtime.

[Variant có Shoot mới](shoot-motion-study/README.md) bổ sung nhịp nâng/nhắm/bắn/giật/trả về Idle trên bản sao, giữ tám clip cũ. Preview chớp nòng và kiểm mixer/socket đi kèm; còn Fall/Land và nghiệm thu mỹ thuật/gameplay.

[Variant Fall in-place](fall-motion-study/README.md) thêm loop mới nối từ Jump END, giữ chín clip cũ; có 940 kiểm độc lập và preview đặt root hiển thị cố định. Còn Land, art/contact/gameplay/G1.

[Land recovery study](land-motion-study/README.md) thêm clip thứ mười một, giữ mười clip cũ; đủ bảy tên bắt buộc nhưng còn slide/contact/mỹ thuật/blend/G1. [QA ST-22-52](../../../../04-Dev-Plan/qa/ST-22-52/README.md).

[Land target-lock study](land-plant-study/README.md) thay riêng Land trên bản sao để thu chân trước mốc rồi giữ target trong recovery. [QA ST-22-53](../../../../04-Dev-Plan/qa/ST-22-53/README.md) ghi drift, đánh đổi tốc độ, giới hạn contact/blend; source/runtime giữ nguyên.

[Moving-source blend study](moving-blend-study/README.md) có helper/recipe/CSV và [QA ST-22-54](../../../../04-Dev-Plan/qa/ST-22-54/README.md), so linear/quintic khi Fall vẫn chạy. Không tạo/sửa GLB; tám fade dài còn NEEDS WORK.

[Retimed blend study](retimed-blend-study/README.md) giữ fade dài và trì hoãn clock Land để xử lý dip trước/sau plant trên dải thử. [QA ST-22-55](../../../../04-Dev-Plan/qa/ST-22-55/README.md) lưu cả baseline lỗi, latency0,21s và dữ liệu gzip lossless; không tạo/sửa GLB/runtime.

[Shoot overlay study](shoot-overlay-study/README.md) có helper mask hai rotation tay phải và [QA ST-22-56](../../../../04-Dev-Plan/qa/ST-22-56/README.md), so với full-body control và kiểm VFX trên Muzzle chuyển động. Không tạo/sửa GLB/runtime.

[Repeated Shoot study](retrigger-study/README.md) so restart/queue và VFX trên active Muzzle; [QA ST-22-57](../../../../04-Dev-Plan/qa/ST-22-57/README.md) giữ rõ restart pose jump và queue latency0,4s. Reuse helpers đóng băng, cloned-rig review hữu hạn, không thay GLB/runtime hoặc chọn weapon policy.

[Pose carry study](pose-carry-study/README.md) giữ pose tay tại cut rồi chuyển dần sang live shot mới; [QA ST-22-58](../../../../04-Dev-Plan/qa/ST-22-58/README.md) kiểm C0, giữ global base và fire/VFX nguồn. Không bảo đảm vận tốc/C1, không chọn policy/runtime hoặc tạo/sửa GLB.

[Velocity audit](velocity-audit/README.md) đo nguyên pose carry ST58 bằng finite branch derivatives; [QA ST-22-59](../../../../04-Dev-Plan/qa/ST-22-59/README.md) có raw trace/ba biểu đồ. Default Muzzle mismatch0,307m/s, rapid8,290m/s dù cut jump0: chưa giữ vận tốc/C1. Không đổi motion/model/runtime.

[Velocity carry candidate](velocity-carry-study/README.md) thêm angular prediction từ outgoing pose/velocity; [QA ST-22-60](../../../../04-Dev-Plan/qa/ST-22-60/README.md) có default/rapid preview mới. Finite gap giảm rõ nhưng rapid arc lệch control345mm, chưa art/C1/runtime/G1; source GLB giữ nguyên.

[Integrated prediction taper](tapered-velocity-study/README.md), [QA ST-22-61](../../../../04-Dev-Plan/qa/ST-22-61/README.md): p3 giảm max rapid deviation vs oldC0 từ345,121 còn170,308mm (~50,65%); finite cut velocity vẫn nhỏ. Constant/taper3 preview mới, chưa C1/C2/mỹ thuật/contact/runtime/G1; source/model cũ giữ nguyên.

[Aim reference](aim-reference-study/README.md), [QA ST-22-62](../../../../04-Dev-Plan/qa/ST-22-62/README.md): giữ motion ST61, so current Muzzle+Y với native cùng thời điểm bằng guide2m. Rapid taper3 max22,880° vs constant35,962°, nhưng toànprofile cùng59,927° tại commoncut; outsidebridge/activeaimfire/flash gap0 trong mẫu. Không là target/range/hit hoặc art/G1 acceptance.

[Review session lifecycle](lifecycle-study/README.md), [QA ST-22-63](../../../../04-Dev-Plan/qa/ST-22-63/README.md): hủy/reset/dispose dọn owned episode/native/FX; rapid13→1→0mixers,20resetepochs ổn định. Cancelhardcut có thể nhảy Muzzle0,564618m trong fixture, không C0/art/gameplay/G1; source/GLB/runtime giữ nguyên.

[Single character rig study](single-rig-study/README.md), [QA ST-22-65](../../../../04-Dev-Plan/qa/ST-22-65/README.md): native full-body playback trên một bản sao hierarchy nhân vật,1character mixer+1fittedFX mixer. Source burst~0,20s khác runtime cue0,09s; explicit clip/burst/pause/retry/dispose, không giả định parity với retiming/overlay/taper ST55–63. Nguồn/runtime giữ nguyên, technical finite PASS; art/contact/gamepolicy/G1 chưa duyệt.

[Single-rig Shoot mask](single-rig-overlay-study/README.md), [QA ST-22-66](../../../../04-Dev-Plan/qa/ST-22-66/README.md): Run.body37/Run.arm2/Shoot.arm2 tracks trên một character mixer và fittedFX mixer riêng. Hai quaternion tay phải nhận Shoot, protectedbody/feet/6216skinvertices giữ nativeRun trong mẫu; immediate retrigger còn Muzzlejump0,704751m ởfixture, chưaC0. GLB/runtime/weaponpolicy giữ nguyên; art/contact/aim/G1 và modelTripo mới chưa duyệt.

[Single-rig outgoing pose carry](single-rig-pose-carry-study/README.md), [QA ST-22-67](../../../../04-Dev-Plan/qa/ST-22-67/README.md): captured two local arm quaternions chuyển sang live native target qua0,12s, cached-native restoration.15selfchecks/pairedbrowsersamples cócutjump0,704751m/core hoặc0,530338m/movie→0. Bàn giao67 self-verified do blocker agentcredit. [Review độc lập ST-22-68](../../../../04-Dev-Plan/qa/ST-22-68/README.md) bổ sung18coregroups/136poses và6mediagroups/162rows/9PNG/3MP4 đạt hữu hạn; source/helper/raw/media67 nguyên byte. **DRAFT**: chưa velocity/C1/art/runtime/G1 hoặc modelTripo mới. Tiếp theo đo vận tốc tại retrigger.

[Single-rig velocity diagnostic](single-rig-velocity-audit/README.md), [QA ST-22-69](../../../../04-Dev-Plan/qa/ST-22-69/README.md): frozen67/Three170,10profiles/19seams/4h,456pose+456metricrows và3plots. Defaultgap giảm theo h, không là limiting mismatch witness; rapid.34/recursive.46 finestgap6,9411/5,0024m/s dùcutjump0. NativeRun branch vectors/sourcekeyflags giúp đọc inheritedcusps.20Workerexecution/guardchecks và parent byte-repro đạt; independent review17groups đạt hữu hạn. Chỉ diagnostic, không C1/art/contact/runtime/G1 acceptance; source/helper/GLB giữ.

[Single-rig velocity carry candidate](single-rig-velocity-carry-study/README.md), [QA ST-22-70](../../../../04-Dev-Plan/qa/ST-22-70/README.md): outgoing authoredlocalrate từ4Float64samplers +integratedtaper3/quinticbridge0,12s; vẫn1character+1FXmixer, không history/rigpertrigger.25Workercategories/23independentcore; rapid.34 finestgap6,9411→2,0437e−5m/s, max sampledMuzzledeviation145,577mm. Default không cải thiện; finerholdoutnonmonotonic nên không C1claim. PairedPC/touch/media6groups đạt. DRAFT/chưa aim/contact/art/runtime/G1; source67/69/GLB giữ.

[Single-rig aim/cue diagnostic](single-rig-aim-cue-study/README.md), [QA ST-22-71](../../../../04-Dev-Plan/qa/ST-22-71/README.md): copied native FK/current Muzzle +Y,10profiles×2 và manualpause/FX riêng,7.688trace/322ledger. Rapid native-relative maxangle17,622° pose67 vs30,194° velocity70; ngoài carry/nguồn aim→fire/flash-age gap0 trong mẫu. Guide2m không target/range/miss/hit; cue annotation không dispatch.10core self-groups/5repro-guardgroups và2plots từ raw; fresh independent review NOT VERIFIED do agent credit, parent serial fallback. Frozen source/GLB/runtime/G1 giữ; tiếp theo review71 trước animated guide/profile decision.

[Native guide preview](../../../../04-Dev-Plan/qa/ST-22-72/README.md) ST-22-72 có model3D với cyanactual/ambernative2m overlay, paired81rows/variant,11PNG/3MP4 và9self-audit groups từ rawGLBTRS/FK. Actor/bone/FX/clocks khớp frozen70, Float32endpoint residual≤1,064e−7m. Viewport/UIbounds, pauseFX/retry/dispose và12encodedchecks đạt hữu hạn; fresh independent review71+72 NOT VERIFIED do prioragentcredit. Preview/model DRAFT, không target/range/hit hoặc motion/profile/runtime/G1 acceptance.

[Fresh independent review71/72](../../../../04-Dev-Plan/qa/ST-22-73/README.md) ST-22-73:20PASS(18kiểm/quan sát riêng+2sharedCLI),0NEEDS WORK; rawGLBbinarysampler/FK trên7.688rows/322cues và162previewrows,9observerprobes/freshChromium/visual đạt hữu hạn. Native71 residual8,667e−8 tại tinypositiveweight được giữ, không exactrawGLB hoặc C1claim.43inputpins/4portable runners, parent4reports byte-identical;227oldfiles/6runtime roots nguyên. Captions credit/NOTVERIFIED trong71/72 là lịch sử lúc capture; asset/model/preview vẫn DRAFT, chưa target/contact/art/profile/runtime/performance/human/G1.

[Shorter bridge study](single-rig-short-bridge-study/README.md)/[QA ST-22-74](../../../../04-Dev-Plan/qa/ST-22-74/README.md) thử một candidatepredeclaredT.08 so vớicontrol70.12 bằng **cùnghelper92**, khôngfork/đổiGLB/runtime.10profiles×2/19seams/4h+4holdouts,7.784trace và5.346supplementaryfixed-grid rateintervals; rapidangle30,194→23,638° nhưng defaultsocket-rateproxy6,889→10,704m/s vàselectedfinestgaps tăng.C1/target/art/G1 không được suy từ các số này. Gói11files/raw/provenance, pairedPC/touch11PNG/3MP4 vàtrade-offplot; freshReviewer28PASS(27riêng+1sharedCLI),0lỗichặn/2out-of-scopeNOTVERIFIED,54pins/5runners vàparent5reports byte-identical. Giữ hai cấu hình DRAFT, chưa chọnprofile/runtime.

[Phòng đối chiếu tương tác ST-22-75](bridge-review-room/README.md) / [QA75](../../../../04-Dev-Plan/qa/ST-22-75/README.md): hai panel live T=0,12 / 0,08 s, cùng helper70/camera/timeline 30fps; 11 kịch bản, seek/step/restart, guide tùy chọn và xuất ghi nhận JSON nháp gắn nguồn/frame. Bản static riêng, không thay game/runtime/profile; 4 mixer tổng, material tách panel. Có ảnh PC/cảm ứng giả lập đã mở; 13 nhóm fresh review PASS (12 kỹ thuật + 1 quan sát ảnh)/0 NEEDS WORK/2 scope ngoài NOT VERIFIED; 158 dòng khớp frozen74, 25 lượt đổi/seek và export đạt hữu hạn. Model/motion/VFX còn DRAFT, art/human/G1 chưa nghiệm thu.

[Góc kiểm ST-22-76](bridge-inspection-room/README.md) / [QA76](../../../../04-Dev-Plan/qa/ST-22-76/README.md): bản riêng giữ frozen75, thêm bảy view và zoom đồng bộ, mốc camera đo từ source frame0, JSON nháp gắn preset/zoom/anchor/camera. Ảnh cận mũ/pháo và cảm ứng giả lập đã mở; 18fresh reviewPASS(17kỹ thuật+1quan sát ảnh)/0NEEDS WORK/2scope ngoài NOTVERIFIED;158manualrows/30projectioncases/21viewzoom invariance hữu hạn,39pins/21filebundle. Không đổi mesh/clip/VFX/helper/runtime hoặc duyệt art/profile/G1.

[Gói ghi nhận tạo hình ST77](art-review-packet/README.md) / [8mục nháp](art-review-packet/findings.md) / [QA77](../../../../04-Dev-Plan/qa/ST-22-77/README.md):6capture thật dùng room76, inventory11clips(tập con7tên runtime),8ghi nhận AI=6DRAFT+2NOTVERIFIED(hand/neutralproportions),0human/art/profile/G1approval. Có ref/hash/region/action/limits; 9evidence reviewPASS(8kỹ thuật+1visual/challenge8ID),0NEEDS WORK sauS3linkfix;47filepins+1Gitblob,0art approvals. Giữ source/model/motion/VFX/runtime và không gửi job hoặc mua gói.

[Idle@0 và cận tay trái ST78](idle-hand-review/README.md) / [hai follow-up](idle-hand-review/followup.md) / [QA78](../../../../04-Dev-Plan/qa/ST-22-78/README.md): 6 PNG cùng native Idle tại 0 s, 4 góc toàn thân và 2 cận tay; source/model/clip/helper/VFX/runtime và findings77 nguyên. Bổ sung ảnh cho ART77-06/07, không tự xác minh neutral/T-pose/bind pose, số ngón, tỉ lệ hoặc art. Một owned rig/mixer/action trong capture; không diễn giải thành GPU/GC/performance proof. Model và ghi nhận vẫn DRAFT, 0 human/art approvals, G1 mở.

[Bàn giao DCC ST79](dcc-review-handoff/README.md) / [QA79](../../../../04-Dev-Plan/qa/ST-22-79/README.md): bản `.blend` editable nhập từ GLB Land-Plant11clip,13deformbones/11mapped actions/2ảnh Workbench và recipe/inspector. Không khôi phục authoring history/control rig gốc hoặc lossless full curve/event/PBR/roundtrip; mở ở imported reference display, không tự neutral/Tpose/bind pose. Giữ nguồn GLB/78/helper/clip/VFX/runtime, không export GLB mới; model/asset DRAFT,0human/art approvals,G1 mở.

[Fresh independent review DCC79 · QA80](../../../../04-Dev-Plan/qa/ST-22-80/README.md):18CLIgroups PASS/0needs-work, owncorroboration/audit0additivegroups,1DRAFTvisualreceipt/3ảnh mở vàfinalstamp/conclusion. Source/QA79/story79blocked labels giữ nguyên lịch sử;705oldfiles/6roots nguyên. Model/animations/VFX vẫn DRAFT, chưa art/neutral/fullcurve/event/PBR/roundtrip/runtime/human/G1 acceptance; không newasset/export.

[Finite import diagnostic ST81](import-deformation-diagnostic/README.md) / [QA81](../../../../04-Dev-Plan/qa/ST-22-81/README.md): đo theo kế hoạch được commit trước triển khai, 209 mẫu GLB native/Blender với mapping, clocks, raw metrics, witness, coverage và heatmap. Max vertex distance 40,158 mm tại Shoot 5/34; max Muzzle-origin distance 38,009 mm. V2 sửa locator metadata, giữ nguyên số đo; root tái lập bốn core report nguyên byte. Fresh independent review ở QA81. Kết quả diagnostic vẫn DRAFT; chưa cô lập nguyên nhân hoặc duyệt full curve/art/G1. Nguồn model/GLB/blend/clip/VFX/runtime giữ nguyên, không export hoặc promotion.

## Một mẫu clock substitution · ST-22-82

[QA82](../../../../04-Dev-Plan/qa/ST-22-82/README.md) kiểm native tại requested và actual Blender time ở Shoot 5/34. Timestamp lệch 1,169 ns; max native vertex response 7,145 nm, remaining 40,157683 mm. Baseline mới đủ 6.832 vertices/Muzzle khớp ST81. Đây là phép substitution một case, chưa general clock bound hoặc cô lập curve/import/FP/backend; xem QA cho fresh review và tái lập. Nguồn model/clip/VFX/runtime nguyên, diagnostic/art DRAFT, G1 mở. Tiếp theo đối chiếu local TRS theo joint/channel trước sửa curve/export; candidate qua hợp đồng asset/hai phòng trước runtime.

## Joint affine diagnostic · ST-22-83

[QA83](../../../../04-Dev-Plan/qa/ST-22-83/README.md) giữ 13 joint tại matched Shoot 5/34. Default-reference-normalized affine local linear Frobenius lớn nhất ở Arm.R (0,062873), kế Forearm.R (0,036964); world normalized-origin max Forearm.R 10,934641 mm. World/local/linear/translation metrics tách unit/frame; chưa là angle/TRS/bind/vertex parity hoặc causal proof. Current importer bỏ CUBIC tangents và tạo BEZIER/AUTO là static clue; historical79 code và nguyên nhân chưa chứng minh. Parent tái lập năm report nguyên byte; xem QA cho fresh review. Nguồn model/animation/VFX/runtime nguyên, diagnostic/art DRAFT, G1 mở. Tiếp theo tangent-handling counterfactual trên scratch trước source repair/export; candidate qua hợp đồng asset/hai phòng trước runtime.

## Zero-tangent counterfactual · ST-22-84

[QA84](../../../../04-Dev-Plan/qa/ST-22-84/README.md) thử handle-only policy trên copied Shoot action trong bộ nhớ tại một matched Shoot 5/34 timestamp. Source tangents hai CUBIC quaternion channels đều0; keys/122othercurves/original11actions nguyên. Max vertex difference40,157683mm→0,279963µm, RMS5,198420mm→0,107796µm; Muzzle residual0,214883µm. B2 rollback/full digests và cleanup exact. Parent5reports nguyên byte; xem QA cho independent runtime review. Không source save/export/candidate hoặc fullcurve/nonzero/generalcause/art proof; diagnostic/art DRAFT,G1 mở. Tiếp theo fixed Shoot sample/key/segment validation trước Save As candidate; asset gate/hai phòng trước runtime.
## Fixed finite Shoot sweep · ST-22-85

[QA85](../../../../04-Dev-Plan/qa/ST-22-85/README.md) đo nguyên zero-source-tangent handle policy84 trên47aliases/45logicalrequestedrows, thực tế44clocks; collision04/05 giữ cảhai với logicalweight. Max vertex baseline40,157683mm→residual0,355298µm; maxrowRMS residual0,114898µm (row25), pooledRMS0,108300µm/307440pairs/effect. Pooled là nonuniform logical sample statistic, không timeintegral hay45independentclocks. Cả12near-key sides được giữ; endpoint clamp/cachedscale1 được ghi;45B2rollback exact và control84 exact. Parent5coreJSON nguyên byte; xem QA cho fresh independent review. Chỉ onecopy trong bộ nhớ, không source/candidate/save/export/runtime change; chưa fullcurve/nonzero/C1/art/G1. Tiếp theo Save As một candidate .blend DRAFT riêng với policy đã giữ nguyên, rồi reopen và kiểm parity trên fixed grid trước export; nguồn gốc giữ nguyên, asset gate/hai phòng trước runtime.

## Persisted Shoot candidate · ST-22-86

[Candidate .blend DRAFT](shoot-zero-tangent-candidate/README.md) giữ11actions gốc và thêm `Unit-K.Shoot.ZeroTangent.DRAFT`, fakeuser=true/zeroactiveActionRefs/NLArefs; savedopening frame0/noactiveaction/11NLAmuted/basis reference, không neutral/art approval. File3.942.552bytes/SHA8dc90067… là đúng artifact được kiểm. [QA86](../../../../04-Dev-Plan/qa/ST-22-86/README.md) ghi source-minus-new bounded inventory/64keyhandlerecords/metadata và fresh readonly135Bpy+45native states exact85,45mẫu/44actualclocks,45rollback exact. Max residual0,355298µm; maxrowRMS0,114898µm khác pooledRMS0,108300µm/307440logicalpairs; không timeintegral/fullcurve proof. MộtSaveAs sau các lỗi harness đã kết thúc rõ trạng thái; finalfullcreateCLI chưa rerun sau readonlyaliasfix, không rebuilt.blendbyteidentityclaim. Xem QA cho review độc lập/tái lập. Nguồn gốc/model/clip/VFX/runtime cũ giữ; candidate/model/art DRAFT,0human/G1approvals. Tiếp theo chốt clip mapping và export GLB nháp riêng, kiểm roundtrip/asset contract/hai phòng trước runtime.

## Export preflight · ST-22-87

[QA87](../../../../04-Dev-Plan/qa/ST-22-87/README.md) có clipmap11entries, Shoot→`Unit-K.Shoot.ZeroTangent.DRAFT`,10row còn lại cho fullbundle tương lai; originalShoot giữnguyên/không chọn trong proposal. Hai freshreadonlyruns kiểm19RNAoptions/source12action fingerprints,5stableJSONbyteexact/3751oldtrackedfiles nguyên. ACTIVE_ACTIONS+mergednameShoot là đềxuất chưaápdụng, cần futurein-memorybinding; actualexport/interpolation/vertexcorrespondence/roundtrip chưa kiểm. Worker dừng do “Your workspace is out of credits”; không cóhandoff/freshreview, rootselfreview khôngindependentapproval, khôngretry/refill/purchase. Candidate86/model/art DRAFT,0humanapprovals,G1mở; khôngnguồn/asset/runtime mutation hoặcGLB mới. Tiếp theo review độc lập clip map/options/correspondence, rồi predeclare một Shoot GLB nháp và roundtrip; asset contract/hai phòng trước runtime.

## Shoot GLB roundtrip diagnostic · ST-22-88

[QA88](../../../../04-Dev-Plan/qa/ST-22-88/README.md) tạo đúng một GLB Shoot-only DRAFT từ candidate86 theo plan commit trước export, SHA b097c109…/446136bytes. Attribute ID chẩn đoán ánh xạ 6995 exported corners→6832 source vertices; 3626triangles/13joints/6materials/weights và full source rollback đạt. Parity NEEDS WORK: vertex max1,341719566m, max-row RMS0,182725874m, pooled RMS0,047395418m/314775pairs; Muzzle origin max1,261706748m. Artifact cách ly trong `shoot-glb-roundtrip-study`, không full Kai/runtime approval. Hai root readonly runs/5JSON trùng byte, hai ảnh actual r170 chỉ là technical visibility; Arm.R negative adjacent quaternion dots ở segments0/6 là dấu vết chưa cause proof. Không flip/normalize keys, đổi flags hoặc export lần hai. OWR serial root, review độc lập NOT_VERIFIED do workspace-agent credit; không retry/thay agent/refill/purchase. Nguồn/candidate/old assets/runtime giữ nguyên, 0human/art approvals/G1 mở. Tiếp theo predeclare một sign-continuity counterfactual trên bản sao frozen b097c109… và review độc lập khi có credit; full asset contract/hai phòng trước runtime.

## Shoot sign-continuity counterfactual · ST-22-89

[QA89](../../../../04-Dev-Plan/qa/ST-22-89/README.md) có một bản sao6134a5ea… chỉ đổi72byte sign bit ở Arm.R CUBICSPLINE keys1..6 của frozen88; all in/value/out triplets, signed-zero tangents vẫn0. JSON/header/keytimes/otherchannels/mesh/rig/weights/material/ID nguyên, không normalize/resample/export/SaveAs.45logicalrows/44actualclocks: vertex max1,341719566m→0,357465604µm, max-rowRMS0,107250949µm, pooledRMS0,091079628µm/314775pairs; Muzzle max1,261706748m→0,330754832µm. Source86/Baseline88 exact; hai fresh readonly runs/10JSON trùng byte (9exact creator), hai actual r170 technical stills. Đây là controlled sign contribution hữu hạn, chưa exporter historical root mechanism/fullcurve/C1/aim/contact/PBR/performance acceptance. New asset DRAFT/Shoot-only/debugID, nguồn/runtime và NEEDS WORK lịch sử88 giữ nguyên; independent review NOT_VERIFIED do workspace-agent credit, không retry/thay agent/refill/purchase. 0human/art approvals/G1 mở. Tiếp theo review frozen89 và chốt export sign policy/full Kai bundle riêng, asset contract/hai phòng trước runtime.

## Animation export preflight · ST-22-90

[QA90](../../../../04-Dev-Plan/qa/ST-22-90/README.md) bàn giao CLI chỉ đọc `assets:animation-check FILE [--require-kai-clips]` và15Node tests; [quy tắc dùng](export-animation-policy/README.md). Kiểm shape/time/nonzero quaternion/CUBIC adjacent key dot âm (middle value tuple, bỏ dấu tangent/LINEAR/STEP), không tự flip/normalize/repair. Optional Kai names đọc7tên từ manifest, không là full rig/socket/quality contract. ST88 báo Arm.R pairs0/1 và6/7; ST89 không sign finding nhưng thiếu6clip ở Kai-names mode; original11/shippedKai PASS hẹp. Hai lượt5realGLBcases/6JSON trùng byte, input/source hashes nguyên,0productGLB/export/provider writes. OWR serial root/self-QA; independent review89/90 NOT_VERIFIED do credit, không retry/thay agent/refill/purchase. Existing5GLBgate/CI/runtime nguyên; model/art DRAFT,0human/art approvals,G1 mở. Tiếp theo review frozen89/preflight và predeclare full Kai bundle/sign policy riêng, full asset contract/hai phòng trước runtime.

## Full action bundle study · ST-22-91

[QA91](../../../../04-Dev-Plan/qa/ST-22-91/README.md) có raw27cb377f… và sign-guardfb11fe45…/818980bytes mỗi file, đủ11mapped clip names từ candidate86/Shoot zero-tangent;1actual Blender export+1experimental derivative, không SaveAs/overwrite nguồn. Methodprobe11copies/filter23rows/reentry và actual bounded source12actions/IDs/refcounts/opening/selection/filterRNA cleanup exact. Raw7sign boundaries; guard4streams/210keys/2520sign-bit bytes, raw JSON/times/geometry/rig/weights/material/ID nguyên; preflight names+sign PASS hẹp.75logicalrows/74clip-clockgroups/524625pairs pervariant, guarded vertex max0,581158429µm, max-rowRMS0,212056795µm, pooledRMS0,112104818µm, Muzzle0,630487109µm. Shoot45rows,other10clips chỉ0/half/end;5new Jump/Land/Pose_Check sign-boundary interiors NOT_VERIFIED, không fullcurve/C1/originalGLB-motion/quality proof.2readonly runs/10JSONbyteexact,8exact creator,3actual r170 technical stills. Fullbundle-study folder DRAFT/diagnosticID, không runtime contract/controller/VFX/two-room/art/G1 acceptance; review89/90/91 NOT_VERIFIED do credit,không retry/thay agent/refill/purchase.0human/art approvals/G1 mở; next predeclare readonly holdouts ở5intervals, không re-export.

[ST99 · Jump Thigh.R](jump-thigh-study/README.md) giữ riêng GLB nháp đã kiểm 90 thời điểm Jump. Chưa duyệt runtime, art hoặc G1.

[ST101 · Land Arm.L](land-arm-study/README.md) kế thừa Jump ST99, đã kiểm 177 thời điểm Land. GLB chỉ dùng để review.

[ST103 · Pose_Check Thigh.L](pose-thigh-study/README.md) kế thừa Jump và Land, đã kiểm 250 thời điểm Pose_Check. GLB chỉ dùng để review.
