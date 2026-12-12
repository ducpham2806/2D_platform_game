# ST-22-84 · Source-zero-tangent handle counterfactual · DRAFT

**MEASURED_ONE_CASE_SOURCE_ZERO_TANGENT_HANDLE_COUNTERFACTUAL_DRAFT.** At the single predeclared Shoot5/34 matched clock, a memory-only copied action with source-derived zero-tangent handles changed the 6832-vertex residual maximum from **40.15768275001159 mm** to **0.2799628085685146 µm**; RMS changed from5.198420147710051mm to0.10779564288192081µm. This is a controlled combined handle-policy counterfactual at one sample, not a persisted repair, whole-curve validation or art acceptance. Original model/animation/VFX/runtime files unchanged,0 human approvals,G1 open.

Plan `04-Dev-Plan/qa/ST-22-84/plan.md` commit **9db491f4c78fcc3b88db34316be3ffac9355b7ff**, base `3a2818527f14241f6f43ef73bf28d32927e43a24`, preceded posed measurement. Method-only receipt and immutable PHASE1 preflight remain separate dependencies in QA84; they do not review measured outcomes. Worker writes scratch only; root owns integration/checks and fresh independent runtime reviewer after this freeze.

## Fixed policy and controls

One sample: **0.08823529879252116s**, actual Blender frame **2.117647171020508** at24fps/base1. Actual GLTFLoader/Three r170 one owned rig/mixer/action weight1/LoopOnce/clamp supplies N. Bpy direct original Shoot=B0, one owned `action.copy()`=B1, original Shoot=B2; NLA muted, basis/frame reset and depsgraph updated each time. Full6832 ordinal vertices and Muzzle origin are read through actual APIs. All full point arrays remain in the external transient directory, never in this packet.

Before the first posed measurement, the exact vendored PHASE1 script reruns in the Blender process: data-only `glTFImporter.read/checks → set_convert/pre_compute → compute_vnodes`; no import operator, imported Bpy object creation or new action. All8target curves have8keys; all64key values+64frames match packedFloat32 bytes including signed zero. Both sign arrays all+1; original key frames exactlyFloat32(sourceSeconds*24). Bpy IDs and clock unchanged during data-only preparation. All32source 4D tangent tuples are exactly zero; nonzero tangents or changed preconditions fail NEEDS_WORK before action copying.

The source XYZW→pose WXYZ conversion is `Q(v)=(w,x,−z,y)` then `T(v)=conjugate(editbone_rot) @ ((rotation_after @ Q(v)) @ rotation_before)`. Fixed Hamilton products are real4D linear, with Float32 arithmetic rounding. No tangent normalization/fitting. The current source case only exercises **zero derivatives**; nonzero behavior remains untested. Current installed source identity is pinned separately from historicalST79 importer identity, whose source hash was not retained.

Exactly eight scalar quaternion FCurves for Arm.R and Forearm.R,64keys, get FREE handles on the copy. BEZIER and every key co bit remain unchanged. Interior handle X coordinates use saved-frame thirds; each Y is directly its own saved keyY because all mapped source tangents are zero (preserving stored sign). First unused left and last unused right handles equal own co. All122other copied FCurves fingerprint exactly; every original action's writable authoring RNA/custom/group/curve/key/sample/modifier serialization hashes exactly before B0, after B2 and after cleanup. Computed/read-only RNA evaluation state is excluded. Target before/after snapshots and all64requested/actual storedFloat32 handle pairs/rounding are retained in `bpy.json`;122other per-curve fingerprints and11original action fingerprints are compact evidence.

This is a normalized-segment policy: source Δseconds for derivative ordinates and saved Δframes for X, subject to handle Float32 rounding. Source bracket[0,0.12999999523162842]s, saved bracket[0,3.119999885559082]frames; `u_source=0.6787330925305597`, `u_Bpy=0.6787330925305596` for both channels. These differ; no exact common-source-time or full-curve parity claim.

## Separate metrics

| Effect | Vertex max, m | Vertex RMS, m | Max witness |
| --- | ---: | ---: | ---: |
| B0−N baseline |0.04015768275001159|0.005198420147710051|3934|
| B1−N intervention residual |2.799628085685146e−7|1.0779564288192081e−7|3879|
| B1−B0 response |0.04015765131062678|0.005198414813074639|3934|
| B2−B0 rollback |0|0|0 (all6832 tied)|

All metrics use6832finite corresponding vertices, Kahan squared-distance sums, max absolute component, lowest-global-ordinal exact-tie witness and all exact ties, primitive/local ordinals. Baseline N/B0 coordinate digests, vertex3934 and Muzzle exactly matchST82 Nactual/B. B2 full-coordinate digest and Muzzle exactly matchB0. Fresh N/B0 are not substituted historical arrays. Report retains fixed3934 and current max witnesses separately. All-vertex displacement identity `B1−N=(B0−N)+(B1−B0)` has observed max component reconstruction residual0; Muzzle identity residual0. These are arithmetic checks, not an art tolerance.

Muzzle-origin residual norm changes from **0.03800883090601666m** to **2.1488285503878597e−7m**; response0.03800863406104249m; rollback0. Origin only, not aim/axis/hit/range. No quality threshold or promised improvement was set; max/RMS change is descriptive. One combined two-channel intervention does not separate the contribution of either channel or prove all residual causes/historical importer behavior.

## Reproduce and preservation

Installed Node24.22.3, Three0.170.0, Blender4.3.2/importer4.3.47, Python3.12.14. No installation/network/provider/save/reimport/export/bake. From any folder:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /PACKAGE/run.py /REPO /NEW_EXTERNAL_RESULTS /NEW_EXTERNAL_TRANSIENT
```

Results and transient directories must be new, distinct, outside repo and package, with no symlink ancestors. Blender/Mesa/Matplotlib state stays under transient. Dependencies are pinned immutable QA84 static-preflight/method receipt, QA81 bounded raw decoder, ST82 clock baseline and retained static provenance. Shared decoder/preflight reuse is not independent review. `commands.json` has actual paths and changes by execution directory; stable same-environment outputs are **report.json/native.json/bpy.json/pins.json/preservation.json**. Runtime source hashes are pinned in `pins.json`; no GLB/blend/importer copies or full coordinate arrays are retained.

Two final subprocesses exit0. **3515 protected tracked files**, including immutable plan84 and canvas/assets.json, unchanged. Finally blocks detach/remove the owned copy, clear each evaluated mesh and restore exact opening action/influence/blend/NLA/frame/subframe/basis state; all original actions and Bpy datablock identity inventory unchanged. No persisted candidate exists. Root reproduction and fresh independent review remain separate tasks.

`implementation-history.json` records only initial/final harness audit tightening; declared time/policy/source/metric definitions and numeric backend outputs were unchanged. No broader grid, per-channel experiment or tuning was run. Whole curve/C1/contact/aim/PBR/neutral/export-roundtrip/runtime/performance/human/art/G1 remain unapproved; a future candidate still needs project asset gate/two-room review before runtime.
