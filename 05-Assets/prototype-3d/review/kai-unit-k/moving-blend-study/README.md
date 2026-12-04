# Unit-K moving-source blend study

**DRAFT / REVIEW ONLY.** This adds a portable blend helper and reproducible diagnostics. It does not create/edit a GLB, change runtime/state-machine/physics, use a provider, or accept art/contact/gameplay/G1. Input is the existing `land-plant-study/Unit-K-Land-Plant-draft.glb`, SHA256 `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` (891,460 bytes).

## What moves and what is compared

Fall **continues playing**, LoopRepeat, timeScale1; Land plays from0, LoopOnce/clamp, timeScale1. There is no warp. The review helper assigns effective weights `(1−alpha, alpha)` on actual Three.js r170 actions:

- Linear: `alpha=clamp(t/fade,0,1)`.
- Quintic: `alpha=6u^5−15u^4+10u^3`, with u clamped to[0,1]. Ideal endpoint envelope derivatives are0; peak interior envelope derivative is1.875/fade, versus linear1/fade.

These are **manual effective-weight schedules**, including the linear baseline. A separate native `crossFadeTo` comparison verifies visible poses within source/target float precision. The manual source continues advancing even when its weight is0; native Three may disable its source action after fading. Source clock/enabled metadata therefore need not agree at zero weight. No native-fade timer semantics are claimed for the manual player.

Quintic envelope properties do not establish world-space C1, continuous skin velocity, natural timing or accepted transition policy. Non-unit exporter quaternion endpoints, Float32 native fade times, clip sampling and mixer details remain in the measured output. Quintic changes middle-of-window weighting and can make that portion faster; it is not an all-purpose speed improvement.

## Frozen recipe and browser API

`transition-scenarios.json` SHA `200d960e989d68e35a5e53207bc23bfd2b5b8d513bde2331112c1fdb0ac01bd3` pins four source phases0/0.2/0.4/0.6s, fades0.06/0.12/0.18s, and a separate0.36s overspill diagnostic, each under both envelopes. Preview uses phase0.4s, fade0.12s, pre-roll0.1s and post-Land clamp hold0.2s. This is a review preset, not runtime timing.

Pure ES module `transition-player.mjs` SHA `8655b449045113511fd8bb3dcab0a9e826ebd2c059d4c2f39bf923fb66660745` has no Node/filesystem/network imports:

```js
import { createTransitionPlayer, blendEnvelope } from './transition-player.mjs';
const player = createTransitionPlayer(THREE, gltf, {
  sourcePhaseSeconds: 0.4,
  fadeSeconds: 0.12,
  envelope: 'quintic', // or 'linear'
});
const receipt = player.sample(t); // seconds relative to fade START; negative = moving-Fall pre-roll
player.resetIncremental();
player.advance(dt); // nonnegative delta, actual incremental mixer
player.dispose();
```

`sample(t)` restores the imported defaults and seeks deterministically through real actions, updating scene matrices and skeletons. Returned fields include elapsed time, stage, alpha, effective weights, source/target clip times, paused/enabled flags and effective time scales. Land is naturally paused by its clamp after completion; this is distinct from the source, which is never paused. A caller keeps its own glTF/scene handle. Setting/sample logic does not add world offset, gravity or collision.

## Implementation PASS; eight policies NEEDS WORK

`transition-audit.json` records **147 implementation checks**, **32 scenarios /13,088 sampled poses**, with compact scalar CSVs. It reports diagnostic outcomes separately; **32 accepted transitions is not a result**.

- The24 cases with fades0.06/0.12/0.18s meet the finite −0.1mm floor bound and post-plant0.1mm drift bound. Source weight reaches0 before the declared plant time `0.30000001192092896s`; post-plant drift is at most **1.370681µm**.
- All **eight0.36s fades are NEEDS WORK**: the source is still active at plant and all eight violate the finite floor bound. Worst sampled floor dip is about **−7.593749mm** (phase0.6, linear). They are intentionally excluded from the finite review-preset group. For phase0.4, post-plant drift is46.874mm linear /9.998mm quintic; reducing that drift is not floor/contact acceptance.
- Maximum seek/incremental full-skin gap is about **1.504e−15m**. Manual linear/native fade full-skin gap is at most **11.366nm**, with native Float32 schedule weight differences recorded separately.
- Source and all five runtime GLB hashes stay unchanged. Scene root remains identity; bone/socket segment changes are within the explicit1µm source-float allowance.

The implementation may correctly expose a failing policy. Overall implementation/receipt PASS never promotes the eight overspill diagnostics, any art/timing judgement, arbitrary phase/duration choices, or world contact to PASS.

## Finite seam measurements and tradeoff

`transition-seams.csv` compares backward and forward secant velocities on **all skinned vertices**, using h=1/120,1/480,1/1920s around fade start/end. The quantity is `max ||(p(t+h)−p(t))/h − (p(t)−p(t−h))/h||`, in m/s. It is an h-dependent diagnostic, not a velocity-continuity theorem or an artistic limit.

For the default source phase0.4 /fade0.12, h=1/1920s:

| Boundary | Linear | Quintic |
| --- | ---: | ---: |
| Fade start: max velocity-secant difference | 0.263024m/s | 0.000561m/s |
| Fade end: max velocity-secant difference | 0.679109m/s | 0.009157m/s |

The default uniform480Hz foot-vertex peak speed is2.194m/s linear /1.790m/s quintic. Other cases differ: the0.36s quintic schedules have higher foot peaks than their linear counterparts while both still fail floor diagnostics. The ideal quintic peak envelope rate remains1.875× the linear rate. Thus smaller measured boundary changes do not establish globally slower/better motion.

`transition-metrics.csv` stores every scenario/time, source/target action clocks/weights/paused flags, foot minima, ankles, pelvis/Muzzle and root gap. Dense finite samples do not prove continuous floor clearance, self-intersection, support, natural motion, or gameplay transitions. Current source pose is airborne/asymmetric; no controller/world descent is present. Parent paired video and independent raw-math review accompany archival.

## Reproduce safely

Use Node24 and the repo's installed Three r170. Keep the scripts/recipe together at any location. No installation, network, DCC, Python or provider is required.

```sh
node run-transition-study.mjs /path/to/repo /path/to/external-output
node verify-study.mjs /path/to/repo /path/to/new-external-verification-directory
```

The CLI pins source/helper/recipe hashes, rejects repository/root and resolved repository-symlink output directories, rejects output-file/dangling symlinks and multi-link files, and checks protected source/runtime hashes. `verification.json` covers byte-exact audit/CSV reproduction and pre-write rejection cases. Verification scratch must be fresh. Report paths are relative; results can be regenerated outside the repo without changing any model. The helper and configuration remain review-only until the intended gameplay/art/contact context is evaluated.

## Archived independent evidence

[ST-22-54 QA](../../../../../04-Dev-Plan/qa/ST-22-54/README.md) links independent weighted-FK/core/CSV verification, paired default-preset media and byte-exact parent reproduction. The eight overspill diagnostics remain NEEDS WORK. No new GLB, runtime/contact/art/G1 acceptance is implied.
