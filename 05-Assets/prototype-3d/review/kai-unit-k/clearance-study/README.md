# Unit-K local clearance study — draft

Review-only derivative of the recovered motion library. **No runtime integration or art acceptance.** The two requested foot/clip pairs pass a finite dense asset-space clearance check; **the whole library does not pass** because several preserved source clips penetrate between source frames.

## Reproduce

```sh
node clearance-study.mjs /path/to/2D_platform_game /path/to/output-directory
```

The repository needs its existing Three r170 dependency installed under `game/node_modules`. Node 24 was used. Output must be outside the repository. Source SHA256 is pinned and checked again after the run; the script does not modify it. No Blender, provider, network, texture download, browser, root motion, physics or paid generation is involved.

- Source: `05-Assets/prototype-3d/review/kai-unit-k/motion-library-draft/Unit-K-Motion-Library-draft.glb`
- Source SHA256: `249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8`
- Derivative: `Unit-K-Motion-Clearance-draft.glb`
- Derivative SHA256: `2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f`

## Authored change

Only six rotation samplers are replaced: `Thigh.L`, `Shin.L`, `Foot.L` in `Pose_Check`; `Thigh.R`, `Shin.R`, `Foot.R` in `Jump`. Analytic two-bone IK raises the ankle target along world Y, retains the source knee bend plane, then restores the source world foot orientation. No bone translations/scales or root/pelvis motions change. The source endpoint quaternions are copied; all 16 clip endpoint meshes match exactly.

The base bake is 120 Hz plus every original sampler key. The first 120 Hz Jump trial showed an interior interpolation dip, so Jump adds 11 corrective keys from a 480 Hz grid **only at times where the source right foot penetrates** (40 keys total; Pose_Check has 181). All quaternions follow a continuous hemisphere and are normalized except untouched source endpoint values, whose float noise is retained. The 0.2 mm safety margin ramps toward zero with penetration and is applied only to active IK targets; there is no foot translation gap or whole-root lift.

The original binary payload is an identical prefix of the derivative. Existing accessors, bufferViews, skin bind matrices, 13-joint hierarchy, 3,626 triangles, six primitives, material data, all local translation/scale tracks and 306 other samplers are exact. The eight clip names and durations remain unchanged. Six other animation JSON blocks remain exact.

## Measured results

All **300 positive foot-weight vertices per side** are checked, not only the 30 lowest sole markers. They happen to be rigidly weighted 1.0 to their respective Foot bone. A finite grid of **1,920 Hz plus source keys** is checked for the two edited clips; all other clips use 480 Hz plus keys. There are 4,672 total sampled poses. Plane Y=0, source root at origin.

| Pair            | Source minimum (mm) |                 Derivative minimum (mm) |
| --------------- | ------------------: | --------------------------------------: |
| Pose_Check left |          -13.975383 | -0.000173 (unchanged endpoint roundoff) |
| Jump right      |           -5.805766 |                               -0.061994 |

Both edited pairs meet the requested minimum ≥ −0.1 mm on the measured grid. This is a finite sample result, not an analytic extrema proof.

- Maximum baked ankle target error: `1.528e-7 m`.
- Maximum dense segment-length difference: `1.168e-7 m` (unchanged exporter scale roundoff).
- Maximum dense world foot orientation difference: `3.409e-5 rad` (~0.00195°); baked targets restore source orientation, with small between-key interpolation error.
- Minimum IK reach slack: `0.000789 m`; no unreachable target.
- Minimum adjacent active knee-pole dot: `0.998767`; no pole branch flip.
- Endpoint skinned vertex difference: exactly `0 m`.
- Adjacent joint angle maxima are recorded per clip; Jump has a faster local correction at takeoff. **Visual review is required** before approving that motion quality.

## Preserved source findings / blockers

Dense sampling newly exposes dips missed by 60 Hz frame-only checks. These clips remain byte-exact and are outside this two-pair edit:

| Clip       | Left minimum (mm) | Right minimum (mm) |
| ---------- | ----------------: | -----------------: |
| Run        |         -4.536365 |          -4.536300 |
| Dash       |         -0.314881 |          -6.096557 |
| DashToIdle |         -0.261389 |          -2.123309 |
| AirLand    |         -0.208443 |          -1.145581 |

These findings prevent a whole-library floor-clearance claim. Jump's unchanged left foot reaches -0.050593 mm at 1,920 Hz, within the requested -0.1 mm tolerance. Idle/DashToFall remain source-exact. No new Fall/Land/Shoot runtime coverage is supplied.

`clearance-audit.json` records structural assertions, sample counts, minima, endpoints, and metrics. `solve-samples.json` records every bake target/lift/residual/pole measurement. `dense-clearance.csv` records source and derivative foot minima for every sampled pose. Independent audit and WebGL review are separate evidence; their results should accompany this study before any acceptance decision.

## Archived independent review

[ST-22-47 QA](../../../../../04-Dev-Plan/qa/ST-22-47/README.md) contains the independent 101-check audit and six-frame WebGL still review. Both support review-only archival of this limited study. Numeric audits retain their original phase status; the separate visual note records the subsequent inspection. Continuous playback, timing, other clip contacts, gameplay and G1 remain unapproved. A fresh build reproduces the same GLB SHA; output equal to or inside the repo is rejected before writing.
