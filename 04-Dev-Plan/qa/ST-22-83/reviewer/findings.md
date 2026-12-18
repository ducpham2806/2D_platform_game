# Independent finite runtime findings

**Verified:** the 13-row Worker diagnostic is numerically consistent with its raw matrices, source hierarchy, all retained inverse-bind matrices, K construction, virtual parent, flags, distinct raw TRS basis labels, four separated units/rankings, and selected fresh backend observations. No blocking mismatch was found within this finite scope.

| Metric | Witness | Worker value | Independent solve value | Unit |
| --- | --- | ---: | ---: | --- |
| World linear | Forearm.R | 0.09817414556743578 | 0.09817414556743587 | 3×3 Frobenius, dimensionless |
| World origin | Forearm.R | 0.010934640711117329 | 0.010934640711117345 | normalized-frame origin meters |
| Local linear | Arm.R | 0.06287283377822016 | 0.06287283377822017 | 3×3 Frobenius, dimensionless |
| Local translation | Forearm.R | 2.1221686539997858e-7 | 2.1221686538414632e-7 | native parent-coordinate source units |

Local linear second place is Forearm.R (Worker 0.036964437707526505). Every row's full matrices, deltas, metrics, static closure, inverse-bind residual and K diagnostics were independently checked. The greatest difference over compared report values is 9.270779842863053e-16. Independent arithmetic comparisons allow absolute/relative 5e-13 to accommodate solve-versus-inverse roundoff; this is an auditor arithmetic control, **not an asset quality threshold**. Separately probed backend matrices and source-point controls are exact matches, with zero tolerance.

Exact frozen rankings are independently formed from every stored metric and the lowest-source-ordinal tie policy. The independent solver reproduces all four maxima and all separated orders. One lower-order case depends on roundoff: world-linear ordinal1 is 1.7033621090948196e-24 and ordinal0 is 1.7033502761811854e-24 in the Worker; both become 0 under solve arithmetic, so the independent solver orders this pair by ordinal. Both values, orders and classification are explicitly retained in audit JSON. This is not silently reported as bit-exact rank reproduction.

**Verified backend controls:** fresh independent r170 and Bpy probes exactly match Pelvis/Spine/Arm.R/Forearm.R default/edit-rest and posed matrices; source parent node15/virtual-parent and armature references; the sole matched clock; and vertex3934/Muzzle Nactual/B against frozen ST82. One active native action, weight/timeScale1, LoopOnce/clamp; Bpy direct Shoot influence1/REPLACE with NLA muted; cleanup and no-save state are checked.

**Verified static evidence:** Shoot has 37 STEP and 2 CUBICSPLINE channels; the latter are Arm.R.rotation and Forearm.R.rotation. Eight saved quaternion scalar curves have eight keys each with BEZIER interpolation and AUTO handles. All four current importer source hashes and method-review statement locations/call path were rechecked. Current source discards tangent tuples, changes bone rotation basis and creates BEZIER/AUTO curves.

**Unknown:** historical ST79 source identity and quantitative pose cause. Static installed behavior and saved curve inventory do not establish causality. No ablation/repair/export or additional clock was introduced.

K is static **default-reference normalization**, not a proven importer-axis/roll correction, source authoring transform or bind identity. Native default G0 and saved Bpy edit-rest H0 are different references; G0·IBM residual remains separate. Static closure is zero by construction and proves no posed parity. K may contain scale, shear and translation. World origin residual may carry ancestor differences and is not a joint-head/mesh-vertex distance. Local translation is expressed in reconstructed native parent coordinates, not world displacement under affine/nonuniform scale. Raw native XYZW and Bpy WXYZ pose basis values are kept apart; angles/TRS equality remain NOT_MEASURED.

**Not verified:** whole curves/C1/contact/aim/PBR/neutral/export-roundtrip/runtime/performance, art or human/G1 acceptance. 0 human/art approvals; G1 remains open. Sources are unchanged.
