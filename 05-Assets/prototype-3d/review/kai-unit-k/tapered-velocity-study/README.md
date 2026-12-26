# Unit-K: bounded prediction taper study

**DRAFT / REVIEW ONLY — ST-22-61.** This reversible review adapter compares frozen pose-only carry, frozen constant-velocity carry, and prediction-time tapers of powers1/3 on the unchanged Unit-K Land-Plant source. It measures a smaller remaining Muzzle arc; it does not approve natural motion, contact, gameplay policy, runtime architecture, C1/C2 continuity or G1.

## Algorithm and frozen controls

`createTaperedVelocityCarryReviewPlayer` injects the frozen ST60 factory for actor creation and overlap topology. `carryMode: 'pose-carry'` and `'velocity-carry'` delegate ST60 exactly for pose, plan, cursor and events. The new `'tapered-velocity-carry'` mode samples ST57's native coordinator directly before its own correction; it does not apply the legacy constant prediction twice. Legacy captured q/omega values are ignored by the taper candidate.

At replacement time `s`, the candidate recursively samples its own already corrected outgoing branch at `s,s-h,s-2h`. The frozen ST59 math estimates spatial angular velocity in the joint's parent frame from normalized diagnostic copies. `h=min(1/15360,outgoingAge/4)`; collapsed double timestamps are rejected. Captured source pose quaternions retain their raw norm. Same-time zero intervals, source selection, first/gap/end-tie rules and ledger remain frozen.

For `u=clamp((t-s)/T,0,1)`, prediction age is evaluated without cancellation near zero:

```
power1: T*u*(1-.5*u)
power3: T*u*(1+u*(-1.5+u*(1-.25*u)))
```

This integrates prediction-branch rate `(1-u)^power`, starts at rate1 and caps prediction time at `T/(power+1)`:0.06s or0.03s for fixed `T=0.12s`. The predicted quaternion is `Exp(omega*predictionAge)*capturedRawQ`, left multiplied, then slerped toward the incoming live native quaternion with the same injected quintic alpha. Exact cut copies raw q; at/after bridge end the candidate leaves native pose untouched. No arbitrary angular clamp is added. Outgoing angular acceleration can change; prediction rate is **not** actual postblend angular velocity.

Only ArmR/ForearmR local rotations change. The37 source bindings, absolute Fall/Land/Shoot clocks,11 protected joints, inherited aim0.13/fire0.18, native beta and effective flash/event ledger remain unchanged. All measurements use a fixed0.12s bridge to isolate prediction taper rather than choose a game-feel policy.

## API and preview contract

```js
const player = createTaperedVelocityCarryReviewPlayer(THREE, gltf, {
  carryMode: 'tapered-velocity-carry', taperPower: 3,
  bridgeDurationSeconds: .12, captureStepSeconds: 1 / 15360,
  requests: [{id:'A', time:.24}, {id:'B', time:.44}],
}, {createVelocityCarryReviewPlayer, createPoseCarryReviewPlayer,
    createRetriggerReviewPlayer, createShootOverlayPlayer,
    clockAPI, velocityMathAPI, cloneSkeleton});
const receipt = player.sample(.44);
```

The return retains `actors/baseActor/rootGroup/getActiveActor/plan`, durations, `sample/resetIncremental/advance`, `sampleActorContinuation`, `eventsBetween` and `dispose`. Bridge records contain topology plus the candidate's own `capturedLocalQuaternions`, `outgoingAngularVelocities`, effective capture step/sample times, `predictionTaperPower`, `predictionTimeCapSeconds` and hypothetical unweighted `predictedAtEndRadians`. Arrays are ordered ArmR then ForearmR. Receipts additionally expose current `predictedAgeSeconds`, `predictionRateScale`, carry alpha/weight and native overlay beta. Pose-only prediction age/rate/cap are0. Constant control has power0 and caps time atT. Inactive prediction age/rate are0.

Create **all factories and recursive captures before attaching VFX**. Attach the frozen fitted effect per actor's Muzzle, reset/hide all mounts each frame and gate only the selected actor with inherited effective `flashVisible`. Outgoing continuation is explicitly labelled `continuation-nominal`; that nominal metadata does not authorize a visible effect.

Parent previews compare constant left with taper3 right, phase0.6/fade0.36/bridge0.12, fixed root and no gravity. Default is A0.24/B0.44; rapid is A0.24/B0.28/C0.32. Preview art/media review is independent evidence, added by the parent.

## Finite results and remaining tradeoff

Worker audit passes115 checks:52 profiles (32 grid +20 rapid/equal/fire-tie/gap/end-tie fixtures),92 actual seams (48cuts/44surviving bridge ends),7 stencil steps from1/240 to1/15360s,7,728 pose and7,728 metric rows,112 event rows. Skipped cuts/ends remain explicit; they are not reported as measured zero seams. Actual and base rows split3,864 each. Old/new anchor poses stay separate from branch derivatives.

| Variant | Maximum dense Muzzle deviation vs oldC0 | Maximum deviation vs constant | Remaining ordinary-grid deviation vs oldC0 |
|---|---:|---:|---:|
| Constant |345.121mm @0.350000s|0mm|10.145mm|
| Taper1 |259.798mm @0.345833s|97.703mm @0.362500s|8.211mm|
| Taper3 |170.308mm @0.337500s|192.716mm @0.360000s|5.894mm|

The overall maxima in the first two columns occur in the rapid case. Taper3 reduces that sampled maximum vs oldC0 by about50.65%, but **170.308mm remains** and needs visual judgment. These comparisons do not prove clearance, absence of continuous hemisphere crossings or continuous collision/support. Hypothetical unweighted end prediction maxima are1.736580rad constant,0.868290rad taper1 and0.434145rad taper3. Sampled prediction/native unit-quaternion dot is at least0.912767; these are diagnostic copies, not normalized source poses.

At finesth, taper3 Muzzle branch velocity gaps are2.718637e-5m/s defaultB,1.712836e-5m/s rapidB and1.352361e-5m/s rapidC; same-time Muzzle jumps are0. Frozen oldC0 gaps remain0.307300m/s default and8.289872/1.735171m/s rapid. Finite residuals and native knot/boundary flags remain visible; no universal C1/C2 claim is made.

The17,836 dense samples check11 protected joint matrices. Separate selected request/aim/fire/end skin checks cover6,216 protected vertices and600 foot vertices. Protected markers/matrices/selected skin/feet, full-skin cut pose and native return all measure gap0. This is finite matrix sampling plus event skin checks, not continuous full-skin velocity. Frozen plan/event identity, absolute-vs-advance cursor identity, adaptive capture, analytic age/rate endpoints/near-zero/invalid-power guards pass. Source track arrays/default TRS and protected input hashes are unchanged.

## Trace, reproducibility and protection

The recipe pins frozen60/58/57/56/55 helpers,59 math, source GLB `c036e1…f971`, event594545…, VFX19fe00… and five runtime GLBs. CLI checks these before imports and after all samples. The new helper SHA is `2968e4ae4a0faac258419ed85d6c6cd936ea814cc9dbababd3b8942a5e74e3a7`; recipe SHA is `f9f3801165a6998178d20df3dcf078258c399b637318efc5d5e3844d114a323d`.

`poses.csv.gz` preserves raw q, selected/continuation identities, actual effective vs nominal flash semantics, clocks/weights, snapshots and prediction age/rate/cap. `metrics.csv.gz` preserves branch vectors/gaps/jumps/units and boundary distance/crossing flags. Both filenames have the `tapered-velocity-` prefix. Audit JSON holds own records, every estimate, profile integrity/witnesses and raw/gzip hashes; ledger CSV retains effective fire/flash status. Source arrays/default TRS and14 protected files are checked unchanged.

Requires Node24 and installed Three r170 in the supplied repository. No installs are needed. Outputs must be outside the repository. Filesystem/repo roots, directory ancestry symlinks, output-file symlinks/dangling links and hardlinks are rejected before writes. Changed frozen recipe/helper are rejected before import. `verification.json` records two byte-identical runs and11 rejection controls,12 checks total.

```sh
node run-tapered-velocity-study.mjs /path/to/repo /external/output
node verify-study.mjs /path/to/repo /fresh/external/scratch
sha256sum --check SHA256SUMS
```

Only the12 manifest files belong to this package; `.scratch` is excluded. No GLB, runtime, physics, provider, generation credit, purchase or G1 change was made. Further work is independent raw/media review and an explicit motion-arc decision before any runtime promotion.
