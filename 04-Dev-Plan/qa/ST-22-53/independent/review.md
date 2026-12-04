# Unit-K Land Plant — independent core review

**PASS 1,047/1,047 technical checks; DRAFT / REVIEW ONLY.** Candidate SHA `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` is a copy of source Land SHA `c2906fdf62c0cb1959ba88edaaba4c10dc10f5aeb542803ee093ef87208a4874`. It replaces **only Land**; the other ten raw animation JSON objects/data and all original static mesh/material/skin/bind/hierarchy, 536 accessor payloads/definitions and full 569,596-byte source BIN prefix remain exact. Source files stay unchanged. There are still eleven clip names, thirteen joints and 3,626 triangles.

## New event and interpolation

New Land lasts nominal 0.6 s, packed `0.6000000238418579`; declared plant is `0.30000001192092896` s, an exact packed knot on all 39 TRS channels. All channels have 129 CUBICSPLINE knots. Incoming/outgoing derivatives match, outer derivatives are zero, and independently constructed cubic Bezier controls have positive quaternion projection, with minimum conservative raw-norm bound **0.999863625234**. Thus ideal normalized **local** rotations are defined and C1. This does not prove exact world-foot stationarity throughout continuous time, contact dynamics or arbitrary state transition quality.

First raw keys match Fall0; final T/S match Idle0, with only Arm.L quaternion sign flipped to an equivalent orientation. Actual rendered skin gaps are **0.031248 µm from source Fall0 / 0 from Idle0**. Scene/object root matrix drift is 0. Deliberate local pelvis cushion reaches approximately 25 mm; other local translation/scale changes remain source endpoint float roundoff.

## Finite post-plant hold and honest baseline

Independent actual Three r170 playback samples 120/480/1,920 Hz plus packed keys/midpoints and plant neighborhoods. The densest union has **1,390 poses**. Post-plant analysis separately samples **641 poses from declared plant through end**, measuring all 600 rigid-foot vertices with actual weighted skinning against the candidate's own plant pose:

| Metric after declared plant | Left | Right |
| --- | ---: | ---: |
| Max ankle XYZ drift | 0.597754 µm | 0.707726 µm |
| Max rigid-foot vertex XYZ drift | 1.218842 µm | 1.370681 µm |
| Max ankle XZ drift | 0.551862 µm | 0.661209 µm |
| Max world foot orientation gap | 0.000131905° | 0.000137525° |

These meet explicit finite technical bounds of 0.1 mm position / 0.1° orientation. No artist/contact threshold is inferred. The old Land has **no declared plant event**; its descriptive comparison uses its own normalized late-half `[0.5,1]`, times 0.224999994→0.449999988s, measured against its own window-start pose. Over 496 samples, rigid-foot vertex motion is **81.856894 / 138.747682 mm**, ankle XZ motion 47.335292 / 106.440084 mm. These are different-duration windows, not two equivalent physical impact events.

**Whole-clip ankle XZ endpoint displacement remains exactly the same: 94.670931 / 212.880830 mm.** The new curve moves that recentering before the declared plant instead of pretending the endpoint stance change disappeared. It adds an airborne clearance/recenter phase and a finite stable recovery phase; neither physical support nor floor collision is implemented.

Foot-floor sampling plus **1,396 targeted refinement evaluations** finds minima L**−0.218145 µm**, R**−0.218461 µm**. Maximum segment-length delta is **0.323032 µm**. Both stay within the explicit −0.1 mm floor / 1 µm source-float segment bounds. Finite minima are not continuous-extrema or collision proofs. Source feet start asymmetric and airborne; late stable foot pose does not establish a world landing.

Plant probes at±1µs,±10µs and±1/1,920s are in `plantSeam`; at the widest probes max rigid-foot before→plant gap is18.599nm and plant→after1.611nm. This is finite seam observation, not analytic world/contact velocity proof. Uniform normalized atan2 measurements report peak local speed Shin.L approximately 403.906°/s, versus approximately 329.696°/s in the previous independent old-Land review (same pinned source). Air recentering is faster; there is **no global speed-improvement claim**. The measured improvement applies to the declared post-plant hold window, with whole-clip endpoint displacement unchanged. No artistic speed limit is invented.

## Independent math and mixer

The raw GLB sampler/FK/inverse-bind rigid-foot skin implementation imports no worker builder, solver, controls or audit. It was calibrated against actual Three on **55 poses across all eleven source clips** (matrix max 1.222e−15, foot Y 8.605e−16m). A further **269 source/candidate poses** agree with actual Three within 1.777e−15 matrix and 1.180e−15m footY.

Actual incremental LoopOnce/clamp has **386 samples /one finished event**, with direct phase and final Idle0 mesh gaps 0. Five actual diagnostics use paused Fall phases 0 / .2 / .4 / .6 into running Land0 and paused clamped Land END into running Idle0, fade 0.12 s / 480 Hz / warp=false. All setup skin gaps 0, root drifts0 and post-fade target mesh gaps 0. Maximum unblended initial phase mismatch remains 31.488219 mm; a paused-source finite diagnostic is not a moving-source velocity or universal blend policy test.

`review-report.json` contains checks/metrics, `review-report.csv` dense data, `review-report-plant.csv` candidate/old-window foot data, and `review-report-fades.csv` mixer rows. Source bytes are rehashed after the audit. Media review is a separate task and is not claimed by this core verdict.

## Reproduce

Use Node 24 and installed Three r170; no installation/provider/network is needed. Keep scripts and `gltf-audit-lib.mjs` together. Outputs must be outside the repository; output-file symlinks are rejected.

```sh
node source-baseline.mjs /path/to/repo /path/to/scratch/source-baseline.json
node calibrate-fk.mjs /path/to/repo /path/to/scratch/fk-calibration.json
node review-plant.mjs /path/to/repo /path/to/Unit-K-Land-Plant-draft.glb /path/to/scratch/review-report.json
```

DRAFT remains pending art, contact/support/slide policy, continuous self-intersection/collision, moving-source blend, runtime integration, performance and G1. No concept-correct new mesh, source edit, paid generation or gameplay/physics change is implied.
