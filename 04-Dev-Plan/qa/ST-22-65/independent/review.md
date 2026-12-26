# ST-22-65 · Independent single-rig review

**PASS for the finite technical scope below; DRAFT / REVIEW ONLY.** Source is Three r170 and the existing Land-Plant draft GLB plus fitted MuzzleBurst. This adds a separate native full-body study, not a production model, controller, cadence rule, contact policy or G1 decision. The helper SHA is `7d7d891ba8cd417d9696f08ed8537fe0edc65e4877188a104d741a8ca2c3ac25`; recipe SHA is `24ec437a41d307246c6ade9b10437ebd30e2856cb7c72f8c4daebb6998c2bd74`.

## Independent core checks

[review-single-rig.mjs](review-single-rig.mjs) directly loads the real GLBs using installed Three/GLTFLoader/SkeletonUtils. It creates independent native character and effect mixers, rather than calling the helper as its own expected-value oracle. [review-report.json](review-report.json) records **21 checks**. Selected Idle/Run/Shoot/fade, active burst, pause, resume, retrigger and reset samples match the independent native local/world character and fitted-effect transforms with **max residual0**. This equivalence is to native full-body clip playback at the sampled steps, not to the earlier retiming/overlay/taper/multi-rig studies.

| Contract | Independently observed result |
| --- | --- |
| Owned roots/mixers | Exactly one SkeletonUtils character clone, one character mixer, one fitted mount and one effect mixer: **two total mixers**. |
| Source burst | Uses unchanged authored duration `0.20000000298023224s`; explicit trigger/retrigger only. Production primitive cue is0.09s. |
| Pause | Same character mixer/action clocks and fade state; the active source FX advances and expires. Native character local/world transforms remain equal to the paused oracle. |
| Reads |1,000 plain copied inspect reads produce no mixer update or world-matrix update; nested writes cannot alter owned state. |
| Reset | Retains actual character/mount/two mixer identities and global clocks; resets Idle local0/weight1, fades, burst and trigger count. Twenty cycles create no extra rig or mixer. |
| Dispose | Actual retained action/binding totals and in-use counts0, no active control interpolants; actual mount and character detached and mount hidden. Session-owned counts0. Terminal/idempotent. |
| Native pool limit | Character controlInterpolants pool has total2, inUse0 on the retained retired mixer. Do not describe this as every native allocation freed. GPU, GC and texture release were not measured. |
| Faults | Invalid commands atomic; bad revision/fade/missing clips/dependencies reject before cloning. Rejected parented source-character/source-mount clones keep their original parents. An injected effect clipAction failure after native binding cleans partial roots and both actual mixer caches. |
| Source integrity | Source TRS/tracks,29 shared geometries' attribute/index bytes and18 material JSON objects unchanged,0 shared dispose events. Two source GLB hashes and five runtime GLBs plus four runtime source files remain unchanged against base `b029e51`. |

Source inspection identified that ownership must be validated before cleanup can detach a returned clone. Final helper validates the detached independent character/mount before acquiring ownership; the parented-source rejection fixtures above verify the corrected boundary. Source validation requires the input fitted mount to contain `UnitK_MuzzleVFX` before cloning. The final constructor also checks that the returned mount still contains that FX node before acquiring ownership; the Worker's injected empty-mount clone fixture verifies this second guard and partial character cleanup. No production source edit was made by this reviewer.

## Browser and media audit

[review-media.mjs](review-media.mjs) independently replays the capture schedule using native Three mixers, without importing the review helper. [media-review.json](media-review.json) pins the final `media-release/render-report.json` and input/Three/helper hashes. **Five grouped checks PASS:**81 receipts (79PC movie rows +2touch),74 live-character rows/444 raw named nodes and508,868 visible vertices.

Every captured character/root/local/world TRS, native action clock/weight/flag, animated source FX TRS/world/visibility, source fitted mount matrix and world/projection bounds is compared with the independent native replay. Max node residual is1.333e−15, mount7.772e−16, bounds7.911e−16; receipt residual0. The body/effect visible bounds stay inside the stage viewport at the sampled frames. This is raw capture/native replay agreement, not continuous contact or artistic acceptance.

The PC and Pixel7 landscape real click/tap traces start an active burst, pause the rig, step while paused and observe burst local0.033333→0.066667→expired while the character mixer stays0.066667. Retry returns Idle without rewinding that clock; dispose returns owned count0. The UI's `paused` receipt before the first held step is the helper's last-advance diagnostic; the browser wrapper's pause toggle takes effect on the next Step. It is not a per-action Three paused flag.

Independent ffprobe counts **79 H264 frames,960×576,30fps and79 monotonic PTS**. Six retained PC stills are byte-identical to their raw capture frame files and agree with their corresponding encoded frames (SSIM minimum **0.997958**). The two touch stills have separate hashes. SSIM checks encoding correspondence; the raw replay checks the geometry.

All eight final images were opened directly:

| Image | Sampled visual observation |
| --- | --- |
| `pc-idle.png` | Complete recovered character visible on the simple stage, no burst; labels distinguish one character mixer and one FX mixer. |
| `pc-paused-burst.png` | Raised cannon and cyan/white source burst at the muzzle; rig paused label/clock and burst ON shown. |
| `pc-paused-expired.png` | Same sampled Shoot pose/rig clock, burst absent and FX clock advanced. |
| `pc-retrigger.png` | Native Run pose with a newly triggered burst following the moving cannon; complete feet/body remain in the stage. This is not target-aim acceptance. |
| `pc-retry.png` | Idle silhouette and burst OFF, retained global clocks visible. |
| `pc-disposed.png` | Character/effect absent, stage retained, counts0 and non-dispose controls disabled. |
| `touch-paused-burst.png` | Same raised-cannon/burst witness in landscape with readable labels and an unobstructed control row. |
| `touch-retry.png` | Idle/burst OFF with the landscape control row and counters visible. |

Final release adds recipe/renderer hashes only;81 frame receipts, UI/schedule/errors/encoded metadata and all8PNG/movie bytes were independently confirmed identical to the visually reviewed bounds capture. Final report SHA is `50b65a1793d97633eba98588d77178fd53b83f04f1a5b98f7294fd809c654a04`. No motion/camera/image change occurred during this metadata repin.

These are sampled still inspections plus raw/encoded checks, not a continuous playback/art/concept approval. Earlier apparent crop concern was resolved by the full images and independently checked projection bounds; no camera/source change was required. The recovered model remains a draft, and a new concept-correct Tripo model was not generated or verified by this review.

## Reproduce and limits

Use existing dependencies and fresh external scratch outputs:

```sh
node review-single-rig.mjs /path/to/2D_platform_game /external/core-review
node review-media.mjs /path/to/2D_platform_game /external/final-media /external/media-review
```

Neither script writes next to its retained QA source or modifies source GLBs/runtime. Public provider/login/credit/task state, hardware performance, GPU/GC/BFcache, full game/controller/collision/contact, target aim, art and G1 remain outside this review. Worker audit hashes that include per-load UUIDs must not be advertised as byte-exact across independent loads; before/after equality within a load and actual sampled data comparisons are distinct evidence.
