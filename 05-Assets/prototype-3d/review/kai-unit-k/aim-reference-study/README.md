# Unit-K · same-time native aim reference

**DRAFT / REVIEW ONLY — ST-22-62.** Frozen ST61 motion is unchanged. This package adds a separate native coordinator and a diagnostic Muzzle +Y guide. It does not create a model, rig, animation, projectile or gameplay aiming policy.

## What the reference means

The actual selected pose is compared with the selected incoming **same-time native pose** from frozen ST57, before ST58/60/61 carry correction. Both use identical source, global clocks, restart plan, actor selection and source overlay. The native rig is separately cloned and not added to the rendered scene; its root is hidden. This reference is not old pose-only C0, an intended enemy/target, or an approved direction.

Muzzle position uses its world matrix translation. Direction is the matrix's linear image of local +Y, normalized after transformation. This keeps the actual raw source quaternion norms; it does not normalize or change the animation. Angle is `atan2(|actualForward × nativeForward|, actualForward · nativeForward)` in radians. It remains stable near parallel/antiparallel directions. The diagnostic tip is `Muzzle + 2m * forward`; tip separation includes both socket translation and direction differences. **2m is a display/measurement guide, not weapon range, target miss, hit probability or error tolerance.** Only the fixed identity root used in ST61 is in scope.

## Frozen implementation and API

`createAimReferenceReviewPlayer(THREE, gltf, scenario, deps)` creates the unchanged ST61 player plus a separate ST57 native reference. Inject `createTaperedVelocityCarryReviewPlayer` alongside all its frozen dependencies (`createVelocityCarryReviewPlayer`, `createPoseCarryReviewPlayer`, `createRetriggerReviewPlayer`, `createShootOverlayPlayer`, `clockAPI`, `velocityMathAPI`, `cloneSkeleton`). Create the wrapper and all captures **before attaching VFX**. Attach VFX only to returned candidate actors, never the reference.

Returned candidate root/actors/baseActor/plan/bridgeRecords/selection and continuation/event APIs are retained. `sample`, `resetIncremental` and `advance` add `aimReference` with:

```js
{
  actualMuzzleM, nativeMuzzleM, actualForward, nativeForward,
  actualTipM, nativeTipM, socketSeparationM, angleRadians,
  tipSeparationM, guideLengthM: 2, referenceActorId,
  reference: 'same-time-native-incoming',
  nativeOverlayWeight, nativeFlashVisible
}
```

Candidate `sampleActorContinuation` delegates unchanged and does not add aim metadata. The hidden reference's sample is absolute, so incremental candidate cursor behavior is preserved. Native actor ID, overlay beta and effective flash are checked against the candidate on every trace row. Native matrices never modify the candidate. `aimReferenceMetrics` is a pure measurement helper accepting world matrices; it rejects invalid/degenerate direction or nonpositive guide length.

## Finite data and findings

59 checks cover analytic parallel/antiparallel/orthogonal directions, translation, nonunit world scale, input immutability, invalid input, frozen selection/clocks/ledger, wrapper absolute/incremental equivalence and protected files. There are **52 profiles, 19,276 trace rows and 112 ledger rows**:32 grid profiles (2 phase ×2 fade ×2 request pairs ×4 frozen variants) plus20 rapid/equal/gap/end-tie/fire-tie fixtures. Variants are oldC0, constant, taper1 and taper3. Bridge is always0.12s. Trace `taper_power` records the configured scenario power (3 for oldC0/constant, unused there); actual oldC0 prediction power is null and constant prediction power is0. Only taper1/3 consume the configured power.

The trace samples exact dense `i/240` times, clamped end, source plant/target end, known witnesses0.3375/0.35/0.36, and request/bridge-end/aim/fire/flash/end events ±1/1920s when in range. Near-equal doubles are intentionally distinct. Audit retains every actual sample time, plan and exact-event flags. Event flags and effective fire IDs use exact source timestamps; an adjacent dense sample is not labelled an exact event. Bucket priority is effective flash, then aim-to-fire, preaim, other-shot, base. The aim bucket uses source age `[0.13,0.18)`; it is not a new gameplay state.

| Rapid fixture, phase0.6/fade0.36 | Max angle from same-time native | Max 2m tip separation |
| --- | ---: | ---: |
| Old pose-only C0 |0.169544921rad ≈9.714° @B0.28|0.471501959m|
| Constant prediction |0.627660543rad ≈35.962° @C0.341667|1.653225953m|
| Taper1 |0.518916577rad ≈29.732° @C0.337500|1.378736832m|
| Taper3 |0.399327136rad ≈22.880° @C0.333333|1.072042537m|

Taper3 reduces these sampled rapid maxima versus constant, while oldC0 remains closer to this native reference. OldC0's smaller geometric discrepancy does not resolve its already recorded cut velocity mismatch. This audit does not choose a preferred motion/policy or infer visual acceptance from one metric.

All-profile maxima are **identical across four variants**: angle1.045922709rad (~59.927°), socket0.559158834m and 2m tip2.548688721m at the common carried cut B0.72, phase0/fade0.12/A0.54. The common captured outgoing pose versus freshly restarted native dominates this maximum; this is not an aim/fire failure. No all-profile maximum reduction is claimed.

At rapid0.3375, taper3 is0.282110467m from **native**, angle22.648663° and tip1.058243587m. The old ST61 value0.170307878m at the same time compared with **oldC0**, a different baseline. At rapid0.36, taper3-to-native socket0.147192692m/angle12.472156°/tip0.577965612m. Do not label any of these as the rendered constant/taper3 panel gap.

Outside each variant's own bridge, actual/native socket, direction angle and tip differences are exactly0 in this dataset. They are also0 at active native aim/fire and throughout every effective flash sample; native aim0.13/fire0.18 occur after bridge0.12. Max direction norm residual is2.221e−16. A bridge can still expose a substantial preaim sweep; no natural-motion, continuous aim/contact/collision, art or G1 acceptance follows.

## Artifacts and reproduction

`aim-reference-scenarios.json` pins frozen61 helper/recipe/audit, all source helper dependencies, character, VFX and events. Audit records17 protected files including five runtime GLBs, source default TRS and track hashes before/after. `aim-reference-trace.csv.gz` retains actual/native positions/directions/tips, all three metrics, raw ArmR/ForearmR quaternions, selection/clocks/weights, phase/flash/exact-event metadata and configured variant. `trace-schema.json` documents units and reference semantics. The ledger retains scheduled versus suppressed fire and effective flash windows.

```sh
node run-aim-reference-study.mjs /path/to/repo /external/output
node verify-study.mjs /path/to/repo /fresh/external/scratch
sha256sum --check SHA256SUMS
```

Requires installed Node24 / Three r170, no installs. External output guards reject repository/root destinations, ancestry symlinks, file symlinks/dangling links/hardlinks, and changed local recipe/helper before imports/writes to output files. `verification.json` records two byte-exact reproductions and11 rejection controls (12 checks total). The source GLB, frozen helper files, old QA, runtime and G1 are unchanged. Only manifest-listed12 files belong to the package; `.scratch` and logs are excluded. Fresh guide render and independent raw/media review are separate parent deliverables. No provider, generation, balance, credit, purchase or external message action was performed.
