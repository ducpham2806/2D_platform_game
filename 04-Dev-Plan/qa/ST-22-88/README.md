# ST-22-88 · Shoot GLB roundtrip diagnostic · NEEDS WORK

Một GLB Shoot-only được export đúng một lần theo [plan đã commit trước](plan.md), từ candidate86 đóng băng. **Cấu trúc và bảo toàn nguồn đạt; pose/Muzzle parity NEEDS WORK.** Artifact được cách ly DRAFT, chưa thay nguồn/gameplay/runtime hoặc được duyệt art/G1. [Story88](../../stories/ST-22-88-unit-k-shoot-glb-roundtrip.md).

## Artifact và kết quả đã đo

[GLB và provenance](../../../05-Assets/prototype-3d/review/kai-unit-k/shoot-glb-roundtrip-study/) · SHA256 `b097c10994cbc1bc43926880fedfbbe42ff25e0a284a3debbefcfc41a4bda7ac`, 446136 bytes. Chỉ có Shoot, không phải full Kai clip bundle. Attribute `_ST88_SOURCE_VERTEX` phục vụ chẩn đoán còn nhúng trong GLB.

| Kết quả | Giá trị |
| --- | --- |
| Logical rows / actual Bpy clocks | 45 / 44; collision04/05 giữ nguyên |
| Exported corners / source IDs | 6995 / 6832, phủ đủ IDs |
| Triangles / joints / materials | 3626 / 13 / 6, đối chiếu ID/name đạt |
| Normalized weight component / sum gap | 0 / 0; sanity budget predeclared1e−6 |
| Samplers | 37 STEP + 2 CUBICSPLINE |
| Max vertex distance | 1.3417195655072174m, Shoot85::03 @0.06499999761581421s |
| Maximum per-row RMS | 0.1827258739854006m, Shoot85::40 |
| Pooled RMS | 0.04739541820203438m = sqrt(707.0871616869327/314775) |
| Muzzle origin max | 1.2617067481364757m |
| Duplicate-ID coordinate component gap | 0 |

[Raw report](worker/results/report.json) giữ mọi row, clock/endpoint cache/witness/ties/Muzzle. Denominator là45×6995 exported corners, collision được tính hai lần, không time integral/45independent clocks. Row0/endpoint vertex gap chỉ khoảng0.222µm nhưng không cứu kết quả giữa clip. Tất cả45source Bpy point digests/clocks/Muzzle exact frozen86B1; source full bounded authoring/all12actions/opening/IDs/refs cleanup đạt. Chỉ fixed C(x,y,z)=(x,−z,y), không fitting/alignment.

[Raw quaternion observation](quaternion-sign-diagnostic.json) được tái lập bằng worker/inspect_quaternions.py: Arm.R mới có adjacent key dots âm ở segments0/6, hai CUBIC channels tangents vẫn0; original Shoot không có sign discontinuity tương ứng. Đây là dấu vết **chưa cô lập nguyên nhân**, chưa chạy flip/normalize/counterfactual. Không tune flags hoặc export lần hai.

## Review, tái lập và ảnh

OWR thực hiện serial trong root theo router khi agent không khả dụng: method → implementation → self-QA. [Blocker](review-blocker.json) giữ lỗi workspace-agent credit từ87; không retry/thay agent/refill/purchase. **Independent review NOT_VERIFIED**, root không là reviewer độc lập. Bản preflight87 không được hồi tố thành reviewed.

[Parent reproduction](parent-reproduction.json): hai fresh readonly CLI runs thành công, năm core JSON byte-identical; creator metric report exact readonly. [Worker packet/recipe](worker/README.md) giữ đúng creator code đã chạy, original successful receipts, hai readonly failures sau cleanup, final readonly-only harness fix và missing cached-browser failure. Final complete creator CLI không rerun; creator selection readback assertion chưa có lúc export, dù restoration đã thực hiện. Final readonly đã assert selection; không hồi tố assertion đó. Known Blender shading enum warning giữ trong raw logs.

Ảnh actual r170/installed Chromium chỉ technical visibility: [t=0](captures/reference-zero.png), [t=0.08823529879252116s](captures/explicit84-clock.png), [capture metadata](captures/capture.json), [quan sát DRAFT](visual-observations.json). Original GLB ở trái, export ở phải; ảnh không là phép đo candidate-vs-export và chưa chụp worst row03. Chưa fullcurve/C1/aim direction/contact/PBR/performance/art/human/runtime acceptance; 0human/art approvals, G1 OPEN.

## Tích hợp và giới hạn

3793 other tracked paths gồm plan đóng băng được bảo toàn; old source/candidate/model/animation/VFX/runtime nguyên. Canvas chỉ append2file refs (QA + diagnostic folder),3boards/128assets/205motionnodes; không sửa assets/jobs/index/edges/layout/oldnodes. Nhật ký3mục, archive ST85 nguyên nội dung. format/docs0cảnhbáo/native OhMyGame project-preview-canvas đạt.

OhMyGame native validators dùng checkout WhiteTowerAI/ohmygame beta.5.12 commit ae465347…; không cài dependency/upgrade engine. Agent credit là chặn review độc lập; provider login/credit/jobs chưa xác minh, không activation/generation/uncertain retry/mua gói. Dữ liệu raw lớn ở scratch ngoài Git; [manifest](manifest.json)/SHA inventories giữ payload gọn. Không claim rebuilt GLB byte identity, full production asset contract hoặc CI/playtest mới.

Tiếp theo: predeclare riêng một sign-continuity counterfactual trên bản sao exact frozen b097c109…; giữ artifact88 và nguồn, sau đó review độc lập khi có credit. Chỉ xét runtime sau full Kai asset contract, hai phòng và art/G1.
