# ST-22-83 · Joint affine diagnostic · DRAFT

Đã đo **13 joint tại một matched timestamp Shoot 5/34** sau clock test ST82. Local linear-block Frobenius lớn nhất ở **Arm.R: 0,06287283377822016**, kế đến **Forearm.R: 0,036964437707526505**. Đây là metric của **default-reference-normalized affine frames**, chưa là góc xoay, TRS equality, skin/vertex error hoặc nguyên nhân định lượng của importer. Model/animation/VFX/runtime giữ nguyên; **diagnostic/art DRAFT, 0 human approvals, G1 mở**.

## Kế hoạch và reference

Nền `938ae68`; [plan](plan.md) commit **d5a8477331e71d3bd2f656e50c33e99e67ab7318 trước posed measurement**, giữ nguyên byte. Worker `joint_worker83` triển khai scratch; `joint_method_reviewer83` chỉ kiểm phương pháp/static source. [Method receipt](method-review/method-review.json) có status PLAN_ONLY_READY_WITH_REQUIREMENTS, không runtime approval. Root tích hợp/tái lập/check, fresh runtime reviewer sau freeze; không tính parent là reviewer độc lập thứ hai.

Một thời gian duy nhất: **0,08823529879252116 s**, actual Bpy frame **2,117647171020508** ở 24fps, đúng ST82 Nactual/B. Native default scene trước action cho G₀; Bpy edit-rest world cho H₀. C đổi (x,y,z)→(x,−z,y). Đặt **K=inv(C·G₀)·H₀**, Jhat=H(t)·inv(K); so world Jhat với C·G(t). Local so inv(Jhat_parent)·Jhat_child với inv(G_parent)·G_child; Pelvis có virtual parent từ node15/Unit-K Rig và armature world matrices.

K là phép chuẩn hóa reference affine cố định, **không được chứng minh là importer basis correction/pure bone-roll/TRS conversion/bind identity**. Native default và Bpy edit-rest là hai reference definitions; default hierarchy không exact inverse-bind. Report giữ G₀·IBM−I, K determinant/singular values/condition/orthogonality/translation, hierarchy và FULL inheritance flags. Reference closure gần0 theo định nghĩa, không là independent pose parity proof. K không fit từ posed data. Raw native XYZ/XYZW TRS và Bpy pose-basis/WXYZ values giữ riêng với basis labels; angles/TRS equality **NOT_MEASURED**.

## Bốn metric tách riêng

| Metric | Maximum | Joint |
| --- | ---: | --- |
| World linear-block Frobenius, unitless | 0,09817414556743578 | Forearm.R |
| World normalized-frame origin residual, m | 0,010934640711117329 | Forearm.R |
| Local linear-block Frobenius, unitless | 0,06287283377822016 | Arm.R |
| Local translation component norm, native parent-coordinate source units | 2,1221686539997858e−7 | Forearm.R |

[Report](worker/results/report.json) giữ đủ13 rows/full matrices/bốn rankings; exact tie chọn source joint ordinal nhỏ nhất. World origin residual không phải anatomical joint-head hoặc mesh vertex distance. Local translation là component norm trong reconstructed native parent frame, numerically source meters trước parent transform, không là world displacement khi parent có affine/nonuniform scale. Không trộn world/local hoặc linear/translation units, không đặt quality threshold. World residual có thể truyền từ ancestor; local residual là effective parent-relative affine frame, chưa là authored pose-basis channel error/cause.

Native dùng GLTFLoader r170 thật, association raw node IDs, một owned rig/mixer/action/LoopOnce/clamp/weight1, cập nhật world/skeleton. Bpy mở saved blend, direct Shoot influence1/REPLACE, NLA muted/reset basis/frame, depsgraph; finite/affine/invertible input checks, cleanup và không save. Fresh vertex3934 và Muzzle origins native/Bpy **khớp ST82 Nactual/B exact**; chỉ giữ point controls, không full mesh coordinate arrays. Không kiểm aim/axis/range/hit.

## Clue tĩnh của importer

Source Shoot có **37 STEP và hai CUBICSPLINE rotation channels: Arm.R/Forearm.R**. Tám scalar quaternion FCurves tương ứng trong saved blend đều8keys/BEZIER/AUTO. Current installed importer4.3.47 dispatches bone channels, lấy `values[1::3]` bỏ tangent tuples, chuyển rotation/bone edit-relative values, tạo BEZIER/AUTO handles. [Method review](method-review/method-review.json) và Worker report ghim file hashes/statement locators/call path; hashes khớp retained ST81 current importer inventory.

Đây là current-source behavior và saved-curve inventory. Historical ST79 importer-source hash không có, nên chưa chứng minh source code lịch sử hoặc nguyên nhân định lượng của pose discrepancy. Không làm curve ablation/repair/reimport/export. Việc hai local maxima nằm ở hai joint có CUBIC channels là finite observation, chưa là causal proof.

## Review và tái lập

[Fresh runtime reviewer](reviewer/README.md) kết luận **PASS_FINITE_DIAGNOSTIC_WITH_LIMITS**, không có finding chặn trong phạm vi hữu hạn. Own solve-based algebra kiểm đủ 13 rows/full matrices/four rankings/reference/IBM/K/virtual-parent/units; không import Worker hoặc historical reviewer modules. Own native/Bpy probes tại **Pelvis, Spine, Arm.R, Forearm.R**, cả reference và một posed clock, khớp matrices/virtual-parent/armature/clocks/vertex3934/Muzzle **exact**. Reviewer ghim 103 critical source/old-QA/plan/method files và closed Worker packet, không sửa nguồn.

Numerical roundoff budget tách khỏi quality threshold. Largest compared-report numerical difference quan sát khoảng9,27e−16 (đơn vị theo từng field, không world-error bound). Exact ranking/ties được kiểm từ stored row metrics; bốn maxima được đối chiếu độc lập. Hai world-linear bottom rows ordinal1≈1,703362109e−24 và ordinal0≈1,703350276e−24 đều thành0 dưới solve arithmetic: thứ tự gần0 phụ thuộc cách tính, không là product defect hoặc physical ranking guarantee. Audit-only ordering assumption được ghi/sửa trong history; không sửa Worker data hay âm thầm đặt art tolerance.

Bundle reviewer **15 file/152.956 byte**, SHA-list `c13e38adb13017f9c457a6c0039e69e3933dfcd5bbadee094b55c311d1fe4e46`. [Root chạy vendored reviewer](parent-reviewer-reproduction.json) bằng fresh Worker results đã có, hai own probe subprocesses exit0; **audit/native/bpy JSON nguyên byte** trong cùng môi trường. Method-only reviewer và runtime reviewer có vai trò khác nhau; parent không là independent reviewer thứ hai/human approval. Không cộng số assertions thành nhóm approval giả.

[Worker](worker/README.md) đóng băng **13 file/268.956 byte**, SHA-list `7b982f8a3dc0f1a8c478a8d3c1ab689c9f84f39e1d62b7c59a24b7f34328c8ee`. [Parent reproduction](parent-reproduction.json): portable entry point/hai subprocess exit0; **report.json/native.json/bpy.json/pins.json/preservation.json nguyên byte** trong cùng môi trường. commands.json có actual paths nên không là stable output. Shared raw decoder ST81 được resolve theo repo path/hash, không copy. Parent reproduction không tự trở thành independent evidence/human acceptance.

Tái lập `PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_EXTERNAL_RESULTS NEW_EXTERNAL_TRANSIENT`; hai output dirs mới, ngoài repo/package, không symlink. Node24.22.3/Three0.170.0/Blender4.3.2/importer4.3.47/Python3.12.14/NumPy2.3.5 có sẵn; state/cache nằm trong transient, không HOME. Không install/network/provider/source save/export/event dispatch. Compact joint matrices/raw basis values giữ trong snapshots, không full mesh arrays/GLB/blend/probe copies.

History giữ lỗi locator metadata run1, sửa bằng following-statement disambiguation; run3 bổ sung strict input invertibility controls. Backend snapshots/13 rows/rankings run2–3 nguyên, fixed clock/grid/metric không đổi. Chỉ final frozen outputs giữ trong packet; source/runtime nguyên.

## Bảo toàn, kiểm và tiếp theo

Root [audit](integration-audit.json) ghim **3.458 other tracked files**, gồm immutable plan83; tám docs/canvas paths được phép cập nhật, canonical append-only, journal ba mục/ST80 archive nguyên. Canvas chỉ append một QA file: **3 boards/128 assets/198 motion nodes**, old nodes/assets/edges/layout/index/jobs giữ.

[Game checks](game-checks.json): **895 tests/78 files**, lint/format/build/assets đạt; final docs/native logs ở QA83. Không CI claim, không gameplay/UI hoặc runtime asset đổi để cần lượt playtest mới. Numerical diagnostics không thay asset gate/human/art/G1.

[Provider](provider-status.json): local catalog curl7/HTTP000, Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase hoặc gửi lại uncertain jobs. Tiếp theo thử counterfactual xử lý tangent của hai CUBIC channels trên scratch/reference riêng trước sửa source hoặc export ứng viên; mọi candidate vẫn qua hợp đồng asset/hai phòng trước runtime. Full curve/C1/contact/aim/PBR/neutral/roundtrip/runtime/performance/human/G1 chưa duyệt.
