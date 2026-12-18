# Unit-K · one-rig integrated-taper3 velocity carry · ST-22-70

**DRAFT / REVIEW ONLY. Candidate execution checks PASS; motion/art/G1 are not accepted.** This is a separate fork of the frozen ST67 two-quaternion pose-carry helper. It estimates the outgoing authored-time local angular rate at each interruption and applies an integrated taper prediction before blending toward the current native target. Source GLBs, frozen67/68/69 and game/runtime stay unchanged.

## Inputs and public interface

The factory `createSingleRigVelocityCarrySession(T, gltf, fitGltf, config, {cloneSkeleton})` keeps the ST67 public interface: `rootGroup`, `triggerShoot`, `triggerBurst`, `advance`, `reset`, `dispose`, `inspect` and `getOwnedResources`. It owns one cloned character hierarchy/mixer, three derived actions37/2/2tracks, and one fittedFX hierarchy/mixer. Only ArmR/ForearmR local quaternion output is overridden. No character clone, mixer or action is created per trigger; no trigger history is retained inside the helper.

The renderer can load the helper directly in a browser: it has no Node imports. The frozen ST56 pure envelope formula is copied into this portable helper, preserving exact fade-window validation/clamping and quintic math. The CLI pins the original source envelope as provenance and fresh-shot parity checks verify native behaviour. `single-rig-velocity-carry-scenarios.json` adds data-owned `velocitySampleSeconds=1/15360`, `velocityBoundaryEpsilonSeconds=1e-12`, `velocityMethod=integrated-taper3`, `velocityTimeSemantics=AUTHORED_UNPAUSED_TIME` and the explicit trajectory grid.

`inspect().velocity` is copied diagnostic metadata: method, time semantics, requested/effective step, finite-left/fallback mode, captured spatial-parent angular vectors, current sampler component residual and four source interpolants. Arrays and nested estimate metadata are copied; inspection performs no interpolation, ticks or matrix updates. Reset clears captured velocity/estimate/error while retaining the four reusable interpolants, roots, mixers and global clocks. Dispose clears the interpolants/velocity state and stops/uncaches/detaches owned resources, preserving shared geometry/materials.

| Frozen input | SHA-256 |
| --- | --- |
| ST67 helper | `c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae` |
| ST67 recipe | `b4df65d292e9984aaf5df665ffa8e31c6715983acf63b66a70459ca8ec4d06f6` |
| Character GLB | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| Fitted FX GLB | `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f` |
| ST56 envelope | `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503` |
| Frozen69 diagnostic recipe | `4133e71963c11e3cf95f330653e40f430273779edf0940fdfa71ba08c470fe24` |
| Frozen69 pure diagnostic math | `aca768afa4959e48e713846d0f9242bc6dce506dc22c144de1dcb4d5ad135668` |
| Candidate helper | `92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31` |
| Candidate recipe | `5950932064cfc0229964d5cf761d8369fecd3879337d021ff8b4eaafba014021` |

## Rate sampling and prediction

Four source quaternion interpolants (Run/Shoot ×2 joints) write to independent Float64 result buffers, matching Three r170 PropertyMixer precision. They read source arrays without changing them. Frozen envelope weights and `Quaternion.slerpFlat` reconstruct the current native mixed target. This avoids Float32 result-buffer quantization in a tiny-step derivative. During an existing bridge, the read-only sampler evaluates that bridge's stored pose/rate and current moving native target; it does not assume native Run velocity or seek the actual mixer. Its current predicted output agrees with actual displayed output within2.78e-17 component residual in the retained profiles.

Outgoing angular velocity is spatial in each joint's parent frame. Normalized temporary quaternion copies define `r(t)=2*log(q(t)*inverse(q_actual_anchor))`, shortest hemisphere. The second-order left estimate is `(-4*r(-h)+r(-2h))/(2*h)`.

The read-only sampler also reconstructs the **last completed bridge** when a negative offset falls inside that retained bridge. It uses the already-held captured pose/rate and source shot age, with no extra history or mixer. Thus a retrigger exactly at T or T+1e-8 samples the actual historical finite-left branch rather than silently extending the native post-bridge continuation backward. Metadata records `stencilUsesCompletedBridge` and a `*-through-completed-bridge` mode. Two fixtures extend the existing capture-boundary category. This fixes a finite-stencil bookkeeping mismatch, not a C1 theorem; current active-scene poses and the original ten-profile metrics remain unchanged.

The effective h is the smaller of the configured step and half the elapsed time since the current regime began. Thus a positive small-age stencil stays inside the current displayed branch. Exact/near-start existing bridges reuse their stored outgoing rate; they do not sample a nonexistent negative-age bridge. A fresh shot at/near age0 samples native Run continuation. Numerically unrepresentable steps reuse the stored bridge rate or native Run continuation. One fixture includes `Number.MIN_VALUE` and a small positive adaptive step; all metadata/rates remain finite. Constructor validation rejects unusably tiny configured steps before acquiring owned resources.

Pause freezes authored character/carry time while FX advances, as in ST67. The retained angular rate is an **authored unpaused-time** rate, not a wall-time derivative forced to zero during pause. An explicit Shoot during pause captures that authored continuation; the new bridge holds until character time resumes. This is a review helper convention, not a gameplay firing/cancellation decision.

For bridge time t, duration T=0.12 and u=t/T:

```text
θ(t) = T*(1-(1-u)^4)/4
     = t*(1 - 1.5*u + u*u - .25*u*u*u)
qpred(t) = ExpSO3(omega*θ(t)) * qcaptured
qdisplay(t) = slerp(qpred(t), qnative_current(t), quintic(u))
```

The expanded θ form avoids cancellation at tiny u. Left multiplication matches spatial-parent angular vectors. At t0, the actual captured quaternion is copied unchanged. The prediction rate tapers with θ'=(1-u)^3; at T the native target is used. Quintic/taper endpoints alone are not a proof of global C1/C2: source keys/wraps/fades, finite estimator error and numerical boundaries still matter.

The estimator step equals the finest retained ST69 diagnostic step. Therefore agreement at that step partly reflects a shared finite-left stencil. It must not be reported as an analytic derivative match, zero limiting mismatch or C1 proof. Independent holdout steps/analytic endpoint checks are separate evidence. Fixed-estimator bias can remain at finer holdout steps, and a smaller diagnostic h need not reduce the mismatch monotonically. No h→0 or C1 inference is justified by the matching-step reductions.

## Paired comparison and outputs

`run-velocity-carry-study.mjs REPO EXTERNAL_OUTPUT` forks the frozen69 diagnostic methodology for **both** frozen67/control and candidate70. It reads the frozen69 recipe/math from the repo and retains the same10profiles,23trigger receipts,19measured seams,4h and76six-slot stencils per variant. The control's metric gzip bytes match the frozen69 committed metric bytes exactly; no old ST69 candidate values are imported as new measurements.

Six slots remain `minus2`, `minus1`, `old-anchor`, `new-anchor`, `plus1`, `plus2`. Before/after anchors stay separate; a pose jump is never divided by h and called velocity. Markers Muzzle/Pelvis/FootL/FootR use world m/s; ArmR/ForearmR use local spatial-parent rad/s on normalized diagnostic copies. Same-time internal cuts without a positive visible branch are skipped, their receipts retained; only surviving bridge ends are sampled. Stencils cannot cross another explicit command. Source Float32 key unions, exact/near-anchor flags, side-specific crossings and native Run marker left/right/delta vector baselines are retained. Native Run gaps are not subtracted as norms or treated as isolated carry errors.

- `velocity-carry-audit.json`: source pins,25category handoff split (22core here +3verification), paired summaries/h-series, source keys/durations, seam/skipped/trigger ledgers and trajectory summaries. Diagnostic12categories are exercised separately for control/candidate, then10candidate-specific categories.
- `velocity-carry-poses.csv.gz`:912rows, with `variant` plus the frozen69 pose schema and copied `velocity` metadata JSON. Row IDs repeat across variants, so use `(variant,row_id)` as the key.
- `velocity-carry-metrics.csv.gz`:912rows, `variant`, six raw row IDs, jump/left/right/delta vectors/norms, units/spaces, native Run marker branch vectors and boundary flags. Link raw row IDs within the same variant.
- `velocity-carry-trajectories.csv.gz`:131rows over explicit0,.01,…,.12s bridge offsets, shortened at replacement triggers; zero-duration replaced intervals skipped. It records actual/control world XYZ for four markers, pointwise marker deviation, ArmR/ForearmR angular difference and candidate velocity metadata. A boundary at the next trigger is sampled on the current outgoing continuation, not after that next trigger.
- `verification.json`: grouped prewrite path/input guards and a complete second run with all four outputs byte-identical. Gzip timestamps are fixed.

The profile names/times and all key caveats remain those in frozen69. A source Run key can produce an inherited body/Muzzle velocity gap despite protected positions matching native Run. Rapid.38 and the recursive bridge end are examples; their total world gaps cannot be attributed solely to the arm carry. Default's h-series decreases toward0 and is not a nonzero-limit counterexample.

## Finite results and tradeoff

At h=1/15360s, sampled cut pose jumps remain0m:

| Clean witness | Control67 Muzzle gap | Candidate70 Muzzle gap |
| --- | ---: | ---: |
| early cut.20 | 5.659780803m/s | 0.000009799614m/s |
| late cut.72 | 2.886167487m/s | 0.000012424336m/s |
| rapid cut.34 | 6.941105953m/s | 0.000020437148m/s |
| recursive cut.46 | 5.002395276m/s | 0.000027993542m/s |
| default cut.42 | 0.000032161510m/s | 0.000035407884m/s |

Default does not improve at the retained finest step; both finite series decrease toward small values. That case has a nearly stationary outgoing Shoot arm and does not establish a persistent velocity discontinuity. The clean early/rapid/recursive witnesses show large finite reductions, while inherited source-key cases must be read with their native Run baselines.

The changed path costs arc deviation versus frozen67. Max sampled Muzzle deviation over the declared grid is **108.695mm early,54.466mm late,145.577mm rapid,120.148mm recursive**. Default/mid/shifted/run-loop/equal-time deviations are around6.6e-8m. Protected marker position residual against native Run is9.993e-16m per variant, and candidate/control protected trajectory deviation remains at floating-point noise. This is marker evidence, not full-skin/contact/aim acceptance or a continuous maximum bound. No quality threshold is selected from these values.

## Execution, lifecycle and guard scope

22core categories cover paired six-slot math/raw/source protection, fresh native parity, Float64 sampler agreement, same-time/tiny/adaptive and just-completed-bridge historical-left steps, repeated dt0 cache restoration, authored pause with active/expiring FX and paused Shoot, recursive fixed ownership/reset refs/global clocks, invalid-call atomicity, pure/copied reads, constructor faults, stop/uncache/detach/shared-disposal protection and finite clean-witness reductions. Three additional verification categories cover full repeatability/control69 metric parity, repo/root/symlink/dangling/hardlink output guards and tampered recipe/helper/frozen69 pins. The helper continues restoring native quaternions before actual mixer updates, preventing carried output from feeding PropertyMixer's cached native value.

CLI outputs must be external and separate from the repo, not filesystem root or a repo ancestor. Symlink ancestry, existing output symlinks/dangling links and hardlinks reject before writes. Candidate/helper/frozen input hashes are checked before outputs and source/geometry/track/runtime bytes after. Keep helper/config/CLI together; no install is needed beyond existing Node24/Three r170 dependencies. The helper itself is browser-loadable; only the diagnostic CLI uses Node filesystem/compression tools.

**NOT VERIFIED:** global C0/C1/C2/acceleration/natural motion, retiming/taper parity with older multiple-rig studies, target aim/contact/full-skin velocity/art, production controller/fire/cadence/projectile/damage/audio, BFcache/GPU/GC/heap/device performance/human/G1. This is a review candidate with measurable tradeoffs. No provider/login/credit/job request, generation, purchase, renderer, game test, repo edit, commit or publish was performed by this Worker. Parent's new paired rendering/game checks and independent review are separate evidence.
