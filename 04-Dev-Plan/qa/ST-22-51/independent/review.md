# Unit-K Fall — independent review (DRAFT)

Pinned candidate `55e8b3bf6798a00dfc840d069c49125647824fd832dd5cb6ff9e932074ddceb9` passes **940 independent technical checks** under Node 24.22.3 / Three.js r170. This is an asset-space draft review. All 728 frame mappings and ten exact-time still records match independent math; encoded metadata/decode checks pass, and sampled images were separately inspected. No art, runtime, gameplay or G1 acceptance is implied.

## Preservation and exact coverage

The source Shoot GLB SHA is `ae8a355fd9495bb5b42390d626c393159f35e2d49d04d4f27d9ad993dff2933a`. All 460,548 declared source BIN bytes remain an exact prefix; all 455 original accessor payloads/objects and bufferView objects, static nodes/hierarchy/mesh/index/weights/materials/skin/binds, and all **nine original raw animation JSON substrings** are exact. The original clip names/order stay intact, including `DashToFall` and `AirLand`. Only a tenth exact `Fall` is appended; exact `Land` remains missing.

Fall duration is 0.800000011921 s (nominal 0.8 s). Its 39 unique TRS channels cover only all 13 source joints; triangle count remains 3,626. All local translations/scales and Pelvis/Spine/Helmet/Forearm.L/Forearm.R rotations are fixed at actual source Jump END. Eight local rotations move: six leg joints and Arm.L/R. Forearm local rotations are static, while their world transforms naturally follow the moving upper arms. No root motion, gravity or descent path is baked.

## Source reference and body/feet offsets

The actual source Jump ends at 0.233333334327 s. Pelvis local/world position is `[0, 0.850000023842, 0]` m, with **zero translation offset from Idle0**. Its rotation differs from Idle0. Relative to Idle0, Spine world position changes by `[−2.776712, −0.106639, +4.703699]` mm and Helmet by `[−1.933431, −5.394207, +69.406261]` mm. The complete bone offsets are recorded in compact JSON. The GLB object root stays identity. This is an in-place airborne pose, not a claim of grounded feet.

At source Jump END, rigid-foot minimum asset Y is **112.635404607 mm left / 4.042964400 mm right**; relative to Idle0 those are +112.635577119 / +4.043136911 mm. In new Fall, dense sampling and 2,380 targeted numerical refinement evaluations find minima **112.635296203 / 4.042938639 mm**, maxima 134.573850675 / 22.304256921 mm. Both minima meet the newly specified −0.1 mm technical asset bound. These are asset-space Y observations, not collision, planted-foot, landing or controller acceptance. No source floor dip is repaired or reclassified.

## Quaternion curves and measured motion

The eight moving samplers use FLOAT VEC4 CUBICSPLINE outputs with correct `3 × keyCount` value/tangent triplets. Only center quaternion VALUES are checked as unit length; derivative tangents are finite vectors, not unit quaternions. Adjacent quaternion signs align. Raw first/last values exactly equal the corresponding source Jump END components on every channel. Static channels are STEP.

Each Hermite span is independently converted to Bezier controls. Every control has positive projection on its normalized starting quaternion; the smallest conservative whole-span raw-norm lower bound is **0.999910764032**. Every knot has exactly shared incoming/outgoing tangents, with matching end-to-start derivatives. Thus the ideal normalized **periodic local Fall rotation curves** remain defined and C1, including the loop seam. This proof does not cover Jump→Fall source velocity, game transitions, whole-skeleton world motion or artistic quality. Three's exact LoopOnce final-key copy retains tiny exporter quaternion norm noise; measured endpoint rendering residuals are reported rather than called mathematically exact normalized mesh poses.

Actual Three playback samples 120/480/1,920 Hz, every packed key and every span midpoint; the highest union contains **1,564 poses**. Maximum local angle changes are right thigh/shin/foot **4/8/4°**, left **3/6/3°**, and each upper arm **2°**. Peak sampled local speeds are approximately 15.708/31.416/15.708°/s right, 11.781/23.562/11.781°/s left, and 7.854°/s arms. This is genuine periodic flex/brace, with no invented artistic speed threshold.

All sampled local T/S, protected Pelvis/Spine/Helmet world matrices, GLB root matrix and protected-body skin displacement are exactly unchanged. Maximum sampled parent-child segment-length variation is **0.0560795 µm**, within the 1 µm roundoff allowance. Fall start/end maximum skinned-vertex gaps from actual source Jump END are **0.113425 / 0 µm**; the start/end skin loop gap is **0.113425 µm**.

## Actual mixer and independent math

All 39 actual Three property bindings resolve. An incremental LoopRepeat action runs **2.25 cycles / 866 samples at 480 Hz**, crossing two real loop events. Its mesh matches a separate directly sampled phase model with maximum gap **0**; protected body/root stay fixed. Exact seams at cycles 1/2 and ±1 µs, ±10 µs and ±1/1,920 s neighborhoods match expected phases within 1 µm. Exact seam skin matches source Jump END within the same allowance.

A separate actual mixer diagnostic clamps the unchanged source Jump at END, pauses it, and crossfades to Fall phase0 with **0.12 s duration, warp=false, 480 Hz**, then observes 0.3 s. Fade setup introduces **zero skin displacement**. Maximum protected skin displacement is **0.002925 µm**; maximum protected bone world-position drift is 0.002069 µm, matrix-component drift 4.051e−9, and root drift 0. Maximum local T/S arithmetic residue is below 9.8e−15, explicitly checked at 1e−12 precision. Segment-length variation stays below 0.057 µm. Moving skin naturally leaves the reference as Fall flexes. This checks an explicit asset-space handoff, not runtime transition policy, moving Jump velocity or gameplay integration.

An independent raw GLB sampler/FK/skinning implementation is calibrated on **45 source poses across all nine original clips**: maximum world-matrix error 1.23e−15 and rigid-foot minimum-Y error 7.30e−16 m against actual Three. Another 36 source/candidate poses agree within 1.34e−15. Tiny-angle, quaternion-sign and non-unit-input normalized atan2 metrics are calibrated separately. The audit imports no worker builder or audit implementation.

## Encoded media and sampled views

The final compact archived render-report SHA is `570e57cd726802c983b7ef31e0be425d9e999fe344fbf0322035215bc1d516a0`; all 728 frame records and ten still records were independently rechecked against that exact file after archival compaction.

The movie SHA is `5c8e260568104a03c884e7b49d26adb57b1a9debc457dd679cbebc8d823d32c6`: H.264, 960×540, 60 fps, **728 decoded frames / 12.133333 s**. All four segments (three-quarter/side × 1×/0.5×), every sequence/clip timestamp, completed-loop count, and 15-frame end hold are independently verified. Each segment shows source Jump followed by two Fall loops. Exact source Jump END and Fall START, quarter/peak/release poses, loop±1/1,920 s, exact first seam and two-loop end have separate stills. Encoded frames quantize exact boundaries; for example the nearest half-speed movie sample before the first wrap is still just short of the packed duration, while the exact-time seam still samples phase0.

For **all 728 movie frame records and ten stills**, a separate raw GLB sampler/FK/inverse-bind skin calculation reproduces pelvis, Muzzle, both ankles, both foot minima, root identity and display mapping. Maximum bone-position error is **1.055e−15 m** and maximum asset/world foot-Y error **1.333e−15 m**; clip-phase error is **0**. Jump uses the pinned original source directly; Fall uses the candidate. Constant displayGroup offset `[0, 0.35, 0]` is retained through the entire sequence. Thus new Fall rendered world foot minima are approximately **462.635296 / 354.042939 mm**, while its asset minima remain **112.635296 / 4.042939 mm**. The display offset does not author a jump arc or world falling.

Decoded side peak frames **402 / 567** (1× / 0.5×) map to Fall 0.399999999007 s. Their scene-luma SSIM against the separate exact-time side peak still is **0.994348 / 0.995679**; quarter-cycle decoded frames score **0.978247 / 0.978630** against that peak reference. These are lossy image comparisons, not pixel-exact claims. Reviewer opened all ten Three stills, both decoded peaks and a separately decoded **16-frame half-speed three-quarter sequence** spanning source Jump and both Fall loops. The flex/brace is subtle but readable, the source-end handoff and wraps are visually coherent in these samples, and no obvious collapsed joint or cannon-through-torso appears. This is sampled inspection, not continuous human-video or art approval.

Reviewer also opened all four Worker Blender4.3.2 peak stills (front/right/rear/three-quarter). The render script and log select `Fall_Unit-K Rig`, mute NLA and set frame24 at60fps, mapping to0.4s. They show asymmetric airborne legs and a connected upper-body/cannon silhouette; no obvious collapsed joint or cannon-through-torso appears in these finite views. These geometry-only images have no floor and do not establish ground contact, complete self-intersection or motion quality. Image hashes/observations are in `geometry-visual-review.json`.

## Evidence and limits

`review-fall.mjs` + `gltf-audit-lib.mjs` reproduce the audit. `review-report.json` contains compact checks/summaries, `review-report.csv` the dense motion series, and `review-report-loop.csv` / `review-report-fade.csv` the actual mixer samples. `source-baseline.json` and `fk-calibration.json` preserve the independent source/reference receipts. No large per-pose JSON is emitted by this reviewer. `verify-render-math.mjs` and its compact JSON/CSV independently verify every parent frame record. `verify-media.py`, compact `media/media-verification.json`, `media/media-timeline.csv`, decoded stills/sheet and `media/media-visual-review.json` preserve the encoded/sample review.

Portable reproduction (output directories must be outside REPO; keep the scripts with `gltf-audit-lib.mjs`):

```sh
node review-fall.mjs REPO CANDIDATE_GLB OUT_JSON
node source-baseline.mjs REPO OUT_JSON
node calibrate-fk.mjs REPO OUT_JSON
node verify-render-math.mjs REPO CANDIDATE_GLB SETTINGS_JSON RENDER_REPORT_JSON OUT_JSON
python3 verify-media.py MEDIA_DIRECTORY OUT_DIRECTORY REPO
```

Finite sampling/refinement is not a continuous-extrema, full self-intersection or containment proof. Technical checks do not grant artistic approval, ground contact, controller/blend approval, G1 acceptance or permission to replace runtime Kai. This reviewer wrote only within its assigned scratch directory, with no repository/canvas/Git/provider writes, paid calls or new installations.
