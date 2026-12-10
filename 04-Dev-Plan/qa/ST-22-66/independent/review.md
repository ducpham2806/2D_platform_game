# ST-22-66 · Independent masked single-rig review

**PASS for the finite technical scope below; DRAFT / REVIEW ONLY.** This is native fixed-root Run with exactly two Shoot quaternion tracks on one character mixer, plus a separate fitted-effect mixer. It is not a new model, runtime controller, fire/cadence rule, retiming/carry/taper implementation, contact/aim/art acceptance or G1 decision.

Final helper SHA: `bc29421aae0fd8f8ec5ede9e9c27adddaf82d766f052823c58abc1ff8b30bec9`. Recipe SHA: `4abdef595c066b8e89e371568890594a2cb34dcdd7b25daa2114453b7ae85db5`. Land-Plant/Fit GLBs and nine protected runtime GLB/source files match base `15def95`.

## Independent core proof

[review-overlay.mjs](review-overlay.mjs) loads the actual GLBs and builds an independent native **full Run** oracle. Expected arm rotations come directly from the source Shoot quaternion-track interpolants and native quaternion mixing, not the adapter as its own expected-value oracle. The source-track result buffers use Float64 to match Three170 PropertyMixer precision; default Float32 interpolant result buffers would add an avoidable rounding difference. [review-report.json](review-report.json) records **23 checks**.

| Scope | Observed finite result |
| --- | --- |
| Rig/mixer ownership | Exactly one independently cloned character hierarchy, one character mixer and one fitted-effect mixer; two total per session. |
| Derived clips | Three copied track partitions: Run.body37, Run.arm2, Shoot.arm2. Only `ArmR.quaternion` and `ForearmR.quaternion` are masked; source tracks and typed arrays are not reused as mutable derived data. |
| Run body and feet | All protected local properties and world transforms outside the affected arm subtree match full native Run with residual0. Arm positions/scales remain on Run; only the two masked rotations differ by design. |
| Protected skin |6,216 vertices with zero influence from the ArmR subtree match native Run pointwise, residual0 across14 sampled steps (87,024 protected-vertex comparisons). This is source-motion preservation, not ground-contact correctness. |
| Arm/full expected pose | Independent source Shoot/Run quaternion interpolation and resulting full local/world hierarchy match with max residual0 in the selected core samples. |
| Pause and FX | Character mixer/action clocks, shot age/weight and pose hold while a manually triggered source burst advances and expires. Full source FX duration0,200000003s remains distinct from runtime primitive cue0,09s. |
| Reads |1,000 plain copied inspect reads and nested consumer writes do not tick mixers or mutate owned state. |
| Reuse/reset | Twenty cycles retain actual roots/two mixer identities and global clocks, restore Run phase0,12, clear shot/FX, and create no extra rig/mixer/action set. |
| Disposal | Actual retained action/binding total/inUse0 and controlInterpolant total/inUse0 for both mixers; actual mount/character detached and mount hidden. Shared geometry/materials are not disposed. This is not heap/GC/GPU release proof. |
| Faults | Invalid commands atomic; wrong revision/mask/window/missing clip reject before cloning. Source/parented clone references keep their original parents. A fault after character binding cleans both actually created mixer caches/owned parents. |
| Source integrity | Source TRS/tracks,29 shared geometry buffers/index data and18 material JSON objects unchanged;0shared dispose events. |

**Explicit retrigger remains a hard restart.** In the reviewer's separate core fixture, dropping weight1→0 at retrigger moves Muzzle **0,618979008986154m**. The Worker's earlier fixture reports **0,7047509862732555m** at a different pose/phase. These are separate finite fixtures, not a maximum or a continuity improvement. Neither result establishes C0, natural motion or a gameplay interruption policy.

## Boundary finding and fix

The first browser capture exposed a numerical endpoint: age0,6 is still below the Float32-authored Shoot duration0,6000000238418579s, and the frozen ST56 quintic evaluation returns about−1,11e−15 there. Three skips that nonpositive Shoot contribution, but the new adapter's diagnostic/action weights escaped the intended [0,1] range.

The final adapter clamps **only its own result** to [0,1]; the old ST56 helper stays unchanged. The independent extra boundary fixture verifies age is still0,6 and active, source duration is unchanged, beta0/Run.arm1/Shoot.arm0, and native Run body/feet still match. No epsilon shifts clip age, source endpoint, cue schedule or event time. The parent recaptured the whole final movie/receipts after this fix; the superseded capture is not the retained media result.

## Browser / encoded / sampled visual review

[review-media.mjs](review-media.mjs) independently replays the capture schedule with full native Run and direct source Shoot quaternion sampling, plus native fitted FX. It does not import the adapter as its expected-motion oracle. [media-review.json](media-review.json) pins final report SHA **`334ecf156fee4e5c13f7e81a715a96b96ed6c6bb9c3838f6e8457732cd32e935`** and all input/renderer hashes.

**Five grouped checks PASS:**81 receipts (79PC +2touch),74 live-character rows,1,036 raw bone/socket records,508,428 visible vertices. All14 captured bones/socket per active row, source FX TRS/world/visibility, fitted mount, action clocks/flags/weights, and visible world/projection bounds agree with independent replay. Max node residual1,998e−15, mount8,882e−16, bounds1,300e−15; receipt residual0. Final shot weights stay in [0,1] in all captured active rows.

The real PC/touch click/tap traces use explicit Step1/30s: character and shot clocks/weights hold during pause while an active source FX expires; retry reuses two mixers and clears shot/FX; dispose is idempotent. This is review-scene input, not production gameplay or device-performance playtest.

Independent ffprobe counts79H264 frames,960×576/30fps and79 monotonic PTS. Seven PC stills are byte-identical to their raw capture-frame files and match corresponding encoded frames with **SSIM minimum0,997793**. Two touch stills have separate retained hashes. SSIM checks encoded correspondence; the raw replay checks motion/geometry.

All nine stills were opened directly. Eight final stills are byte-identical to the initially opened images; the changed final touch-paused-burst was reopened. Observations:

- `pc-base-run`: complete recovered character in Run, no overlay/cue; per-session one-character/two-mixer labels readable.
- `pc-paused-burst` / `pc-paused-expired`: same sampled Run/Shoot pose and characterclock0,52, cue changes ON→OFF while FX clock advances.
- `pc-retrigger`: masked Shoot/cue follows the cannon while the Run leg/left-arm pose continues; image does not prove target aim or continuity across the preceding restart.
- `pc-returned-run`: shot weight0, cueOFF and live Run pose restored.
- `pc-retry`: source initial Run phase and cleared shot/cue, retained global clocks shown.
- `pc-disposed`: actor/FX absent, simple stage retained, owned counts0 and non-dispose controls disabled.
- Touch pause/burst and retry: complete character/stage, readable labels and accessible landscape control row. No model/concept/art approval is inferred.

These are finite raw/encoded checks and sampled still inspections, not a continuous artistic/contact/feel acceptance. New concept-correct Tripo model/provider/credit/job state, GPU/GC/BFcache, runtime integration and G1 were not verified.

## Reproduce

Use existing repository dependencies and fresh external outputs:

```sh
node review-overlay.mjs /path/to/2D_platform_game /external/core-review
node review-media.mjs /path/to/2D_platform_game /external/final-render-output /external/media-review
```

The media argument is a fresh output from the retained parent renderer, including raw frame PNGs. Neither review script writes next to its retained QA source, modifies GLBs/runtime, installs packages or calls providers.
