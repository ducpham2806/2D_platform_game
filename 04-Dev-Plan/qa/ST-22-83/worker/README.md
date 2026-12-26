# ST-22-83 · Default-reference-normalized joint affine diagnostic · DRAFT

**MEASURED_ONE_CASE_DEFAULT_REFERENCE_NORMALIZED_AFFINE_DRAFT.** One predeclared case: `Shoot::mid-02`, phase **5/34**, at matched ST82 actual Blender time **0.08823529879252116 s**, frame **2.117647171020508 / 24**. All **13 source skin joints** are retained in source joint order. Model/animation/VFX/runtime stay unchanged; 0 human/art approvals, G1 open.

The plan was committed before posed measurement at `d5a8477331e71d3bd2f656e50c33e99e67ab7318`, baseline `938ae68`. PHASE1 inspected static hierarchy/edit-rest/importer source only. The package is a finite diagnostic, not an asset candidate or repair.

## What the matrices mean

Native `G_j0` is the actual Three r170 GLTFLoader **default scene** world matrix before any action. Bpy `H_j0=A0·bone.matrix_local` is the saved **edit-rest** world matrix. These are different reference definitions. The fixed homogeneous C maps `(x,y,z)→(x,−z,y)`.

`K_j = inv(C·G_j0)·H_j0` is frozen from those static references. At the single matched time, `Jhat_j = H_j(t)·inv(K_j)` is compared with `C·G_j(t)`. This is **default-reference-normalized AFFINE alignment**, not a proven importer basis correction, pure bone-roll/TRS conversion, original authoring transform or skin/bind identity. K can contain scale, shear and translation. No posed-data fit occurs.

Local native frames are `inv(G_parent(t))·G_j(t)`; aligned Bpy effective local frames are `inv(Jhat_parent(t))·Jhat_j(t)`. For root Pelvis, raw nonjoint parent node15/Unit-K Rig is anchored by `K_p=inv(C·G_p0)·A0`, `Jhat_p=A(t)·inv(K_p)`. Raw hierarchy, Bpy bone parents, static nonjoint/object animation assumptions and all inheritance flags are checked. Every saved bone has inherit_rotation=true, inherit_scale=FULL, local_location=true, relative_parent=false.

Reference reconstruction is near zero **by construction**, not independent parity evidence. `G0·inverseBind−I` is retained separately; default native TRS is not silently equated with exact inverse-bind reference. Native local TRS (XYZW quaternion) and Bpy pose-basis TRS (WXYZ) are retained with separate basis labels, not directly compared. Rotation angles/TRS equality are **NOT_MEASURED**. All input reference/pose/inverse-bind matrices must be finite, affine and invertible; every K retains determinant, singular values and condition number. No polar/shear/quality threshold is chosen.

## Four separate metric rankings

| Metric | Maximum | Witness |
| --- | ---: | --- |
| World 3×3 linear Frobenius difference, dimensionless | 0.09817414556743578 | Forearm.R, joint ordinal4/node2 |
| World normalized-frame origin residual, meters | 0.010934640711117329 | Forearm.R, ordinal4/node2 |
| Local 3×3 linear Frobenius difference, dimensionless | 0.06287283377822016 | Arm.R, ordinal3/node3 |
| Local translation component norm, native parent-coordinate source units | 2.1221686539997858e−7 | Forearm.R, ordinal4/node2 |

Local linear second place is Forearm.R **0.036964437707526505**. The report retains all13 rows and separate full rankings, with exact ties resolved by lowest source joint ordinal. Units/rankings are not mixed. **World translation is a normalized-frame origin residual, not an anatomical joint-head or mesh-vertex distance. Local translation is a component norm in reconstructed native parent coordinates**, numerically source meters before parent transform, not world displacement under affine/nonuniform parent scale. World residual can include ancestor propagation; local residual helps locate effective-frame differences, not isolate authored pose channels or a causal error.

Fresh native vertex3934 and Muzzle origin, and fresh Bpy counterparts, match frozen ST82 Nactual/B values exactly. Only those point controls are retained; there are no full-coordinate arrays. These controls verify the selected backend state/time and are separate from normalized affine matrix rankings.

Shoot source channel inventory contains37STEP and2CUBICSPLINE channels; the latter are Arm.R.rotation and Forearm.R.rotation. The saved eight corresponding scalar quaternion FCurves each have8keys with BEZIER/AUTO handles. Current installed importer source dispatches bone channels, drops CUBICSPLINE tangent tuples via `values[1::3]`, converts bone/edit-relative rotation values, and creates BEZIER/AUTO curves. Source file hashes and statement-derived line locators are retained. Historical ST79 importer source hash was not retained; this is current-source/saved-curve evidence, **not demonstrated quantitative cause of the posed discrepancy**. No curve ablation, repair or export was performed.

## Reproduce

Use installed Node24.22.3/Three0.170.0, Blender4.3.2/importer4.3.47, Python3.12.14 and NumPy2.3.5. No dependency install, network/provider call, source save/reimport/export or event dispatch. From any folder, substitute absolute paths:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /PACKAGE/run.py /REPO /NEW_EXTERNAL_RESULTS /NEW_EXTERNAL_TRANSIENT
```

Both output/transient directories must be new, outside the game repo and package, without symlink ancestors. Blender config/extensions/Mesa/Matplotlib state stays under TRANSIENT, not HOME. Runner uses existing pinned ST81 `reviewer/raw.py` through the repo path; shared decoder reuse is not independent review evidence. New native/Bpy probes read their respective actual APIs. Native owns a fresh rig/mixer/action, weight1/LoopOnce/clamp, updates world/skeleton; Bpy uses direct Shoot influence1/REPLACE, all NLA muted, resets pose/frame and reads depsgraph evaluated matrices. Evaluated mesh is cleared and reference state restored; blend never saved.

Stable same-environment outputs: `report.json`, `native.json`, `bpy.json`, `pins.json`, `preservation.json`. `commands.json` retains actual paths/exits so varies by execution directory. `native.json` and `bpy.json` are compact joint matrices, raw differently based TRS, source inventory and onevertex/Muzzle controls, not full mesh coordinates. Source plan/code/probe/tool inputs are pinned. CLI timing is not performance evidence.

Final two subprocesses exit0, **3458 tracked files including immutable plan** unchanged. Root owns broader integration/docs/canvas/journal/commit checks and separate fresh independent review. `implementation-history.json` records the first optional source-locator ambiguity after successful probes and its disambiguation; later metadata checks enforce all matrix invertibility controls. Sampling, backend probes and metric definitions stayed fixed.

The result does not isolate interpolation/import/skin/FP/backend causes, certify whole curves/C1/contact/aim/PBR/neutral/export-roundtrip/runtime/performance or approve model/art/G1. Next work follows verified finite findings before curve repair or candidate export. Every asset candidate still needs the project asset gate/two-room checks before runtime.
