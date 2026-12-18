# ST85 · Fixed finite Shoot handle-policy sweep · DRAFT

The unchanged ST84 source-zero-tangent memory-copy policy was measured at all **45 logical requested rows / 44 actual clocks**, with **135 Bpy states + 45 fresh native states**. No source asset, original action or runtime file changed; no candidate was saved/exported. Both backend subprocesses exited0; all45rollback coordinate digests/Muzzle points are exact. The fresh explicit ST84-control row reproduces all four frozen metric records, digests, fixed3934, Muzzle and displacement algebra exactly. This is a finite counterfactual diagnostic, without an asset quality threshold or acceptance claim.

| Effect | Overall max vertex distance (m) | Maximum per-row vertex RMS (m) | Pooled vertex RMS (m) |
| --- | ---: | ---: | ---: |
| B0−N baseline | 0.04015768275001159 | 0.005198420147710051 | 0.0018192833772657756 |
| B1−N residual | 3.552983083288564e−7 | 1.1489774651977021e−7 | 1.082996648087629e−7 |
| B1−B0 response | 0.04015765131062678 | 0.005198414813074639 | 0.00181928209890976 |
| B2−B0 rollback | 0 | 0 | 0 |

Baseline max40.157683mm occurs on logical rows04/05 (one actual clock), global3934/primitive1/local1776. Residual max0.355298µm occurs on row02, global6358/primitive3/local642; its maximum per-row RMS occurs separately on row25. Pooled RMS is `sqrt(Kahan(sum row squared Euclidean distances)/(45*6832))`, **307440vertex pairs/effect**. Every logical requested row has equal weight, including the two requested rows that realize one clock. Spacing is nonuniform; this is a sample statistic, not time integration or an independent-clock estimate. Muzzle max baseline38.008831mm, residual0.214883µm. Vertex/Muzzle displacement reconstruction residuals are exactly0 in these data.

## Grid, clocks and controls

Immutable root plan and grid were committed at `ba52b37f1026f1a344ed8f7ba169d5419fe148d5` before poses; base `6db35ef7713db3642512977b701c4a6a803e4ba1`. Requested grid SHA256 `293aaf8ab77aa1925b7e29da990872f076643c4aeca75c76d4805470302f47b4`:19old phases,8CUBIC keys,7segment midpoints,12internal-key offsets and1explicit ST84 clock control =47aliases,45requested Float64 times after exact requested-time dedup. Every alias remains. Source37STEP channels have packed-Float32 exact constant adjacent outputs; only Arm.R/Forearm.R are CUBIC with shared8keys and32zero4D source tangents. These facts do not prove a general STEP/CUBIC rule.

Actual Bpy frame/subframe/fps/base/seconds are freshly read for each B0/B1/B2 state, three clocks equal per row. Native uses that measured seconds value. Requested phase5/34 (`Shoot85::04`) and explicit84control (`Shoot85::05`) both realize **0.08823529879252116s**, retaining both rows and one collision group. All12near-key rows remain on the intended source-seconds and saved-frame sides. Source and saved brackets/u and exact-key-hit flags are retained per row. The final row is native-clamped at0.6000000238418579s: paused=true, enabled=true, cached effectiveTimeScale1, reflecting pinned r170's one-update order. Fresh rig/mixer/action per row prevents endpoint pause/cache carry. No forced action time, second zero update, key normalization or endpoint exclusion.

One original Shoot copy was patched once before the sweep, then reused unchanged. Only8scalar quaternion curves/64keys changed handle coordinates/types: FREE, saved-frame thirds in X, own stored keyY in Y, unused endpoint handles ownco. Key co bits/BEZIER,122other curves and all11original actions remain exact. Per-row Shoot fingerprints, whole-sweep original-action fingerprints, unchanged-copy fingerprints, actual handles/rounding, opening/closing state and complete ID cleanup are retained. Current source/tool/weights/material triangles/ordinal correspondence match pins. **3577protected files**, including plan+grid and canvas/assets.json, are unchanged. Eight root doc/canvas paths are excluded from this guard; Worker did not edit them.

## Reproduction and packet layout

`PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_EXTERNAL_RESULTS NEW_EXTERNAL_TRANSIENT`

Both new output paths must be absent, disjoint, nonsymlink and outside repo/package. Requires existing Node24.22.3/Three0.170.0/Blender4.3.2/importer4.3.47/Python3.12.14; does not install or use network/providers. One Blender and one Node subprocess run sequentially,180s each,420s overall bound. Config/cache directories are owned transient children, never HOME. Failures produce NEEDS_WORK/null-summary rather than sample omission/zero-fill/quality results.

- `results/report.json`:45logical rows, all four effects, coverage/collision/clamp groups, pooled RMS and separate max-per-row RMS, max-distance/component/Muzzle witnesses and exact ties.
- `results/bpy.json`:readback clocks/compact state digests, original/copy/RNA/curve controls, target snapshots and actual handles, source/correspondence/importer/cleanup controls.
- `results/native.json`:all45native clocks/digests/3934/Muzzle/cleanup and shared geometry attributes/primitive correspondence.
- `results/pins.json`, `results/preservation.json`, `results/commands.json`:source/code/static/tool pins,3577-file guard, actual backend invocations. commands contains actual paths and is intentionally path-dependent; the five other core JSON outputs are intended stable under the pinned environment.
- `static-preflight/`:unchanged phase1 source/grid/Bpy checks/proposal and their hash inventory. The posed process repeats the data-only Bpy checks before copy/assignment. Method receipt remains pinned at root QA85/method-review.
- `component_witnesses.py`:pure reduction of captured streams for summary maximum-component vertex/axis witnesses and ties. `implementation-history.json` records pre-freeze completeness reduction:0additional backend evaluations, every existing numerical metric/digest/clock unchanged.
- `manifest.json`, `SHA256SUMS`:packet inventory. No GLB/blend/importer copy, full point array, matrix dump, media or plot is included.

Raw streams live **only externally** as `NEW_TRANSIENT/Shoot85::NN-{N,B0,B1,B2}-points.json`, each6832×3 points. Original capture is `/workspace/work/unit-k-shoot85-worker/run1-transient/`. Metadata is keyed by the same ascending row IDs. A fresh reviewer can independently reduce every stream and perform its own bounded selected backend probes; running this shared Worker CLI is reproduction, not independent implementation. `bpy_probe.py`/`native.mjs` adapt pinned ST84 correspondence/RNA/reset/handle/loader code; the pinned ST81 decoder and pinned ST84 static preflight are disclosed shared code. Old files remain immutable.

Exact Euclidean witness ties use sorted disjoint inclusive ordinal ranges, explicit count and lowest ordinal. Every rollback metric's6832tied vertices encode `[0,6831]`. Summary component ties are lossless **per row and world axis**: each x/y/z range contains inclusive global vertex ordinals; summed lengths equal tiedComponentCount. The deterministic component witness chooses earliest ascending logical row, then lowest vertex, then x/y/z axis index. The45rollback rows each have20496component ties, represented as three `[0,6831]` ranges. Cross-row metric ties are explicit row IDs; no tolerance ties.

Finite combined two-channel Shoot samples only. Nonzero source tangents, isolated channel contribution, historical ST79 importer identity, full curve/C1/contact/aim/PBR/neutral/roundtrip/runtime/performance/general causality/human/art/G1 acceptance remain unverified. Muzzle origin only. Diagnostic/model/art DRAFT;0human/art approvals;G1 open. Future candidate creation needs a separate decision and project asset/two-room gates.
