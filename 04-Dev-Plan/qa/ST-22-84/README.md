# ST-22-84 · Source-zero-tangent handle counterfactual · DRAFT

Tại **một matched timestamp Shoot 5/34**, copied action trong bộ nhớ với source-derived zero-tangent handles giảm max vertex difference từ **40,157682750 mm xuống 0,279962809 µm**; RMS từ **5,198420148 mm xuống 0,107795643 µm**. Rollback khớp baseline toàn bộ 6.832 vertices và Muzzle. Đây là một combined handle-policy counterfactual, **chưa lưu bản sửa**, chưa xác minh toàn curve hoặc duyệt art. Nguồn model/animation/VFX/runtime giữ nguyên; **diagnostic DRAFT, 0 human approvals, G1 mở**.

## Plan, static preflight và policy

Nền `3a28185`; [plan](plan.md) commit **9db491f4c78fcc3b88db34316be3ffac9355b7ff trước posed measurement**, giữ nguyên byte. OWR root điều phối; tangent_worker84 triển khai scratch; [method-only reviewer](method-review/method-review.json) không runtime approval; fresh runtime reviewer sau freeze. Root reproduction không là reviewer độc lập thứ hai.

[Preflight](static-preflight/static-preflight.json)/[proposal](static-preflight/method-proposal.md) giữ exact source/code hashes: data-only GLTFImporter.read/checks + set_convert/pre_compute/compute_vnodes, không gọi create/import operator hoặc tạo Bpy imported objects/actions. Tám quaternion FCurves Arm.R/Forearm.R có8keys mỗi curve; **64scalar keyvalues và64frames khớp packedFloat32 từng byte**, kể cả signed zero, source times finite/increasing. Hai sign arrays toàn+1, không antipodal flip. **32source4D in/out tangent tuples đều0**. Runtime phải lặp preflight, fail nếu khác/nonzero/sign-changing, không chọn policy sau khi thấy pose.

Map source XYZW→pose WXYZ là Q(v)=(w,x,−z,y), sau đó T(v)=conjugate(editbone_rot) @ ((rotation_after @ Q(v)) @ rotation_before). Fixed Hamilton products là real4D linear; Float32 evaluation có rounding. Không normalize tangents, quaternion-vector rotation hoặc fit pose. Nguồn này chỉ kiểm zero derivatives; không suy ra implementation xử lý nonzero/generalCubic đúng. Current importer source và historical79 source identity khác nhau; lịch sử không có retained importer hash.

Một timestamp cố định **0,08823529879252116 s**, Bpy frame **2,117647171020508**,24fps/base1. Native actual GLTFLoader r170/fresh owned rig/mixer/action weight1/LoopOnce/clamp/world+skeleton supplies N. Bpy original Shoot=B0 → owned memory-only action.copy()=B1 → original Shoot=B2; direct action influence1/REPLACE, NLA muted/reset basis/frame/depsgraph mỗi trạng thái.

B1 chỉ đổi **handle coordinates/types của8scalar curves/64keys** sang FREE; giữ BEZIER và mọi key co bit, 122othercurves, toàn11originalactions nguyên. X ở saved-frame thirds; Y dùng sourceΔseconds*T(tangent)/3; vì source tangents0, lưu trực tiếp own saved keyY, kể cả sign. First unused left/last unused right=ownco. Actual storedF32handles/rounding và before/after snapshots giữ trong Worker evidence. Source bracket[0;0,12999999523162842]s, saved[0;3,119999885559082]frames; u_source0,6787330925305597/u_Bpy0,6787330925305596. Đây là normalized-segment time map có handle rounding, không exact source-time/full-curve parity.

## Bốn metric riêng

| Effect | Max vertex distance (mm) | RMS (mm) | Witness global ordinal |
| --- | ---: | ---: | ---: |
| B0−N baseline | 40,15768275001159 | 5,198420147710051 | 3934 |
| B1−N intervention residual | 0,000279962808568515 | 0,000107795642881921 | 3879 |
| B1−B0 response | 40,15765131062678 | 5,198414813074639 | 3934 |
| B2−B0 rollback | 0 | 0 | 0, tất cả6832 tied |

[Report](worker/results/report.json) giữ valid6832, Kahan squared sums/RMS, maxabscomponent, lowest-ordinal exact-tie witness với primitive/local/global ordinals; residual ties3879/3880/3881 chọn3879. Maxima giữa effects có thể khác vertex, không cộng scalar max norms. Fixed3934 vectors và Muzzle giữ riêng. Identity B1−N=(B0−N)+(B1−B0) có observed max component residual0 trên vertices/Muzzle trong lượt này, không floor/quality tolerance.

Muzzle-origin baseline **38,008830906 mm** → residual **0,214882855 µm**, response38,008634061mm; rollback0. Đây chỉ origin, chưa axis/aim/range/hit. Fresh N/B0 fullcoordinate digests/vertex3934/Muzzle exactST82 Nactual/B; B2 fullcoordinate digest/Muzzle exactB0. Không thay bằng historical arrays; full coordinates chỉ ở external transient.

All11originalactions authoring RNA/custom/group/curve/key/sample/modifier fingerprints trước B0/sau B2/sau cleanup exact. Read-only/computed RNA evaluation state được tách khỏi authoring properties. Copied122non-targetcurve fingerprints và64co bits exact; diff chỉ bốn handle fields. Finally detach/remove owned copy, clear evaluated meshes, restore exact opening action/influence/blend/NLA/frame/subframe/basis and Bpy ID inventory. Không persist candidate hoặc source save/export.

## Runtime review và tái lập

[Fresh runtime reviewer](reviewer/README.md) kết luận **PASS_BOUNDED_MEASURED_COUNTERFACTUAL_DRAFT**, không blocking finding trong scope. Own raw GLB decoder xác nhận hai CUBIC channels/32zero4Dtangents và source times; own math.dist/math.fsum reducer đối chiếu đủ6.832vertices×4comparisons, sums/RMS/max/components/witness/ties/algebra và Muzzle **exact với recorded metrics**, không chỉ trong numerical roundoff allowance.

Own native và Bpy original/copy/rollback probes không import Worker modules, tái tạo **full coordinate digests** N/B0/B1/B2, sáu selected ordinals0/2158/3879/3934/3958/6831, Muzzle/clocks, eligible curve/cleanup controls exact. Reviewer giữ177critical source/QA81–83/plan/method/static/Workerfiles nguyên. Bpy context-reporting getter ở own probe ban đầu không được hỗ trợ; lỗi harness xảy ra sau cleanup/trước report, đã ghi history và sửa getter với cùng policy/clock, không là source defect hay đổi intervention.

Bundle **15file/131.405byte**, SHA-list `bc8d09eac96c782401f4e441666bbae03c62dae698ca7433925e916bcbc3a61b`. [Root chạy vendored audit](parent-reviewer-reproduction.json) hai subprocess exit0: **audit/own-native/own-bpy JSON nguyên byte**. `preservation.json` parsed JSON bằng nhau, bytes khác chỉ inventory key order do package chuyển external scratch→trong repo; không normalize/rewrite frozen evidence hoặc gọi cả bốn byte-exact. Mọi source record/guard đều bằng nhau. Root không là independent reviewer thứ hai; numerical/counterfactual review không là asset/art/human/G1 approval.

[Worker](worker/README.md) **13file/428.080byte**, SHA-list `e96d406d0622cfdb8751688d046883291ff8b95c64bdc1938b794ddd2aea7b30`. [Parent](parent-reproduction.json) chạy portable entry point/hai subprocess exit0; **report/native/bpy/pins/preservation JSON nguyên byte** cùng môi trường. commands.json chứa actual paths nên không stable output. Shared preflight/raw decoder reuse không là independent review mới. History giữ harness audit tightening/guard alignment, numeric policy/time/backend outputs không đổi.

Tái lập: `PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_EXTERNAL_RESULTS NEW_EXTERNAL_TRANSIENT`. Outputs mới, ngoài repo/package, không symlink. Node24.22.3/Three0.170.0/Blender4.3.2/importer4.3.47/Python3.12.14 có sẵn; state/cache trong transient, không HOME. Full N/B0/B1/B2 points và fullauthoring serialization chỉ external; packet giữ digests/compact eligiblecurves/controls/witnesses, không fullmesharrays/GLB/blend/importer copies. Không dependency install/network/provider/event dispatch.

## Giới hạn, kiểm và bước tiếp

Thay handle policy của hai channels cùng lúc tại một sample, không tách contribution từng channel; chưa whole-importer/historical/source-cause/generalcurve/nonzero tangent/C1/contact/aim/PBR/neutral/roundtrip/runtime/performance acceptance. Mức giảm max/RMS là descriptive, không art threshold hoặc promised improvement. Không sản xuất bản sửa để đưa vào game.

Root [audit](integration-audit.json) bảo toàn **3.515 other tracked files**, gồm immutable plan84; tám docs/canvas paths được phép cập nhật, canonical append-only, journal3/ST81 archive nguyên. Canvas chỉ append một QA file: **3boards/128assets/199motionnodes**, oldnodes/assets/edges/layout/index/jobs nguyên. [Game checks](game-checks.json):895tests/78files,lint/format/build/assets đạt; final docs/native logs ởQA84. Không CI claim hay gameplay/UI/runtime asset đổi cần playtest mới.

[Provider](provider-status.json): catalogcurl7/HTTP000,Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase/uncertainjobretry. Tiếp theo kiểm policy này trên tập mẫu/key/segment Shoot đã chốt trước khi nghĩ tới Save As candidate; chưa wholecurve proof, mọi candidate vẫn qua hợp đồng asset/hai phòng trước runtime. Model/art DRAFT,G1 mở.
