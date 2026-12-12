# Unit-K · finite local pose carry at Shoot retrigger

**DRAFT / REVIEW ONLY.** This package compares an immediate hard restart with carrying the current right-arm pose into the next Shoot. It reuses the frozen ST-22-57 restart coordinator, ST-22-56 masked Shoot helper and ST-22-55 base clock. It does not change a source model, game code, physics, fire schedule, provider job or G1 state.

## Pose rule and limits

At a replacement time `s`, the candidate samples the outgoing actor at the **same global time** and captures its already corrected local `ArmR` and `ForearmR` quaternions. During the next short carry window, it slerps from those frozen local values into the new actor's continuously sampled native quaternions, using the injected quintic clock envelope. At `s`, it copies the old raw quaternion values exactly, preserving source float norms; at and after the carry end it makes no correction. Positions, scales and all other bindings remain the original retimed base/Shoot result.

This is a post-mixer pose layer over two local quaternions. The original helper's `overlayWeight`/`nativeOverlayWeight` is still its native Shoot beta; `bridgeAlpha` and `bridgeWeight` describe the separate carry layer. They are not one normalized set of AnimationMixer weights for the complete skeleton.

- The recipe tests carry durations **0.06 and0.12 s**, ending before the source aim window starts at0.13 s and the fire time0.18 s. The generic API rejects nonfinite/nonpositive durations, duration beyond aim start, or aim start beyond fire. Native aim/fire/flash poses and restart event times are retained.
- Rapid retriggers capture the **currently corrected outgoing pose recursively**. They do not fall back to the raw previous shot pose midway through its carry.
- Different IDs at one timestamp retain the frozen coordinator's stable ordering. Zero-effective-length intermediate requests never become outgoing pose sources. With no active outgoing shot, including a first request, a gap, or an exact prior nominal end, no carry is applied.
- Suppressed/cancelled events and effective flash windows retain the ST-22-57 replacement-before-fire policy. Pose carry does not keep an old flash alive or add a queued request delay.

The technical goal is **finite-sampled C0 pose continuity at the replacement only**. Freezing the outgoing local pose contribution may change velocity immediately; a quintic blend alone is not proof of C1, natural aim, self-intersection clearance, world contact or an acceptable weapon cadence. This remains a finite cloned-rig review adapter, not a runtime allocation/performance architecture or full-state cancellation solution.

## Frozen inputs and API

| Input | SHA-256 |
| --- | --- |
| Land-Plant source model | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| ST-22-57 coordinator | `77a7265cd3e1502e05001e903b5d364f01af7e74dfda6b65243fcbd69af024ef` |
| ST-22-56 overlay | `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503` |
| ST-22-55 clock | `3adbaca3022cf94bf50cdd808cf386ea5f65f0b0d150380e0c0664a5f81b1904` |
| New pose-carry helper | `3d47d490bf9af0d9692873b10a3e9fd64e16895cfc941ffc5c593dae845bbd50` |
| New recipe | `3b7261a17112c9591b3581b3c18c39f20b32d23ceb142bf24a177b5725fe0c2c` |

```js
const player = createPoseCarryReviewPlayer(THREE, originalGltf, {
  bridgeMode: 'pose-carry', // or 'hard-restart' control
  bridgeDurationSeconds: 0.12,
  aimWindowStartSeconds: 0.13,
  fireTimeSeconds: 0.18,
  requests: [{ id: 'A', time: 0.24 }, { id: 'B', time: 0.44 }],
  sourcePhaseSeconds: 0.6,
  fadeSeconds: 0.36,
}, { createRetriggerReviewPlayer, createShootOverlayPlayer, clockAPI, cloneSkeleton });
scene.add(player.rootGroup);
const receipt = player.sample(0.44);
const actor = player.getActiveActor();
```

The factory completes **all inherited actor creation and all outgoing pose snapshots before returning**. Attach per-actor VFX only afterwards. Use `getActiveActor().scene.getObjectByName('Muzzle')`; a global duplicate-name lookup on the multi-rig group can find a hidden actor's socket. Gate mounts by both selected actor and the inherited effective `flashVisible`. Parent media reuses the existing fitted MuzzleBurst; this package itself dispatches no projectile/damage/audio/effect.

The return value inherits `rootGroup`/`root`/`group`, `actors`, `baseActor`, `plan`, `getActiveActor`, `eventsBetween`, durations, `dispose`, and the coordinator's global-time `sample`/`resetIncremental`/`advance` interface. It adds `bridgeRecords` and `coordinator`. Each record has `id`, `sourceId`, `startSeconds`, `endSeconds`, `durationSeconds`, `enabled`, `reason`, `capturedAtGlobalSeconds` and `capturedLocalQuaternions`, in fixed **ArmR then ForearmR** order. Disabled/no-outgoing records have null snapshots where appropriate.

Receipts extend the coordinator's selected helper/ledger data with `bridgeMode`, `bridgeActive`, `bridgeAlpha`, `bridgeWeight`, `bridgeSourceId`, `activeBridge`, `nativeOverlayWeight`, `poseCarrySpace` and a mode-specific `continuityClaim`. `sampleActorContinuation(id,t)` is a diagnostic that samples an actor's native pose plus its carry at global `t`, even after replacement; it changes neither selected visibility nor the independent `advance` cursor. It supports same-time outgoing/incoming comparisons and is not a game dispatcher.

## Worker results

`run-pose-carry-study.mjs` passes **101 bounded checks** across **24 unique profiles**: base phase0/0.6 × fade0.12/0.36 × request pair[0.24,0.44]/[0.54,0.72], with8 hard controls and16 carry candidates at the two durations. The trace has **9,532 dense rows** at240Hz plus event neighborhoods, and8,932 coordinator advance/seek samples.

- Candidate same-time cut skin and Muzzle gaps are **0** in the tested grid. Hard controls retain the measured diagnostic: worst skin jump0.590110280284m /Muzzle0.559158834056m.
- Protected bone matrices, all600 rigid-foot vertices and the6,216 event-sampled protected vertices follow the concurrent base with measured gap0. Minimum sampled footY is about−0.218252µm, inside the inherited−0.1mm finite floor allowance.
- Native pose identity after carry end and through aim/fire/flash/end has measured full-skin gap0. Requests and event ledgers equal the original restart coordinator; added request latency is0.
- Seven actual adapter fixture groups cover rapid recursive carry, equal timestamps, exact fire tie, non-overlap, exact prior end, empty input and idempotent duplicates. Seek does not move the advance cursor; partitioned advance returns each scheduled event once. Ten invalid mode/duration/aim-fire/mask cases are rejected.
- Imported original TRS and source animation arrays remain unchanged. Model, coordinator, clock, overlay, source event/VFX files and all five runtime GLBs preserve their hashes.

The dense trace measures body/feet and arm/Muzzle data. Protected skin is checked at the listed event boundaries, not every continuous time. Exact zero actual-to-actual comparisons do not imply an independent raw quaternion/FK implementation must be bit-exact; parent/core/media reviews record their numerical precision separately.

## Reproduction and output protection

Requires Node24 and this repository's installed Three r170. No install, network, Blender, provider credit or Python is required. Keep the helper, recipe and scripts together. Outputs must be outside the repository; filesystem root, directory symlink ancestry, output symlinks/dangling links and hardlinks are rejected before output-file writes.

```sh
node run-pose-carry-study.mjs /path/to/repo /path/to/external-output
node verify-study.mjs /path/to/repo /path/to/fresh-external-verification
gzip -dc pose-carry-metrics.csv.gz > /path/to/external-metrics.csv
sha256sum --check SHA256SUMS
```

`pose-carry-audit.json` stores source hashes, bridge snapshots, finite cut metrics, fixture receipts and raw/gzip trace hashes. `pose-carry-events.csv` retains the inherited event ledger per profile. `verify-study.mjs` checks two byte-exact reproductions and11 prewrite/changed-input controls (12 checks total). Parent rendering and independent raw/core/media review are separate evidence; no art/gameplay/G1 acceptance is implied by this Worker package.
