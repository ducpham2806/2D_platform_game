# ST-22-82 · One-case native clock substitution · DRAFT

**MEASURED_ONE_CASE_CLOCK_SUBSTITUTION_DRAFT.** Fixed witness `Shoot::mid-02`, phase **5/34**, from immutable ST81 at base `ca801ef`. QA82 plan was committed before execution at `2c1e477`. No new time grid or quality threshold. Sources/clip/VFX/runtime unchanged, 0 human/art approvals, G1 OPEN.

Fresh Blender4.3.2 evaluated the saved import at requested **0.08823529762380264 s**, yielding combined frame **2.117647171020508** at24fps = **0.08823529879252116 s**. Clock difference **1.1687185247355458e−9 s**. Native Three r170 used fresh owned rigs/mixer/action at each of those two clocks. All **6832 ordinal world vertices** after fixed C(x,y,z)=(x,−z,y) and Muzzle origin were evaluated; native/Bpy baseline coordinate digests and Muzzle origins match ST81 exactly.

| Comparison | Max vertex distance (mm) | RMS (mm) | Max witness global ordinal |
| --- | ---: | ---: | ---: |
| B(actual) − N(requested), baseline | 40.15767560807953 | 5.198419222669988 | 3934 |
| N(actual) − N(requested), native clock response | 0.000007145318444848351 | 0.0000009254517112835858 | 3934 |
| B(actual) − N(actual), remaining difference | 40.15768275001159 | 5.198420147710051 | 3934 |

Muzzle-origin norms are respectively **38.00882415060692 mm**, **0.000006758693799295357 mm**, **38.00883090601666 mm**. At original vertex3934 and Muzzle, summary retains both native points/Bpy point and baseline = clock response + remaining vector decomposition. Measured maximum component reconstruction residual over all6832 vertices is **0.0 m** in this run; no floor/zeroing applied. Socket reconstruction residual is reported separately. Metrics use ascending ordinal/Kahan sum of squared norms, exact tie chooses lowest ordinal. All raw full coordinate JSON lives only in external TRANSIENT, not this packet.

**Interpretation is strictly one-case:** substituting this actual Blender clock into the native evaluation did not remove the discrepancy at this witness; the remaining maximum is slightly larger. This is neither a general clock error bound nor a diagnosis of interpolation, importer/skin/FP/backend cause or source defect. It does not prove full curve/C1/contact/aim/art/neutral/PBR/roundtrip/runtime quality or grant human/G1 approval. Muzzle is origin only, not axis/aim/range/hit. No tolerance or repair is selected.

## Reproduce

Dependencies already installed: Node24.22.3/Three0.170.0, Blender4.3.2/bundled importer4.3.47 and Python3 standard library. No install/network/provider job. Run from any folder using absolute paths:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /PACKAGE/run.py /REPO /NEW_EXTERNAL_RESULTS /NEW_EXTERNAL_TRANSIENT
```

Both output directories must be fresh, outside the game repo and not through symlinks. Runner resolves the **existing pinned** ST81 `reviewer/selected-native.mjs`, `selected-bpy.py`, `raw.py` through repo paths; it does not copy source assets or probes. Probe code reuse is shared code, **not new independent corroboration**. Source/probe/plan/metric hashes are pinned. The Bpy probe verifies full source weights/material triangle multisets, action/frame/target inventories and source provenance before fresh evaluated points; direct primitive-offset+local mapping is inherited asset-specific ST81 evidence, no nearest-neighbor or best fit.

Blender `--disable-autoexec --python-exit-code1`, config/extensions/Mesa/Matplotlib state under TRANSIENT. No `.blend` save/reimport/export or source event dispatch. Native uses SkeletonUtils.clone, one owned action/mixer, weight1/LoopOnce/clamp, world/skeleton updates and `getVertexPosition`; clocks/action states are retained. Bpy direct action influence1/REPLACE, NLA muted, reset pose/frame; `to_mesh_clear()` in finally and restore reference state.

Outputs: **summary.json** is the single stable measurement report; `pins.json` captures shared-code/source/method facts; `preservation.json` captures fixed-base tracked-path guards; `commands.json` records actual absolute commands/exits and external logs, so it naturally differs on rerun. Stable summary/pins/preservation are suitable for byte comparison in the same environment. CLI elapsed time is not performance evidence. Source paths/arrays/logs remain in external scratch; later readers must rerun if that scratch is unavailable.

`implementation-history.json` records the first harness field-name assertion failure after fresh probes and the corrected final run2; sampling/data/reducer unchanged. Final two subprocesses exit0. Worker guards **3411 tracked base paths plus the immutable QA82 plan =3412 files**, with explicit root docs/canvas exceptions, before/after hashes identical. Root owns wider repo/docs/canvas/journal checks and separate independent review. No new plot, model or asset was generated.

Manifest/SHA close this package. No large full-coordinate arrays, source GLB/blend/probe copies, caches or `.pyc`. Fresh independent reviewer results belong to root QA82, not this frozen Worker snapshot.
