# Unit-K Land — DRAFT / REVIEW ONLY

This appends a genuinely authored exact **Land** to a copy of the pinned Fall variant. The ten original names, order, raw animation JSON and data remain intact: Pose_Check, Run, Jump, Dash, DashToIdle, Idle, DashToFall, AirLand, Shoot, Fall. The candidate has eleven clips and all seven required names; name coverage is **not** artistic, contact, gameplay or G1 acceptance. No runtime model, source asset, provider, paid job or physics is changed.

Input `05-Assets/prototype-3d/review/kai-unit-k/fall-motion-study/Unit-K-Fall-draft.glb`: SHA256 `55e8b3bf6798a00dfc840d069c49125647824fd832dd5cb6ff9e932074ddceb9`, 573,708 bytes. Candidate `Unit-K-Land-draft.glb`: SHA256 `c2906fdf62c0cb1959ba88edaaba4c10dc10f5aeb542803ee093ef87208a4874`, 684,820 bytes. The same 13 joints, 3,626 triangles, materials, mesh/binds/skin/hierarchy, original 496 accessor definitions/payloads and **467,936-byte complete source BIN prefix** are preserved. Source root objects, Muzzle parent/local transform and +Y socket aim remain unchanged; meters, +Y up / +Z body forward.

## What the new recovery pose does

Land is a **0.45-second in-place recovery study** (packed duration `0.44999998807907104` s), from raw Fall0 = raw Jump END to physical Idle0. The source start is asymmetric and airborne: rendered source Jump END foot minima approximately L112.635405 / R4.042964 mm. Therefore this clip cannot be described as simultaneous foot impact at time0. There is no controller, gravity, world descent or floor collision here.

The authored phase is `f(u)=10u^3−15u^4+6u^5`. Foot ankle XZ and world quaternion move from the actual endpoint references with f. Rigid-foot minimum asset Y interpolates those endpoint minima. A two-bone thigh/shin solve uses the source bend-plane poles and unchanged bone lengths. Pelvis local Y adds **−25 mm × sin⁴(πu)**, recovering to its endpoint height; this is an explicit local cushion, not motion of the scene/root. The sin⁴ profile and quintic endpoint phases avoid a deliberate knee-speed step at a straight endpoint. Natural motion still needs art review.

All 39 TRS channels cover the thirteen joints. Tiny source endpoint translation/scale differences (exporter roundoff, up to roughly 0.31 µm in a local translation) are retained and interpolated; no structural bind or rest bone is edited. Start raw values are kept. End translation/scale values remain raw Idle0. **Arm.L endpoint quaternion is negated** to stay in the starting hemisphere: q and −q represent the same physical orientation. Other endpoint components retain source signs. This is documented representation alignment in the new Land, never an edit to the source Idle. No 360° spin is introduced to preserve a meaningless quaternion sign.

One authoring pass solved 65 knots. Frozen values and central finite-difference derivatives (`du=1e−5`, interior only) are saved in `authoring-land.json`. Outer derivatives are zero; interior incoming/outgoing packed derivatives are shared. All channels are glTF CUBICSPLINE, with correctly shaped value/tangent triplets. Every rotation span's Bezier controls have positive projection, bounding unnormalized quaternion norm above **0.999795577575**. Thus the ideal normalized local rotation curves are defined and C1; scalar/vector channels also share derivatives. This proves properties of the packed interpolation, not analytic equality to the procedural IK path, impact dynamics or an arbitrary game transition.

## Finite measurements and tradeoffs

`land-audit.json` and `land-metrics.csv` use actual Three.js r170, 1,920 Hz plus packed keys, **922 poses / 600 foot vertices**. The builder measures existing source/render roundoff, rather than describing skinned endpoints as byte-identical.

| Measurement | Result |
| --- | ---: |
| Min foot asset Y, L/R | −0.172512 / −0.172512 µm, at Idle endpoint |
| Start skin gap vs actual source Jump END | 0.113391 µm |
| End skin gap vs actual source Idle0 | 0 |
| Max bone/socket segment-length change from source reference | 0.320423 µm |
| Scene/root matrix drift | 0 |
| Pelvis local Y min/max | 0.825000048 / 0.850000038 m |
| Highest measured local angular speed | Shin.L 329.696°/s |
| Other sampled speed maxima | Shin.R281.702, Thigh.L187.281, Thigh.R109.965°/s |

Normalized relative-quaternion **atan2** is used for angular speed, with measured pose pairs separated by at least10 µs; tiny-delta acos noise is excluded. A finite speed observation is not an artistic threshold. The sampled foot bound is ≥−0.1 mm, not continuous collision/contact proof. The raw authoring-reference minima in controls differ from normalized rendered endpoints by sub-micrometer roundoff; the actual packed asset is measured separately.

**Feet explicitly slide.** The sampled ankle XZ net displacement is **94.671 mm left / 212.881 mm right**, following the source asymmetric stance to Idle stance. Horizontal path lengths are approximately the same, with finite numerical residue; full values/ranges are in `foot-trajectory.json`. There is no claim of planted feet, world support or accepted sliding. The final candidate is intended to review the recovery pose and endpoints before deciding contact/blend policy.

Four optional Blender4.3.2 views at0.225s were inspected from front/right/rear/three-quarter. The sampled cushion shows readable knee flex with no obvious collapsed joint or cannon-through-torso. These are finite geometry/silhouette observations, not full animation, self-intersection, anatomy, contact or aesthetic acceptance. Authoritative numbers come from Three r170 and candidate bytes. Parent movie/mixer diagnostics and independent review accompany archival.

## Reproduce and protect inputs

Use Node24 and the repo's installed Three r170. The **default builder is solverless**, with pinned frozen controls SHA256 `39eefa4e6a12e4b2eb51bf0b6ef767ee3ca885af810cea4538bd9bd03308aac6`. It does not run IK, install dependencies, use Python/Blender/network or call a provider. Keep builder and controls together at any location:

```sh
node build-land.mjs /path/to/repo /path/to/output-outside-repository
node verify-build.mjs /path/to/repo /path/to/verification-scratch-outside-repository
```

`build-verification.json` records two byte-exact builds plus pre-write rejection of repo root/nested, filesystem root, directory symlink into repo, output-file symlink into source, **dangling output-file symlink**, and changed frozen controls. Source Fall and five runtime GLB hashes are checked before/after. No generated output is written into the repository by these tools.

`author-controls.mjs` is the separate one-time procedural provenance; running it with a **new** external JSON path reproduces frozen controls exactly (`authoring-verification.json`). Its solver path is a reproducible authoring choice, not the default builder or an optimized/contact solution:

```sh
node author-controls.mjs /path/to/repo /path/to/new-controls-outside-repository.json
blender --background --python render-check.py -- /path/to/repo /path/to/this-package /path/to/geometry-output-outside-repository
```

Preview settings request source Fall one full cycle, Land once, then Idle hold0.3s, fixed display offset `[0,0,0]`. A pose preview does not define runtime state timing or landing cadence. The new variant remains DRAFT until reviewed in its intended use; G1 and the concept-correct new model are still pending.

## Archived evidence

[ST-22-52 QA](../../../../../04-Dev-Plan/qa/ST-22-52/README.md) links independent core/mixer and media reviews, reproducible parent build and fixed-root Fall→Land→Idle0 preview. This remains DRAFT / REVIEW ONLY; required-name coverage does not approve foot planting, slide, art, gameplay or G1.
