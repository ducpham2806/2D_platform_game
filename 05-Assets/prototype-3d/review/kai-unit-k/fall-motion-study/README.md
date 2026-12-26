# Unit-K Fall — DRAFT / REVIEW ONLY

This package appends one genuinely authored exact `Fall` to a **copy** of the pinned Shoot study. The nine source names remain `Pose_Check`, `Run`, `Jump`, `Dash`, `DashToIdle`, `Idle`, `DashToFall`, `AirLand`, `Shoot`. They are not renamed or edited. Exact **Land remains missing**. No runtime integration, G1 acceptance, provider or paid generation is included.

Input: `05-Assets/prototype-3d/review/kai-unit-k/shoot-motion-study/Unit-K-Shoot-draft.glb`, SHA256 `ae8a355fd9495bb5b42390d626c393159f35e2d49d04d4f27d9ad993dff2933a` (557,140 bytes). Candidate: `Unit-K-Fall-draft.glb`, SHA256 `55e8b3bf6798a00dfc840d069c49125647824fd832dd5cb6ff9e932074ddceb9` (573,708 bytes). The same 13 joints / 3,626 triangles, mesh, material, skin, hierarchy, original accessors/bufferViews, all nine animation JSON/data and the complete **460,548-byte source binary prefix** are exact. Source top-level metadata is preserved; the new clip has its own review-only extras.

The authored 0.8-second fixed-root airborne flex/brace loop starts and ends at the actual source **Jump END, 0.23333333432674408 s**, using all 39 raw local TRS values. It does not start at Idle or the name `DashToFall`. Actual source root objects have identity transforms. Pelvis local/world position is `[0, 0.8500000238418579, 0]` m. Source ankle world positions are L `[0.164809297, 0.257901742, 0.075480714]`, R `[-0.118749902, 0.198326190, -0.208349665]` m. Source foot-vertex minimum asset Y is L `0.112635404607`, R `0.004042964400` m. These are source posed offsets, **not baked jump height or gravity**.

All translations/scales and Pelvis/Spine/Helmet/Forearm.L/R local rotations stay raw source-exact. Root objects remain fixed. Eight local rotations move as `q(t)=rawJumpEndQuaternion × axisAngle(localAxis, amplitude × sin²(πt/T))`. This is one small periodic flex/brace, with analytic quaternion derivatives at 17 knots. Shared packed incoming/outgoing tangents preserve C1; tangents do not stop at every knot. Endpoints retain the raw source quaternion and zero loop velocity. Adjacent quaternion hemispheres align. Conservative positive projections of every cubic Bezier control prove unnormalized quaternion norm ≥`0.997564046754` throughout; normalization therefore preserves local C1.

| Local joint / axis | Signed peak authored change | Actual peak absolute change |
| --- | ---: | ---: |
| Thigh.R / X | −4° | 3.99999975° |
| Shin.R / X | +8° | 8.00000132° |
| Foot.R / X | −4° | 4.00000003° |
| Thigh.L / X | −3° | 3.00000154° |
| Shin.L / X | +6° | 6.00000369° |
| Foot.L / X | −3° | 2.99999672° |
| Arm.R / Z | +2° | 2.00000075° |
| Arm.L / Z | −2° | 1.99999989° |

At the flex peak, ankle Y rises approximately 21.876 mm left / 18.180 mm right. Maximum foot-vertex displacement is 23.764870 mm; feet are allowed to move through the air, with **no foot planting, stretch, ground constraint or root descent**. Forearms remain locally static and follow their moving upper arms. Muzzle retains its exact local transform, Forearm.R parent and local +Y aim. Coordinates remain meters, +Y up / +Z forward. World fall/gravity belongs to the controller.

## Reproduce

Use Node **24** and the repository's installed Three.js **r170**; no installation, network, Blender or solver is needed. Keep the builder and frozen JSON together, at any path.

```sh
node build-fall.mjs /path/to/2D_platform_game /path/to/output-outside-repository
node verify-build.mjs /path/to/2D_platform_game /path/to/verification-scratch-outside-repository
```

`authoring-fall.json` is pinned by SHA256 `dc07c56d36e69092076728013bbe19f2baabea619e9845adfee90bc336b437b3`. It contains the small frozen authoring recipe; there is no hidden solver, refit or mutable external curve input. The builder completes preservation/playback checks before output writes and rejects repository-root, nested, filesystem-root, directory-symlink and output-file-symlink destinations. `build-verification.json` records byte-exact reproduction and these rejection cases, plus changed-controls rejection. Protected source Jump, source Dash carrying Idle, source Shoot and all runtime GLB hashes are checked before/after.

`preview-settings.json` requests `Fall`, Jump reference time, nominal duration 0.8, two loops, fixed root and DRAFT. Packed duration is `0.800000011920929` s. Its constant display-group offset `[0,0.35,0]` m is a **review-only parent render placement**, outside the asset root. It is not animation or falling physics. Parent preview owns the Jump→Fall handoff and two loops; its timing does not define gameplay pacing.

## Verification and limits

`fall-audit.json` is the compact technical receipt; `fall-metrics.csv` contains dense scalar measurements, without bulky per-pose JSON. Three r170 evaluates 1,550 poses at 1,920 Hz plus all packed keys, 6,832 skinned vertices and 600 foot vertices:

| Measurement | Result |
| --- | ---: |
| Maximum static local TRS gap / protected torso world gap / root matrix gap | 0 / 0 / 0 |
| Maximum bone/socket segment length change | 0.056080 µm |
| Start / end gap from rendered source Jump END | 0.113425 µm / 0 |
| Minimum foot asset Y, L / R | +112.635296 mm / +4.042939 mm |
| LoopRepeat source-reference gap, 4 actual cycles | ≤0.113425 µm |
| Direct Repeat seam left/right gap at ±0.1 µs, cycles 1 and 2 | 4.87e−16 m |
| Jump END clamped/paused→Fall actual 0.12 s fade setup vertex gap | 0 |
| Fade protected body matrix / bone-length gap | 4.05e−9 / 0.056069 µm |

The first-pose difference is float quaternion normalization of raw source values, within the explicit 1 µm allowance. The actual repeat seam wraps to normalized beginning rather than a LoopOnce raw after-end value. Analytic C1 applies to the authored local rotation interpolation and its normalized loop, not an unmeasured gameplay transition. The fade measurement uses real AnimationMixer actions, weights and 240 updates; its tiny arithmetic residue is reported rather than claimed bit-exact.

Foot minima are finite asset-pose diagnostics. They do not certify floor contact, collision, continuous world geometry extrema, gravity, anatomy or art quality. Source asymmetric Jump-end posture is deliberately preserved, including its low right-foot clearance. Optional Blender 4.3.2 peak views at `geometry-views/` were inspected from front/right/rear/three-quarter; no obvious collapsed joint or cannon-through-torso was seen at this sampled peak. They are supplemental geometry/silhouette evidence; authoritative numbers use Three r170 and the candidate bytes. Parent render and independent review should accompany archival. Fall pacing, visual appeal, gameplay blend, Land and runtime/G1 remain pending.

Optional DCC reproduction (requires Blender 4.3.2):

```sh
blender --background --python render-check.py -- /path/to/2D_platform_game /path/to/this-package /path/to/geometry-output-outside-repository
```

## Archived parent evidence

[ST-22-51 QA](../../../../../04-Dev-Plan/qa/ST-22-51/README.md) contains independent raw/loop/fade/FK checks and the Jump→Fall two-loop preview with an explicit constant display offset. This remains DRAFT / REVIEW ONLY; no world falling or gameplay approval is implied.
