# Unit-K finite Shoot retrigger comparison

**DRAFT / REVIEW ONLY.** A bounded comparison of two right-arm Shoot requests while the retimed Fall→Land base continues. It does not edit/export a model, change game code/physics, call a provider, dispatch gameplay effects, or accept either policy, art, contact or G1.

The model is the unchanged eleven-clip Land plant GLB, SHA `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`. The helper injects and reuses the existing ST-22-56 Shoot overlay factory SHA `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503` and ST-22-55 clock API SHA `3adbaca3022cf94bf50cdd808cf386ea5f65f0b0d150380e0c0664a5f81b1904`. It does not copy their curve, mask or clock implementation.

## Scheduling and observed tradeoffs

The actual packed Shoot duration is `0.6000000238418579 s`; the inherited quintic overlay fades in0.06s/out0.08s. Only `ArmR.quaternion` and `ForearmR.quaternion` receive Shoot. All other bindings follow the continuously advancing retimed base at global elapsed time.

| Policy | Start of each request | Consequence in the default A@0.24/B@0.44 review |
| --- | --- | --- |
| `restart` | Immediately at request time; previous effective end is clipped to the replacement | A fires0.42s but its flash ends at0.44s; B fires0.62s. Arm pose is cut to beta0 at replacement. |
| `queue` | `max(request time, previous nominal end)` | B starts0.840000023842s and fires1.020000023842s, adding0.400000023842s request latency. Both full clips/flash windows are preserved. |

At a shared timestamp, **replacement is processed before fire evaluation**. A fire is scheduled only when its global fire time is strictly less than its effective end. Thus A@0.24/B@0.42 and A@0.54/B@0.72 suppress A's fire under `restart`. Suppressed entries remain in the ledger, including their nominal times and reason; they are not silently dropped. The queue is a finite review schedule, capped at eight requests by the recipe. No live producer, infinite backlog, weapon rate/cooldown or policy recommendation is introduced.

Requests must have finite sorted nonnegative times and stable nonempty string IDs. An exact duplicate ID/time is deduplicated; a reused ID with a conflicting time is rejected. Different IDs at the same timestamp retain input order; the last request wins under `restart`. Unsorted/invalid data and overflow are rejected. Maximum request count applies to the supplied list before deduplication.

## Frozen recipe and API

`retrigger-scenarios.json` SHA `0a3e211eb3f4928b97686b19bc31e2b431c39777154ca777d727d28b59a3779a` defines **16 profiles**: base phases0/0.6 × fade0.12/0.36 × request pairs[0.24,0.44]/[0.54,0.72] × two policies. Base retiming and quintic envelope remain unchanged. All times below are relative to the base fade start.

`retrigger-review-player.mjs` SHA `77a7265cd3e1502e05001e903b5d364f01af7e74dfda6b65243fcbd69af024ef` is a pure ES module with no Node, filesystem, network or renderer imports:

```js
import { planRetriggers, eventsBetween, createRetriggerReviewPlayer } from './retrigger-review-player.mjs';
const requests = [{ id: 'A', time: 0.24 }, { id: 'B', time: 0.44 }];
const plan = planRetriggers(requests, actualShootDuration, 'restart');
const scheduledFires = eventsBetween(plan, 0.40, 0.44); // pure half-open (a,b]
const player = createRetriggerReviewPlayer(THREE, gltf, {
  requests, policy: 'restart', sourcePhaseSeconds: 0.6, fadeSeconds: 0.36,
}, { createShootOverlayPlayer, clockAPI, cloneSkeleton: SkeletonUtils.clone });
scene.add(player.rootGroup); // .root and .group alias the same Group
const receipt = player.sample(0.44); // seek only, no event dispatch/cursor update
const actor = player.getActiveActor();
player.resetIncremental(); // starts coordinator cursor at0
const step = player.advance(0.50); // step.events contains each scheduled fire in (0,0.50]
player.dispose();
```

The factory clones the **unchanged original scene** once for the base and once per request. Each shot actor uses the injected single-shot factory with its planned global trigger. No trigger rebasing or helper reconstruction occurs on selection. Only the selected actor is visible; inactive/finished intervals select the base clone. `advance` partitions events exactly once and seeks the selected rig at absolute global time; it is not a new native incremental mixer or runtime allocation architecture. Repeated `sample`/`eventsBetween` calls have no event-dispatch side effects. Seeking does not change the independent `advance` cursor.

`actors` exposes `{id,kind,root,scene,gltf,player,plan,request}`; base ID is `null`, shot IDs are request IDs. `.baseActor`, `.getActiveActor()`, `.plan`, `.shootDuration`, `.plantElapsedSeconds`, `.targetEndElapsedSeconds` and `.endElapsedSeconds` are available. Receipt includes the underlying helper fields plus `policy`, `activeId`/`activeRequestId`, `pendingIds`, `plan`, `activePlan`, shot clocks/weights, nominal/effective fire/flash bounds and complete scheduled/suppressed `fireLedger`. `helper` and `nominalFlashVisible` retain inherited nominal metadata. Top-level `flashVisible`/`fxTime` obey the effective schedule; canceled windows are clipped.

### Parent VFX/media contract

Construct **all actors first**, then attach fitted VFX independently under each actor's animated `Muzzle`. The old factory captures default transforms during construction; attaching earlier would put effect nodes in those defaults. Use `getActiveActor()` rather than `rootGroup.getObjectByName('Muzzle')`, which could select a hidden clone. Gate each effect by the actor's selection and the actual receipt `flashVisible`. The pinned VFX SHA is `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f`; the event JSON SHA is `594545414c637d519d3d9433531d010c154fae48f8772373e20718fdc54abbaf`. The source fit wrapper maps effect+Z to Muzzle local+Y; parent media retains offset `[0,0.002,0]` and evaluates socket transforms in the current animated pose. VFX is review-only, with no projectiles/damage/audio effects.

## Worker diagnostic results

`retrigger-audit.json` records **52 bounded implementation checks**, five planner fixture groups, **7,064 dense scalar rows** and **6,664 coordinator advance/seek samples**. Dense foot/bone measurements use240Hz plus event neighborhoods; protected skin is measured at listed exact events. Skin handoff measurements compare the outgoing continuation and newly selected rig at the **same global timestamp**.

- All16 profiles preserve protected bone matrices, all600 rigid-foot vertices and the6,216 event-sampled protected skinned vertices with measured gap0 to the concurrently running base.
- Setup/end return and serialized queue handoff skin gaps are0. Restart handoff skin displacement reaches **0.590110280284m** in the finite grid; the default preview is0.585324684566m. Immediate retrigger therefore carries a visible arm cut despite preserving the protected body/feet.
- Minimum sampled footY is about−0.000000218252m, inside the inherited−0.1mm technical allowance. This is a finite fixed-root floor check, not world support/collision proof.
- Coordinator advance/seek skin gap is0, and all expected event IDs appear once across tested partitions. Pure planner fixtures cover exact fire ties, equal-time IDs, duplicate/conflicting/unsorted input, finite bounds, nonoverlap identity and half-open intervals.
- Original imported scene TRS and animation track arrays remain unchanged, as do the source GLB, injected helper files, event JSON, VFX and all five runtime GLB hashes.

Neither these comparisons nor the inherited quintic endpoints prove world-space C1, natural aim, self-intersection clearance, continuous contact, arbitrary request streams or acceptable gameplay latency. Existing base retiming delays plant/end for long fades; this study keeps that tradeoff. Parent paired media and independent review are separate evidence.

## Reproduction

Requires Node24 and this repository's installed Three r170; no install, network, provider, Blender or Python is required. Keep the package scripts/helper/recipe together anywhere. Outputs must be external to the repository; filesystem root, directory ancestry symlinks, output symlinks/dangling links and output hardlinks are rejected before output-file writes.

```sh
node run-retrigger-study.mjs /path/to/repo /path/to/external-output
node verify-study.mjs /path/to/repo /path/to/fresh-external-verification
gzip -dc retrigger-metrics.csv.gz > /path/to/external-metrics.csv
sha256sum -c SHA256SUMS
```

The gzip archive is deterministic; `traceArchive` records compressed/raw byte counts and SHA values. No scalar rows are dropped for compression. The verifier reproduces the complete audit/events/gzip byte-for-byte twice and exercises eleven pre-write rejections, including modified frozen helper/recipe, while rechecking all protected input hashes. Verification output scratch must be fresh.
