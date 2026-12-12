# ST-22-70 · Independent velocity-carry review

**PASS within the bounded finite scope: 23 core groups and 6 retained-media groups.** The completed-bridge sampling issue reproduced during review was corrected and the fix independently verified. The candidate remains **DRAFT: no C1/global C0/art/runtime/G1 acceptance**.

Reviewer `/root/carry_audit_reviewer` writes only external scratch. Base commit: `d61aacb970493168eec0ec3ed8025182ba052f89`. Final candidate helper SHA-256: `92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31`; recipe: `5950932064cfc0229964d5cf761d8369fecd3879337d021ff8b4eaafba014021`. Worker final eleven-file `SHA256SUMS` hash: `81d9e2c122c057c4888589bb2c8d42fb1e5c6b1ec90825b9910a1b5a40d50d43`. Frozen67/69 code/results, source character/FX GLBs, envelope and five runtime GLBs retain their recorded bytes.

## Independent method and evidence

The reviewer inspected the actual fork, recipe and diagnostic CLI. The mathematical reference independently implements SO(3) exp/log, shortest-arc slerp, quintic gamma and the expanded taper integral `theta=T*u*(1−1.5u+u²−.25u³)`. Generic fixtures check its endpoints/range, `theta'=(1−u)^3`, spatial-parent multiplication, antipodal invariance, moving-target endpoint finite convergence, angle bound and input immutability. These fixtures explain the intended formula; they do not prove the actual asset is globally C1.

The actual prediction is `ExpSO3(omega*theta)*captured`, blended toward the **live native target** over .12s. Incoming local endpoint rate is analytically the stored omega on a locally regular target segment, because gamma starts with zero first derivative. Outgoing omega is a finite authored-time estimate using source clip interpolants and the retained current bridge. It is not an exact analytic derivative or wall-time velocity during pause.

All **912 raw pose rows and 912 metric rows** were checked, covering control67 and candidate70 on the same ten69 histories, four h values and nineteen seams per variant. Control metrics match frozen69. Six-slot IDs, branch ownership, clocks/weights, source key flags, native Run vectors and every jump/left/right/delta/norm/unit were checked. Independent metric derivation residual is **zero**. Separate old/new anchors prevent any hard pose jump from being relabelled as velocity.

The read-only ST68 raw glTF accessor/sampler/quaternion/FK oracle supplies expected source geometry and native/masked poses. Maximum component residuals across the paired trace are **1.7140287350558836e−7 m** for markers, **7.208775465450401e−9** for displayed quaternions, **2.9180542537865506e−8** for native targets and **1.3232039819399688e−7 rad/s** for estimated omega. Applying the independent exp/taper/slerp formula to recorded capture/native/omega values has quaternion residual **3.5630318695467622e−9**. All **228 finest-step actual-GLB pose replays** match raw records exactly.

At six selected bridge poses, all **6832 vertices across six primitives** were checked by source inverse binds and normalized source skin weights. The protected set has **6216 vertices**, with 616 arm-weighted vertices excluded; maximum protected position residual is **1.4909357853865046e−7 m**. Foot vertex residual is **1.4312892759882345e−7 m**. Position protection does not imply contact or continuous body velocity.

Allocation was instrumented: one character clone, one character mixer plus one FX mixer, three character actions with37/2/2 tracks and four source interpolants. No extra rig/mixer/history is used for velocity sampling. Cache dt0×40, recursive24, equal-clock/Number.MIN/tiny positive/adaptive sampling, reset with preserved global clocks and reset action phase, invalid-call atomicity, copied/pure reads, independent sessions and terminal uncache/detach/no shared material disposal were checked. Pause retains **AUTHORED_UNPAUSED_TIME** rates while the rig freezes and source FX runs/expires; a paused explicit trigger agrees with the same unpaused authored-time state. It does not promise zero stored rate while wall-time playback is paused.

The complete CLI independently reproduces all four files byte-for-byte. Pure output-guard root/repo/ancestor rejections and owned symlink/hardlink faults were checked without a repository write. Loaded source transforms/parents/geometry/animation arrays and source/package/runtime bytes remain unchanged.

## Finite improvement and its tradeoff

At h=`1/15360s`, Muzzle velocity gaps (m/s) are:

| Cut | Frozen67 | Candidate70 |
| --- | ---: | ---: |
| default .42 | .000032161510 | .000035407884 |
| early .20 | 5.659780803 | .000009799614 |
| rapid .34 | 6.941105953 | .000020437148 |
| recursive .46 | 5.002395276 | .000027993542 |
| rapid .38, native Run key context | 3.582537413 | 2.948860293 |

Default is **not improved**. The source at age .25 is nearly stationary; its decreasing finite series is not a demonstrated nonzero limiting mismatch. Rapid .38 and some bridge ends include inherited native Run key cusps. Actual/native Run branch vectors and flags remain separate; gap norms are not subtracted to claim an isolated carry contribution.

The estimator step is also `1/15360s`, the finest original trace step. To avoid relying only on that shared step, the reviewer added **three holdout stencils at1/61440s**: early .20 gap **.000055666062 m/s**, rapid .34 **.000049917882 m/s**, recursive .46 **.000011008128 m/s**. The first two exceed the corresponding original finest-step gaps. Finite outgoing local rates differ from stored omega by up to **7.797465927501149e−5 rad/s** in these holdouts. This exposes estimator bias/cancellation and rules out a monotonic-to-zero or exact-C1 claim from the four-point plot. It is another finite measurement, not a proof of a nonzero limiting mismatch.

All **131 retained visible-interval trajectory rows** were checked against independent source FK. Sampled maximum Muzzle deviation from frozen67 is **108.695mm early**, **145.577mm rapid** and **120.148mm recursive**. Protected marker deviation is zero. These are sampled trajectory differences from the old candidate, not target aim, art acceptance, a continuous maximum bound or imported ST61 results.

## Completed-bridge issue and verified correction

The parent raised the exact/just-after bridge-end case; the reviewer independently reproduced it. With shots .17/.20 and a third trigger at .32 or .32000001, pre-fix helper `78e38882…486` had already cleared `carryActive`. Its negative ghost offsets used native continuation even where the actual historical samples were still carried. Stored omega differed from that historical finite-left stencil by about **2.84745e−5 rad/s ArmR** and **1.91388e−5 rad/s ForearmR**. Pose capture remained continuous. The pre-fix finding and exact vectors are preserved inside the final core report as superseded evidence.

The bounded fix uses **already retained** captured quaternions/omega plus `shotAge+offset` to evaluate negative offsets inside the completed bridge. It adds explicit `stencilUsesCompletedBridge` and a completed-bridge mode, with no extra history or mixer. Final exactT/T+1e−8 independent tests now match the actual historical finite-left rates, maximum residual **1.0036701507630432e−11 rad/s**. The original ten-profile metric values and trajectory summaries are unchanged; current source pins and recaptured media refer to the corrected helper. This resolves the finite-history issue without proving C1.

## Retained media and plot

Final paired PC/touch evidence has **162 rows,148 live rows×14 nodes**, independently replayed against source/native/taper clocks and transforms, source fitted FX and selected skin+FX bounds. Maximum world matrix coefficient residual is **4.4013754618710266e−7**; FX world residual **8.044150945352158e−8**; composite bound residual **1.1681938098806466e−7 m**. Protected and outside-bridge paired transform residuals are zero. Exact cut receipts at wall .30/.34/.38/.75 preserve pose in both variants; pause rows hold pose/rate while FX advances/expires. UI receipts cover controlled PC/touch steps/retry/disposal.

The reviewer opened all **ten retained PNGs** and the final plot. Final recaptured PNGs are byte-identical to those inspected before the bounded endpoint fix. Early gun pose differs from control67 while body/legs match; paused cyan burst, post-bridge native pose, retry and empty disposed scene are consistent. Touch landscape keeps the character/controls/stats readable. The file named `pc-cut`/`touch-cut` is **frame23 at wall .766667**,16.7ms after the exact .75 cut; exact continuity is established by receipts, not by calling that still an exact-seam image.

All three MP4s are h264/30fps/79frames: two960×576 previews and one1920×576 hstack of separate captures. Eight PC PNGs correspond to selected encoded frames (RGB RMSE about1.84–2.25/255), and ten selected hstack halves correspond to source movies (about.607–1.017/255). Lossy codec residuals do not imply byte-identical decoded pixels. The hstack does not prove four live mixers simultaneously.

All six rate curves, three trajectory series, raw row references, PNG/SVG hashes and final plot input hashes were checked. The plot shows only the retained four-step grid, not the reviewer holdouts. It labels finite scope, estimator-step caveat and trajectory tradeoff. Historical capture labels remain pending/draft; this independent record supersedes that verification state without editing images. Visual observations are narrow image consistency checks, not art/motion-quality/aim/contact/G1 acceptance.

## Reproduce and limits

Keep `review-core.mjs` and `review-media.mjs` together. Requires the existing Node/Three r170 and ffmpeg/ffprobe; no install. The raw glTF reference is imported read-only from pinned QA/ST-22-68 in the explicitly supplied repo. Use existing external report parent directories:

```sh
node review-core.mjs REPO WORKER_PACKAGE_DIR EXTERNAL_CORE_REPORT_JSON
node review-media.mjs REPO WORKER_PACKAGE_DIR ST70_MEDIA_DIR ST70_PLOTS_DIR EXTERNAL_MEDIA_REPORT_JSON
```

Only explicit external reports and owned scratch beside the core report are written. `reproduced/`, `guard-fixtures/` and pre-fix scratch archives are excluded from the seven listed deliverables. Recorded visual observations do not mean a script rerun automatically judges images.

No provider, login/credit/job query, generation, purchase, install, renderer, full game test, commit or repository write was performed by this reviewer. C1/C2/globalC0, natural motion, aim/contact, art, runtime integration, device performance and G1 remain unverified. Next work should assess whether the measured trajectory change is desirable, with source-key context and estimator error retained, before any production promotion.
