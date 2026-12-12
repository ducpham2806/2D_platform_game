# Unit-K · review-session cancellation, reset and disposal

**DRAFT / REVIEW ONLY — ST-22-63.** This bounded session owns a frozen ST62/ST61-p3 review episode, a separate live Fall→Land base and fitted Muzzle VFX. It adds lifecycle operations; it does not change source motion, create a model/rig/clip, integrate a game controller or approve G1.

## State and event contract

The session starts `active`, generation1, clock0. Only monotonic finite nonnegative time is supported; there is no seek/sample API.

- `advance(dt, expectedGeneration?)` moves the current clock and emits scheduled fire events in `(previous, next]`, each tagged with the current generation. A zero step emits nothing.
- `cancelAt(t, expectedGeneration?)` accepts `t >= currentTime`. It emits pending scheduled fires strictly inside `(previous, t)`, then releases the entire episode/native/FX ownership and shows the separate live base at **the same clock**. A fire exactly at cancellation is suppressed. If a preceding `advance` already delivered that exact fire, cancellation does not undo it. Both call orders are separate fixtures.
- A cancelled session can advance its base but has no Shoot, carry snapshots, native-reference episode, pending fire notifications or visible FX. Repeating `cancelAt(currentTime)` has no extra event or ownership change.
- `reset(expectedGeneration?)` releases all old base/episode/FX resources, increments generation, rebuilds fresh clones/mixers/captures and restarts at clock0 with no delivered events. Old expected-generation tokens are rejected before mutation.
- `dispose()` is terminal and idempotent. It stops/uncaches owned mixers, detaches mounts/cloned roots and clears the persistent session root. Further advance/cancel/reset calls throw; `inspect` and repeated dispose remain available for diagnostics.

Cancellation is an **explicit hard cut to the live base**. It can jump pose and does not claim C0, natural movement, a gameplay cancellation rule or a preferred transition window. The measured maximum Muzzle jump is0.564617899800m at default cancellation during flash, global0.653333333333s. This is a documented discontinuity, not a technical continuity pass.

## API and rendering

```js
const session = createLifecycleReviewSession(THREE, gltf, fitGltf, scenario, deps);
scene.add(session.rootGroup);
let receipt = session.advance(.535);
receipt = session.cancelAt(.535);
receipt = session.reset();       // generation2, local clock0
receipt = session.dispose();     // terminal, no visible actor
```

Inject `createAimReferenceReviewPlayer` plus its frozen dependencies: `createTaperedVelocityCarryReviewPlayer`, `createVelocityCarryReviewPlayer`, `createPoseCarryReviewPlayer`, `createRetriggerReviewPlayer`, `createShootOverlayPlayer`, `clockAPI`, `velocityMathAPI`, and `cloneSkeleton`. All source actors and recursive captures are constructed **before** VFX attachments. Source mount rotation/scale is retained with local+Y2mm fitted offset; each draw resets/hides all effects and enables only the selected actor's effective flash.

The persistent `rootGroup` survives reset. `getActiveActor()` returns the selected candidate actor, the separate cancelled-base actor or null after disposal. Active candidate actors expose `scene/root`, `muzzle/mount/fx/fxMixer/fxDefaults`; the cancelled base has no effect mount. `actors` lists the separate base plus current candidate actors while live. The hidden native-reference rig is not rendered.

`inspect()` returns a fresh plain receipt with no events: `state`, `generation`, `timeSeconds/elapsedFromFade`, frozen `activeReceipt` (null after cancellation), `baseReceipt`, selected marker/raw-local-quaternion snapshot, `flashVisible`, source-fitted `fx`, `resources`, `lastCleanup` and `lastCancellation`. Returned operation receipts additionally contain only events delivered by that operation. Markers are Muzzle/Pelvis/FootL/FootR in metres; ArmR/ForearmR quaternions retain source norms.

`getOwnedResources()` exposes current mixer/cloned-root/mount references for independent review instrumentation. It is a diagnostic reference API, not an encapsulated runtime resource manager. Plain `resources` counters include mixer action/binding totals and in-use counts, root children and visible actors/mounts. `lastCleanup.parts` retains **numbers and booleans only**, including before/after mixer statistics and detach results; it does not retain retired objects. Actual old object references are separately retained by the test harness to verify cleanup.

## Ownership and construction failures

Owned mixers are stopped and `uncacheRoot` is called; old mounts have their fitted default TRS restored, are hidden and detached. Cloned roots are detached. Shared source geometry/material/texture is **not disposed**. This establishes finite ownership/cache cleanup, not GPU memory release, garbage-collection completion, allocation budgets or performance readiness.

Private tracked Three r170 constructors and clone wrappers collect resources even when a frozen factory throws before returning its player. Construction failures in base factory, episode factory, FX mixer creation, missing FX node and reset factory are injected. All captured mixers end with zero action/binding caches and all captured clones are detached. A failed reset terminates the session with an empty root rather than leaving a partial active episode. Source inputs/default TRS/tracks remain unchanged.

## Finite verification

Worker audit: **33 checks,25 fixtures,632 trace rows,64 delivered-event rows**. Default A0.24/B0.44 and rapid A0.24/B0.28/C0.32 use phase0.6/fade0.36, frozen p3 bridge0.12. Coverage includes unchanged active motion; cancel before first request, during carry, at fire±1/1920s, during flash and after end; both exact-fire call orders; repeated cancel/zero step; active/cancelled reset, pending-fire reset, stale-generation/invalid-time atomic rejection, terminal/repeated disposal,20 reset epochs and five construction-failure paths.

Active character receipts/markers/raw local quaternions match a separate frozen ST62 control exactly in these samples. Cancelled-base markers match a separate same-time frozen ST55 base exactly. Retained old references verify733 retired mixers,224 mounts and509 cloned roots. Rapid live ownership is13 mixers, cancellation leaves1 live base mixer, disposal leaves0; the20-epoch fixture returns to the same13-mixer active configuration. Shared geometry/material disposal event count is0. These are bounded count/cache checks, not a general leak/performance proof or a full game-state cancellation audit.

Recipe pins19 source/helper/recipe/audit/event/VFX/runtime files. Source default TRS and all character/effect track arrays are checked before/after. The source GLB, frozen helpers, old QA and five runtime GLBs are unchanged. Fresh browser media and independent raw/resource review are separate parent deliverables.

## Artifacts and reproduction

```sh
node run-lifecycle-study.mjs /path/to/repo /external/output
node verify-study.mjs /path/to/repo /fresh/external/scratch
sha256sum --check SHA256SUMS
```

Requires existing Node24/Three r170; no installs. `verification.json` records two byte-identical runs and11 prewrite rejection controls,12 checks total. Root/repository output destinations, ancestry symlinks, output symlinks/dangling links/hardlinks and changed local helper/recipe are rejected before output-file writes.

`lifecycle-trace.csv.gz` retains each operation's state/time/generation, selected markers/raw quaternions, delivered events, live/released counts and cleanup/cancel discontinuity data. Its ordered header and units are in the audit. `lifecycle-events.csv` contains delivered fires, not nominal/suppressed future fires. `lifecycle-operations.json` retains exact method arguments, expected-generation/error metadata and returned events; nonfinite test arguments use `argument:null` plus `argumentSpecial:"Infinity"`, which a replay must decode before calling the API. Ordinary numeric arguments stay numbers. Dense operations use repeated1/120s increments and preserve their actual floating-point accumulated clocks.

Only12 manifest-listed files belong to this package. `.scratch` and logs are excluded. No provider/generation/balance/credit/purchase, runtime/controller, projectile/audio/damage, art/aim/contact/C1/C2 or G1 acceptance is included.
