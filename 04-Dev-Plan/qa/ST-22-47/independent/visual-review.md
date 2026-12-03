# Independent visual review — Unit-K clearance study

**Result: suitable for review-only archival of this limited correction.** All six supplied source/candidate images were inspected. This is not gameplay, G1, production animation, whole-library clearance, or Tripo approval.

Candidate SHA256: `2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f`.
Source SHA256: `249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8`.

## Views inspected

The parent-rendered images are in `../webgl/` (archived with this review) and show identical source/candidate cameras, reference plane Y=0 and source root at the origin.

| Image | Clip / time | Observation |
| --- | --- | --- |
| `pose-activation-detail.png` | Pose_Check / 0.55 s | Small local shin/ankle adjustment; foot remains visibly attached, with matching gross orientation. |
| `jump-activation-detail.png` | Jump / 1/120 s | Small sole lift with no visible detached armor, collapsed ankle or new gross foot roll. |
| `pose-left-detail.png` | Pose_Check / 1.3 s | Correction is more visible in shin/ankle angle; source sole clips the plane and candidate sole is raised. No exploded joint or missing foot mesh is visible. |
| `jump-right-detail.png` | Jump / 1/60 s | Candidate sole is raised slightly; its silhouette remains coherent and its gross orientation matches the source. |
| `pose-fullbody.png` | Pose_Check / 1.3 s | Head, torso, arms and weapon silhouette match the source. The altered leg remains proportionate in this view. |
| `jump-fullbody.png` | Jump / 1/60 s | No visible body collapse, detached limb, mesh explosion or unexpected upper-body change. |

No visual blocker to archiving this **draft study** was found in these stills. They show correction direction and preserved gross silhouette; the images alone cannot prove the measured submillimetre clearance bound.

## Independent numeric evidence

`review-clearance.mjs` and `review-report.json` are the separate reproducible audit. Three.js r170 `GLTFLoader` playback passes **101 / 101** checks at 240/480 Hz plus original/candidate key times, with additional 1920 Hz sampling for the two affected clips.

- All 427,684 bytes of the original declared binary prefix remain byte-for-byte exact. Static hierarchy, default node transforms, mesh/index/skin weights, inverse bind matrices, materials, all translation/scale animation channels, other rotations and all six other clips are exact.
- Only Pose_Check left Thigh/Shin/Foot and Jump right Thigh/Shin/Foot rotation channels change. Names/durations remain exact. Every clip endpoint has zero source/candidate skinned-vertex gap.
- Each foot has 300 vertices with weight >=0.9 and 30 bind-pose sole markers. All are sampled.
- At 1920 Hz plus keys: Pose_Check L source minimum −13.97538 mm becomes −0.000173 mm; Jump R source −5.80577 mm becomes −0.0619935 mm. Both meet the stated −0.1 mm sampled clearance limit. The residual Jump minimum occurs at 0.000520833 s and is missed by 480 Hz samples.
- Maximum segment-length change is 0.000117 mm, ankle horizontal displacement 0.012407 mm, and world foot orientation difference 0.00195314 degrees (3.409e−5 rad; audit tolerance 1e−4 rad).
- Baked quaternion norm error is <3.77e−8, with positive adjacent quaternion dots. No gross adjacent sampled joint or bent-knee pole flip was found. Maximum local correction is 14.4011 degrees for Pose_Check and 9.14538 degrees for Jump.

The numeric script's `NUMERIC_PASS_VISUAL_REVIEW_REQUIRED` status intentionally describes the numeric phase; this separate note records the subsequent limited still-image review.

## Limits and remaining work

These are six still images from one front/three-quarter family of views, not a continuous playback review or a rear/side contact inspection. They cannot validate velocity, acceleration, natural timing, anatomical joint limits, joint-surface self-intersection at all times, camera-facing gameplay readability, animation blending, world root motion, physics contacts or in-game foot slip. Finite temporal sampling does not prove continuous-time bounds.

Whole-library floor contact remains unapproved. Unmodified source interpolation still has minima at 480 Hz of roughly −4.536 mm in Run, −6.097 mm in Dash, −2.123 mm in DashToIdle and −1.146 mm in AirLand. Those clips were deliberately preserved; this candidate corrects only the two authorized clip/side cases.

The recovered motion library still lacks exact runtime `Fall`, `Land` and `Shoot` clips. This work does not replace canonical runtime Kai, accept the recovered model as matching the approved concept, submit a new Tripo job, or cross G1. Keep the candidate labeled **DRAFT / REVIEW ONLY** and continue with separately scoped interpolation/contact review and temporal preview before any runtime promotion.
