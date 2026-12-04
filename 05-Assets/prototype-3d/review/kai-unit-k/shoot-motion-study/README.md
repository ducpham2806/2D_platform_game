# Unit-K Shoot — DRAFT / REVIEW ONLY

This is one **new authored `Shoot` animation** appended to a copy of the reviewed smooth-motion GLB. It is not a renamed source clip. The source eight names remain `Pose_Check`, `Run`, `Jump`, `Dash`, `DashToIdle`, `Idle`, `DashToFall`, `AirLand`; only a ninth exact `Shoot` is added. Exact `Fall` and `Land` are still missing. No source/runtime asset, mesh, material, skin, hierarchy, provider or paid generation is changed. No gameplay/G1 or art acceptance is implied.

## Asset and provenance

- Input: `05-Assets/prototype-3d/review/kai-unit-k/smooth-motion-study/Unit-K-Motion-Smooth-draft.glb`, SHA256 `35ec673c982c41ba3e2ecbd69d2f0ba4c25526b3710bedad55432f3ce5070bf9`, 546,260 bytes.
- New `Unit-K-Shoot-draft.glb`: SHA256 `ae8a355fd9495bb5b42390d626c393159f35e2d49d04d4f27d9ad993dff2933a`, 557,140 bytes.
- Frozen `authoring-shoot.json`: SHA256 `c804e672260a2a5c5014e2571948d608ce5baf3dd7d6c92172c1a2cd9b5aa598`.
- Same 13 skin joints and 3,626 triangles. Original 458,764-byte binary payload is an exact prefix; all original bufferViews/accessors and original eight animation JSON strings/data are exact. Source top-level metadata is preserved as source data; the ninth clip carries its own review-only extras.

## Actual authored movement

`Shoot` starts at source `Idle` t=0, raises/aims the right cannon, briefly holds aim, applies a small upward recoil, re-aims, then lowers to the same Idle pose. Only **Arm.R and Forearm.R local rotations** move. All local translations/scales and the other eleven joint rotations stay exactly at source Idle t=0. Root objects and Muzzle's static local transform remain untouched. Thirty-nine unique TRS channels cover every skin joint, so an earlier action cannot leave a body/leg channel bound in the Shoot pose.

The upper arm receives the minimal world rotation taking its Idle +Y direction to normalized `[-0.32, -0.72, 0.616]`. This keeps the elbow below/outside the shoulder and forward of the torso. The forearm receives the minimal additional rotation aligning its +Y cannon axis with asset +Z. The two local CUBICSPLINE tracks use aligned quaternion hemispheres, source raw endpoint values, shared incoming/outgoing zero tangents and deliberate eased mechanical phases. Static tracks are two-key STEP copies of source Idle0 values. No torso or left-glove brace was needed for this limited study.

| Pose / actual movement | Arm.R | Forearm.R |
| --- | ---: | ---: |
| Aim local angular change from Idle0 | 38.7237° | 22.3603° |
| Maximum local angular change from Idle0 | 40.1060° | 24.8596° |
| Recoil change from aimed local pose | 1.5° | 2.5° |

The combined world cannon recoil is 4° upward; upper-arm contribution is 1.5° and relative forearm contribution is 2.5°. Muzzle rises by 33.812 mm from fire to recoil peak. Frozen controls and `shoot-audit.json` key poses expose the actual local quaternions and shoulder/elbow/socket positions. This is meaningful new arm movement, not name-only coverage.

## Art-preview event schedule

| Time (s) | Phase |
| --- | --- |
| 0.00 | Source Idle0 |
| 0.13 | Raised and aimed |
| 0.18 | Explicit preview fire event |
| 0.195 | Recoil starts |
| 0.25 | Recoil peak |
| 0.31 | Re-aimed |
| 0.38 | Flash ends; lowering starts |
| 0.60 | Source Idle0 restored |

`preview-events.json` uses `clip`, `fireTime`, `aimWindow`, `duration` and optional `flashWindow` / `recoilPeakTime`. The builder emits it from the frozen controls. Nominal duration is 0.60 s; the packed float duration is 0.6000000238418579 s. Fire is 0.18 s, aimed interval is [0.13, 0.38], and the separate existing 0.20 s MuzzleBurst can be scheduled over [0.18, 0.38). **These are review timing choices, not accepted game pacing.**

Asset coordinates are +Y up / +Z forward with foot origin. Muzzle is parented to Forearm.R (Three sanitizes it to `ForearmR`) and points along local +Y. At fire its world direction is approximately `[-1.31e-8, -1.12e-7, 1]`; world position is `[-0.308695452, 1.157935030, 0.575488662]` m. This GLB contains no VFX geometry. A preview can reuse the independently measured `Fit_MuzzleMount` subtree from `vfx-fit-study`, which maps effect +Z to socket +Y and starts 2 mm beyond the muzzle. Animate its separate `MuzzleBurst` dynamically under the new socket.

## Reproduce and inspect

Use Node 24 and the repository's installed Three.js r170. No installation, Blender, Python, SciPy or network access is needed for a default build. Keep the builder and frozen JSON together; the package may be placed anywhere.

```sh
node build-shoot.mjs /path/to/2D_platform_game /path/to/scratch-outside-repository
node verify-build.mjs /path/to/2D_platform_game /path/to/verification-scratch
node audit-geometry.mjs /path/to/2D_platform_game /path/to/scratch-outside-repository/Unit-K-Shoot-draft.glb /path/to/geometry-audit.json
```

The builder reads the pinned source and controls, builds in memory, checks preservation and playback, then writes the GLB/audit/timeline/event JSON. It rejects repository-root, nested, filesystem-root and symlink-into-repository output paths. The verification script demonstrates byte-identical reproduction and root/nested/symlink/changed-controls rejection before output writes. It uses scratch copies for the changed-controls fixture. All runtime GLB hashes are recorded before/after and compared, and the source hash is checked again before output.

## Measured technical checks and limits

The builder uses actual Three.js playback at 1,920 Hz plus all control keys/phases/event endpoints: 1,164 poses, 6,832 skinned vertices and 600 foot vertices. It reports:

| Measurement | Result |
| --- | ---: |
| Minimum aim dot +Z over full [0.13, 0.38] | 0.997564063 |
| Aim dot +Z at fire | 0.999999999999994 |
| Body world-matrix / static local TRS gap | 0 |
| Foot skinned-vertex displacement from Idle0 | 0 |
| Maximum segment-length change | 0.06143 µm |
| Start / end maximum skinned-vertex gap | 0.08558 µm / 0 |
| Minimum unnormalized cubic norm, Arm.R / Forearm.R | 0.985760 / 0.995244 |

The endpoints keep source raw values; interpolation normalization introduces a tiny first-pose render difference within the explicit 1 µm allowance. The source Idle0 floor level (minimum −0.0001725 mm) is retained, not corrected. Each moving quaternion segment is a convex chord because both derivatives are zero; an analytic quadratic minimum confirms the chord never reaches zero, and equal shared tangents give local C1 continuity. This does not claim accepted timing, anatomical limits, world-space contact, continuous collision bounds or good blending.

The separate geometry audit samples 75 poses at 120 Hz plus event times. SAT tests all 102 Forearm.R cannon triangles against 380 Spine / 560 Helmet / 288 Pelvis triangles, including coplanar axes with a 1 nm projection tolerance: **zero surface triangle-pair intersections** in every sampled pose, including source Idle0. Intentional Arm.R/shoulder articulation seams are outside this diagnostic's scope. Four Worker Blender stills at fire were inspected from front/right/rear/three-quarter; the independent Reviewer also inspected all four and found no obvious cannon-through-chest or collapsed joint. This finite-sample evidence is not continuous-motion or artistic acceptance. Parent Three.js event/VFX media and independent audit should accompany any archived package.

No runtime integration, source replacement, provider job, paid generation, sound design, blend authoring, Fall/Land completion, gameplay pacing or G1 approval is part of this deliverable.

## Archived parent QA

[ST-22-50 evidence](../../../../../04-Dev-Plan/qa/ST-22-50/README.md) contains independent asset/mixer/socket/render/media checks and the dynamic MuzzleBurst preview. Keep this variant DRAFT / REVIEW ONLY; preview event timings do not define accepted game pacing.
