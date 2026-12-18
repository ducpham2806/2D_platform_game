# Unit-K · finite velocity-aware Shoot carry candidate

**DRAFT / REVIEW ONLY.** This package adds a local-quaternion review adapter on the unchanged source model. It compares hard restart, the frozen ST-22-58 pose-only carry, and a new constant-angular-velocity prediction blended into the live incoming native pose. Worker checks pass within the listed finite samples; this is not general C1, natural-motion, contact, gameplay, runtime architecture or G1 acceptance.

## Algorithm and fixed inputs

The new factory injects the frozen ST-22-58 pose-carry factory for cloned actor creation and positive-overlap topology. Its untouched ST-22-57 coordinator still owns the restart plan, selected rig, global Fall/Land/Shoot clocks and event ledger. Hard/pose-only controls delegate ST-22-58 directly. The candidate samples the coordinator's native rig before applying its own post-mixer correction; it does not accidentally layer the old C0 correction twice.

At an enabled replacement timestamp `s`, it captures outgoing **already corrected** ArmR/ForearmR local quaternions at `s`, `s-h`, `s-2h`. The finite spatial angular estimate in the joint's parent frame comes from the frozen ST-22-59 `angularOneSided` metric, using normalized diagnostic copies only. Requested `h=1/15360s`; effective `h=min(requested h, outgoing age/4)` stays within the preceding visible request interval. Nonpositive, nonfinite, overly coarse capture steps and collapsed double timestamps are rejected. Same-time zero intervals, first/gap/end-tie behavior reuse the inherited topology.

For elapsed `tau=t-s`, the predicted pose is `Exp(omega*tau) * capturedRawQuaternion`, with the unit delta **left multiplied**. The prediction preserves the captured raw quaternion norm. The output slerps that prediction toward the incoming native live quaternion using the injected quintic envelope. Exact start copies the captured raw quaternion; at or after bridge end it leaves the native pose untouched. Only the two masked rotations change; no source pose is normalized and no curve, clock, planner or mask implementation is copied.

Bridge durations are0.06/0.12s, ending no later than source aim start0.13s and fire0.18s. No arbitrary angular-velocity clamp or damping variant is added. Constant prediction can change the motion arc substantially, especially during rapid requests; the measured tradeoff below is retained. Finite capture, original non-unit float quaternions and native sampler knots prevent a universal C1 claim.

| Frozen input | SHA-256 |
| --- | --- |
| New helper | 28809d49f3bf460016dd7b41c57015926e1b405e502da362d0463b022c56f1d7 |
| New recipe | 038fa1971d5177bfe53a8f02ce630362630b8af80a4add961bb67f43feb0eb2e |
| Land-Plant GLB | c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971 |
| ST58 pose-carry factory | 3d47d490bf9af0d9692873b10a3e9fd64e16895cfc941ffc5c593dae845bbd50 |
| ST59 metric module | aca768afa4959e48e713846d0f9242bc6dce506dc22c144de1dcb4d5ad135668 |

The recipe pins the inherited coordinator, overlay, clock, event and fitted VFX hashes as well. Source arrays/default TRS and all five runtime GLBs are checked before/after; no model is exported or changed.

## API and parent preview contract

```js
const player = createVelocityCarryReviewPlayer(THREE, gltf, {
  carryMode: 'velocity-carry', bridgeDurationSeconds: 0.12,
  captureStepSeconds: 1 / 15360,
  requests: [{ id: 'A', time: 0.24 }, { id: 'B', time: 0.44 }],
}, { createPoseCarryReviewPlayer, createRetriggerReviewPlayer,
     createShootOverlayPlayer, clockAPI, velocityMathAPI, cloneSkeleton });
scene.add(player.rootGroup);
const receipt = player.sample(0.44);
const actor = player.getActiveActor();
```

Return values retain `actors`, `baseActor`, `rootGroup`, `getActiveActor`, `plan`, durations, `eventsBetween`, `sample`, `resetIncremental`, `advance` and `dispose`. Candidate `bridgeRecords` expose source ID/topology, `capturedLocalQuaternions`, two `outgoingAngularVelocities`, requested/effective capture step, the three sample times, and hypothetical unweighted `predictedAtEndRadians`. Quaternion/omega arrays are ordered **ArmR then ForearmR**. Receipts distinguish `carryMode`, native beta, carry alpha/weight, own `activeBridge`, outgoing omega and current predicted rotation angles. Controls retain the frozen source records and null omega. Candidate `sampleActorContinuation` samples its own corrected outgoing branch, not the old pose-only carry; it does not move the independent advance cursor or selected visibility.

Create every rig and every recursive snapshot before attaching any VFX. Then attach fitted MuzzleBurst independently under each actor's `Muzzle`, and select the socket via `getActiveActor()` rather than duplicate-name lookup on the multi-rig root. Reset/hide all mounts each frame and gate the selected effect with the inherited **effective** `flashVisible`. A hidden outgoing continuation may expose nominal flash metadata; the trace labels that `continuation-nominal`, not a live effect. No game effect, damage, audio or projectile dispatch is added.

The preview recipe has `default` A0.24/B0.44 and `rapid` A0.24/B0.28/C0.32 cases, with pose-only/candidate paired modes, phase0.6/fade0.36/bridge0.12. Parent 3D media and independent raw/media review are separate evidence.

## Worker finite results

The CLI passes **120 checks**, covering55 profiles:40 grid profiles (8 hard +16 pose-only +16 velocity-aware) and15 edge fixtures (rapid/equal/fire-tie/gap/end-tie ×3 modes). There are90 sampled seams:52 cuts and38 surviving bridge ends. The7h stencil audit produces **7,560 pose rows and7,560 metric rows**, each split3,780 actual-adapter +3,780 base controls, plus116 event rows. Old/new anchors remain separate: hard positional jump divided by h is never called physical velocity. World marker velocities usem/s; local spatial angular velocities userad/s. Boundary crossings and nearest key/boundary **distances** remain explicit, including inactive-weight clip keys.

| Candidate, bridge0.12s, finest h1/15360s | Same-time Muzzle jump | Muzzle branch velocity gap |
| --- | ---: | ---: |
| Default B0.44 | 0m | 2.735612e−5m/s |
| Rapid B0.28 | 0m | 6.634054e−6m/s |
| Rapid C0.32 | 0m | 1.931988e−5m/s |

The old pose-only controls retain approximately0.307300m/s default and8.289872/1.735171m/s rapid gaps. The candidate improves those finite measurements without added request delay. It does not assert exact derivative continuity for arbitrary h, data, request streams or world trajectories.

Integrity checks add **18,809 dense samples** of11 protected joint matrices, plus selected event comparisons of6,216 protected skin vertices and600 rigid-foot vertices. Protected body/feet, selected full-skin carry cut and native return at bridge end/aim/fire have measured gap0. Hard control skin jump reaches0.590110m/Muzzle0.559159m and is retained as a negative diagnostic. Dense matrix sampling and event-only skin coverage are distinct; neither proves continuous collision/support or all-skin velocity.

**Motion-arc tradeoff:** maximum sampled candidate Muzzle deviation from the old C0 control is **0.345121m**, at rapid global0.35s with C active. Across ordinary grid profiles it reaches about0.010145m. Maximum hypothetical unweighted end prediction is1.736580rad; sampled prediction/native quaternion dot stays≥0.912767. These numbers are not art approval or proof of no continuous hemisphere/clearance issues. Rapid visual review is particularly important.

Original aim/fire marker and selected full-skin native identity, frozen restart ledger, source clocks and source/track/default/runtime hashes remain unchanged. Adaptive sub-step capture and invalid/too-close timestamp cases are explicit checks. Coordinator advance still uses absolute sampling, not a new native incremental mixer or production allocation/dispatch architecture.

## Trace and reproduction

`velocity-carry-poses.csv.gz` retains raw local quaternions, current markers, native/carry clocks and weights, selected/continuation identity, flash semantics, capture step/omega and predicted angles. `velocity-carry-metrics.csv.gz` retains per seam/h/entity branch vectors, gaps, old/new jumps, units and boundary flags. `velocity-carry-audit.json` stores profile topology, own snapshots, integrity summaries/witnesses, source hashes and raw/gzip archive hashes. No full-skin velocity is measured.

Requires Node24 and installed Three r170 from the supplied repository. Keep package files together. Outputs must be outside the game repository; filesystem root, directory-ancestry symlinks, output symlinks/dangling links and output hardlinks are rejected before output-file writes. Recipe/helper hashes are verified before importing the helper. The verifier performs two byte-exact diagnostic runs and11 prewrite/changed-input controls (12 checks total).

```sh
node run-velocity-carry-study.mjs /path/to/repo /path/to/external-output
node verify-study.mjs /path/to/repo /path/to/fresh-external-verification
gzip -dc velocity-carry-metrics.csv.gz > /path/to/external-metrics.csv
sha256sum --check SHA256SUMS
```

No dependencies were installed, provider called, credit purchased, runtime/physics edited or G1 state accepted. This is a reversible asset review candidate, with numerical and visual limitations preserved.
