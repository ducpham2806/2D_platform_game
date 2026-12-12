# ST-22-89 · Shoot sign-continuity counterfactual · DRAFT

Một thử nghiệm sign-only đã hoàn tất trên **bản sao riêng** của GLB ST88. Chỉ72byte dấu thay đổi; sai lệch vertex max giảm từ1,342m xuống khoảng0,357µm trên45mẫu/44clocks. Đây là bằng chứng kỹ thuật hữu hạn, chưa duyệt art/runtime/G1. [Plan commit trước asset write](plan.md) · [Story89](../../stories/ST-22-89-unit-k-shoot-sign-continuity.md).

## Artifact và can thiệp duy nhất

[GLB/provenance](../../../05-Assets/prototype-3d/review/kai-unit-k/shoot-sign-continuity-study/) ·446136bytes/SHA256 `6134a5ea96409051258977dab243c29a1d17f698e96eb3addf56df3256f12f5d`. Input b097c109… ST88 và lịch sử NEEDS WORK giữ nguyên.

[Intervention receipt](worker/results/intervention.json): Shoot→Arm.R rotation→CUBICSPLINE sampler7/output accessor52. Giữ key0 làm anchor, dot với quaternion đã chọn trước đó<0 thì toggle Float32 sign bit của cả in/value/out triplet. Chính xác keys1..6 đổi72Float32 sign bits/72byte XOR0x80. Tangents zero trở thành signed-zero, vẫn numerical0. Không normalize/fit/resample/retime/export/SaveAs.

GLB JSON/header/length/keytimes/otherchannels/mesh/rest rig/material/skin/weights/diagnostic vertex ID nguyên byte; endpoints0/7 nguyên, quaternion magnitudes bits exact, không accessor/sampler alias chạm output. Asset vẫn Shoot-only/debugID DRAFT, chưa full Kai bundle hoặc production consumer.

## Đo cùng lưới và source controls

[Comparison](worker/results/comparison.json) · [baseline rows](worker/results/baseline/report.json) · [counterfactual rows](worker/results/counterfactual/report.json).

| Chỉ số | Unchanged88 baseline | Sign-only copy |
| --- | --- | --- |
| Max vertex distance |1.3417195655072174m,row03 |0.3574656037943821µm,row22 |
| Maximum per-row RMS |0.1827258739854006m,row40 |0.1072509487672298µm,row22 |
| Pooled RMS |0.04739541820203438m |0.09107962830697913µm |
| Pooled sumSquared |707.0871616869327m² |2.6112156009434837e−9m² |
| Pooled denominator |314775 |314775 |
| Muzzle origin max |1.2617067481364757m |0.3307548318441571µm |
| Duplicate-ID component gap |0 |0 |

47aliases/45logicalrows/44actualBpyclocks, collision04/05 giữ logical weight hai lần; denominator45×6995 exported corners, không time integral/45independent clocks. 6995corners phủ đủ6832 source IDs,3626triangles/13joints/6materials/normalized weights đạt;37STEP+2CUBICSPLINE nguyên. Fixed C(x,y,z)=(x,−z,y), không alignment/fitting.

Fresh source45Bpy coordinates/clocks/Muzzle exact86B1; full bounded authoring/all12actions/opening/selection/IDs/reference cleanup. Pinned88 READONLY helper làm0export; actualSettings chỉ là recipe đọc để ghi báo cáo, không áp dụng. Known Blender shading enum warning giữ trong logs. Fresh90native rigs/run, hai actual GLB parses riêng. Baseline88 full numerical rows/summary/coverage/samplers exact. Shared reducer chỉ đổi task/base/plan/role/status metadata; số đo nguyên.

Kết quả hỗ trợ đóng góp nhân quả của sign representation trong phép so sánh có kiểm soát ở r170/grid này. Chưa chứng minh cơ chế lịch sử bên trong exporter, fullcurve/C1/aim/contact/PBR/performance hoặc chất lượng production. Không đặt tolerance art/pose mới hoặc thử policy khác sau khi xem kết quả.

## Tái lập và ảnh

[Worker recipe](worker/README.md) · [creator output pins](worker/creator-receipt.json) · [parent reproduction](parent-reproduction.json). Creator CLI thành công và hai fresh readonly runs:10stable reports byte-identical,9exact creator (lifecycle ghi1write ở CREATE/0 ở READONLY). 0failed creator/readonly calls,0Blender export/source saves. READONLY tính lại expected bytes trong memory, kiểm file sẵn có, không tạo asset khác. Full raw point arrays/topology external, không Git payload; core rows/witness/ties/clock/mapping giữ trong reports. Code/helper/tool pins và closed SHA inventories được lưu.

Actual Three170/installed Chromium156: [baseline worst row03](captures/baseline-worst-row03.png), [explicit84clock](captures/explicit84-clock.png), [metadata](captures/capture.json), [root observations DRAFT](visual-observations.json). Trái là unchanged88, phải sign-only; ảnh kỹ thuật không render Blender source, không pixel parity hoặc art approval. Worst counter row22 chưa capture. Không mở preview/tab/site cho người dùng.

OWR serial root method→implementation→self-QA theo Game Studio router; root là tác giả, không reviewer độc lập. [Blocker](review-blocker.json): workspace-agent credit chưa có bằng chứng phục hồi, không retry/thay agent/refill/purchase. **Independent review NOT_VERIFIED.** Không hồi tố duyệt ST87/ST88, không human/art approvals/G1 acceptance.

## Tích hợp và tiếp theo

3881othertrackedpaths gồm immutableplan89 giữ nguyên; old QA88/candidate/source/model/animation/VFX/runtime/production manifest nguyên. Canvas chỉ append2file refs:3boards/128assets/207motionnodes, oldnodes/assets/jobs/index/edges/layout/viewport giữ. Nhật ký3mục/ST86 archive nguyên; start/context budget giữ. format/docs0cảnhbáo/native OhMyGame project-preview-canvas đạt.

OhMyGame native validators dùng pinned WhiteTowerAI/ohmygame beta.5.12/ae465347…; tool/provider login/credit/jobs chưa xác minh, không activation/generation/uncertain retry/mua gói/cài dependency. Existing5GLB asset gate không nghiệm thu file diagnostic này. [Root self-review](self-review.md) và [manifest](manifest.json) ghi giới hạn; không claim CI/newgameplay playtest.

Tiếp: review độc lập frozen89 khi có credit và chốt export sign policy/full Kai bundle theo phạm vi riêng; full asset contract/hai phòng/art/G1 trước runtime. Bản sao6134a5ea… DRAFT, original88 NEEDS WORK,0human/art approvals/G1 OPEN.
