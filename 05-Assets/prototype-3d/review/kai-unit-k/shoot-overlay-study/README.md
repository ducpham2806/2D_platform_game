# Unit-K Shoot overlay during retimed Fall → Land

**DRAFT / REVIEW ONLY.** This adds a pure browser helper and repeatable diagnostics for a **partial-body Shoot interruption**. It does not cancel a complete gameplay state, create/edit a GLB, modify runtime/physics, call a provider, or accept art/contact/gameplay/G1. Source is the pinned eleven-clip Land plant GLB, SHA `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`.

## What is compared

The base Fall→Land transition keeps playing. It uses the unchanged, injected ST-22-55 clock API (`retimed-transition-player.mjs`, SHA `3adbaca3022cf94bf50cdd808cf386ea5f65f0b0d150380e0c0664a5f81b1904`): source Fall repeats unpaused; Land follows its retimed asset clock and clamps. Base envelope is quintic. This package does **not** copy or reimplement that clock policy.

An event triggers Shoot at a chosen base elapsed time. Shoot runs from age0 through its actual packed duration `0.6000000238418579 s`. A separate beta envelope uses quintic fade-in **0.06 s**, full hold, then quintic fade-out **0.08 s**. The source base continues behind the overlay, including at overlay weight1.

- **full-body diagnostic:** all39 Fall/Land tracks get weights `(1−beta) × baseWeight`, and full39-track Shoot gets beta. This intentionally demonstrates replacing the base stance/trajectory.
- **right-arm candidate:** derived base clips retain **37 other tracks** at their original base weights. Only `ArmR.quaternion` and `ForearmR.quaternion` use scaled base weights plus the two corresponding Shoot rotations. Position/scale, torso, left arm and leg bindings continue the base. Extra, duplicate, empty or missing rotation masks are rejected.

Derived runtime clips clone tracks; the imported source animation arrays are not mutated or exported to a new model. Both modes use actual Three.js r170 mixer actions, normal weighted quaternion accumulation, LoopRepeat for Fall and LoopOnce/clamp for Land/Shoot. This is not an additive animation or native state-machine policy.

## Frozen recipe and browser API

`overlay-scenarios.json` SHA `2a0f6f8dcfcb51dda2b5dd7c8eb56837b7d3c9daa793930a7b57cb42b39d6112` tests base phases0/0.4/0.6 × fades0.12/0.36 × Shoot triggers0.06/0.24/0.54, under both overlay modes: **36 profiles**. Default paired preview is base phase0.6/fade0.36/quintic and trigger0.24 s. Base plant/end remain approximately0.51/0.81 s; Shoot ends at0.840000023842 s. These are review timings, not weapon cooldown or gameplay cadence.

`shoot-overlay-player.mjs` SHA `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503` has no Node/filesystem/network imports. Caller supplies the pinned existing clock module:

```js
import { createShootOverlayPlayer } from './shoot-overlay-player.mjs';
// clockAPI supplies blendEnvelope/targetClockSeconds/targetClockSpeed/elapsedForTargetTime from ST-22-55.
const player = createShootOverlayPlayer(THREE, gltf, {
  sourcePhaseSeconds: 0.6, fadeSeconds: 0.36, envelope: 'quintic',
  overlayTriggerSeconds: 0.24, overlayMode: 'right-arm',
}, clockAPI);
player.sample(t); // seconds relative to BASE fade start; negative pre-roll is permitted
player.resetIncremental();
player.advance(dt);
player.dispose();
```

The receipt separates base clocks, shot age/clip clock, beta, per-action weights, requested/interval/effective scales and paused flags. Land/Shot naturally clamp. Incremental updates use integrated clock increments, including intervals crossing the Shoot trigger; seeking uses interval-average scales then reports instantaneous requested/effective scales separately. These metadata are not all synonymous.

## Flash event and Muzzle

The existing ST-22-50 preview-event JSON is pinned by SHA `594545414c637d519d3d9433531d010c154fae48f8772373e20718fdc54abbaf`. Fire age is **0.18 s**, flash interval **[0.18,0.38)**, entirely inside beta1. Global event comparisons use `elapsed >= trigger+fire` and `< trigger+flashEnd`: for trigger0.54, subtracting trigger from0.72 produces0.17999999999999994, so an age-only exact-boundary test would incorrectly miss fire. `fxTime` uses the same absolute event origin. Beta is exactly0 at the absolute trigger/end boundaries.

Parent media reuses fitted VFX SHA `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f`, `Fit_MuzzleMount` cloned **after helper creation**, position `[0,0.002,0]` under the animated `Muzzle`, and its own MuzzleBurst animation. The fit wrapper maps effect +Z to Muzzle local +Y. Attach after player creation so character-default resets do not reset the effect subtree. Socket position/axis/event checks must use current world Muzzle transforms. The base torso can lean, so absolute world +Z aim is observed, not accepted by the old static-Idle aim threshold. No damage/projectile/audio/controller is added.

## Worker measurements and negative controls

`overlay-audit.json` contains **153 implementation checks**, **36 profiles /21,840 dense scalar rows**. Dense comparisons sample480 Hz plus event neighborhoods. All600 rigid-foot vertices are checked at every sampled pose; all **6,216 protected skinned vertices** are checked at the listed exact events only.

- All **18 right-arm profiles** preserve protected non-right-arm world matrices, feet and event-sampled protected skin with measured gap **0** to the concurrently playing base. They meet the finite −0.1 mm floor bound.
- All18 full-body profiles change protected base transforms. Protected foot displacement reaches **272.689 mm**; **15/18** violate the floor bound, worst sampled foot Y about **−16.458405 mm**. Full-body event-sampled protected-skin displacement reaches382.745 mm. These are diagnostic consequences of replacing the stance; no claim is made that every possible whole-body Shoot policy is invalid.
- At overlay setup/end, whole-skin return gap to base is **0**. This does not imply velocity continuity, interrupted-state handling or natural timing.
- Actual incremental/seek comparison covers **20,076 samples**. Maximum rigid-foot difference is about **1.169 nm**, maximum bone-matrix component difference1.393e−9, Muzzle position difference1.197e−15 m, within the explicit1 µm technical pose allowance. Float endpoint/accumulation noise is measured rather than called bit-exact.
- Source imported track data and hashes of model, injected clock helper, Shoot-event JSON, VFX and all five runtime GLBs remain unchanged.

Masked preservation is a finite technical body/foot comparison, not a proof of continuous floor clearance, collision, world support, arbitrary triggers/envelopes, aim, self-intersection, aesthetics or G1. The unchanged base already has retiming latency and faster pre-plant recenter tradeoffs. Quintic beta endpoint properties alone do not establish world-space C1. Parent media and independent review accompany archival.

## Reproduce and inspect the archive

Node24 and the repository's installed Three r170 are required. Keep the helper/recipe/CLI together at any path; the CLI resolves the pinned clock API/events/VFX/model through the supplied repository. No installation, provider, network, Blender or Python is needed for diagnostics.

```sh
node run-overlay-study.mjs /path/to/repo /path/to/external-output
node verify-study.mjs /path/to/repo /path/to/new-external-verification-directory
gzip -dc overlay-metrics.csv.gz > /path/to/external-metrics.csv
```

`overlay-metrics.csv.gz` is deterministic gzip, with decompressed/gzip SHA and byte counts in `traceArchive`; no rows were dropped for compression. `overlay-events.csv` lists global fire/flash/shot/base event times. The nine-case verifier checks two byte-exact audit/gzip/events reproductions and pre-write rejections of repository/root/nested, directory/output-file/dangling symlinks and changed frozen helper/recipe. Output regular-file link counts are guarded, and protected input hashes are checked. Verification scratch must be fresh.

## Archived independent evidence

[ST-22-56 QA](../../../../../04-Dev-Plan/qa/ST-22-56/README.md) links core/raw-data and paired full-body/right-arm media/socket reviews plus byte-exact parent reproduction. Body preservation is a sampled asset constraint; this does not cancel a full state, accept aim/contact/art, or modify runtime/G1.
