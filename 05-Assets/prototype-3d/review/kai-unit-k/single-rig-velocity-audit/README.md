# Unit-K · single-rig finite velocity diagnostic · ST-22-69

**PASS for diagnostic execution and repeatability. Model/motion remains DRAFT / REVIEW ONLY.** This package measures the unchanged single-rig ST-22-67 pose-carry adapter independently reviewed in ST-22-68, on source commit `e618fd45fad28d4b12114a1739991434fb410658`. It creates no motion candidate, model, animation, effect or gameplay policy. It does not inherit numerical results from the older multiple-rig ST-22-59/60/61 studies.

## Frozen dependencies

| Input | SHA-256 |
| --- | --- |
| ST67 helper | `c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae` |
| ST67 recipe | `b4df65d292e9984aaf5df665ffa8e31c6715983acf63b66a70459ca8ec4d06f6` |
| Land-Plant character GLB | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| Fitted FX GLB | `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f` |
| Frozen ST56 envelope | `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503` |
| Diagnostic recipe | `4133e71963c11e3cf95f330653e40f430273779edf0940fdfa71ba08c470fe24` |
| Pure math | `aca768afa4959e48e713846d0f9242bc6dce506dc22c144de1dcb4d5ad135668` |

The pure math file is copied byte-for-byte from this project's ST59 diagnostic, with its original formulas; no old ST59 poses or results are reused. It has no Three, sampler, filesystem or network imports. Recipe parameters are diagnostic configuration, not gameplay numbers. The CLI pins recipe/math/helper/source files before any output write. Three r170 module/loader/SkeletonUtils and all five runtime GLBs are also hashed before/after and recorded in the report. Loaded source parent/child identities, node TRS/matrices, geometry attributes and complete animation arrays retain before/after snapshot hashes within each run. UUID-dependent snapshot values are not retained across runs.

The helper owns one cloned character rig/mixer and one fittedFX mixer per replay. A separately cloned full Run mixer provides the native body-marker baseline; it is a diagnostic oracle, not a third mixer added to the helper. Every replay stops/uncaches/detaches its helper-owned roots before retirement. The native oracle stops/uncaches its own mixer. No GPU/GC/heap/performance conclusion follows.

## Scenarios and seam ownership

Ten explicit Shoot command histories retain the frozen base phase0.12s, fade windows0.06/0.08s and bridge0.12s. Times below are unpaused global character-mixer seconds; source Run clock additionally includes base phase0.12s and wraps its native duration.

| ID | Shoot commands, seconds | Purpose |
| --- | --- | --- |
| default | .17, .42 | Same ST68 core fixture: mixer clock.42 / outgoing Shoot age.25 |
| early | .17, .20 | Outgoing Shoot age.03 during fade-in |
| mid | .17, .30 | Outgoing age.13 |
| late | .17, .72 | Outgoing age.55 during fade-out |
| shifted | .05, .30 | Same outgoing age.25 at another Run phase |
| run-loop | .48, .73 | Run wrap/key context |
| rapid | .30, .34, .38 | Interrupt during new carry bridge |
| recursive | .30, .38, .46 | Another recursive phase/duration context |
| equal-time | .30, .55, .55 | Ordered same-time commands/counters |
| gap | .17, .90 | Old shot ended; second fresh shot creates no carry seam |

The ledger records23 command receipts, including before/after carry state and Muzzle pose jump. First/fresh/gapped shots are not invented as carry cuts. Equal-time internal cuts are retained as receipts but **SKIPPED** for derivatives: the first internal cut has no positive displayed right branch and the second has no positive displayed left branch. Their final surviving bridge end remains measurable. Replaced bridge ends are skipped. A stencil that would reach a neighbouring explicit Shoot command is skipped, not sampled across it.

There are19 measured seams (10 cuts and9 surviving bridge ends),76 stencils at four steps,456 raw pose rows and456 metric rows. Separate before/after-cut anchors remain present even though their sampled pose jump is zero. A paused active-carry plus advancing/expiring source FX receipt is an execution check separate from the ten unpaused diagnostic profiles.

## Derivatives, frames and raw rows

Every stencil has six fresh-history replay slots: `minus2`, `minus1`, `old-anchor`, `new-anchor`, `plus1`, `plus2`. Each slot replays the same ordered commands from a newly created helper session, with no backward time update. Left slots include only the outgoing command history; right slots include the interrupting trigger. The four steps are1/240,1/960,1/3840 and1/15360s.

World markers Muzzle/Pelvis/FootL/FootR use metres and m/s. Local ArmR/ForearmR quaternions use spatial angular velocity in the joint's parent frame, radians/second. Pure math normalizes temporary diagnostic copies only; it never changes a sampled or source quaternion.

```text
v_left  = (3*p_old(s) - 4*p(s-h) + p(s-2h)) / (2*h)
v_right = (-3*p_new(s) + 4*p(s+h) - p(s+2h)) / (2*h)
gap     = length(v_right - v_left)
jump    = p_new(s) - p_old(s)
```

For angular velocity the relative rotation vector is `r(t)=2*log(q(t)*inverse(q_anchor))`, shortest hemisphere, with anchor vector0. The same second-order one-sided stencil acts on each branch. Nonidentity-anchor constant spatial twist checks multiplication order; quadratic position, antipodal quaternion, input immutability and invalid-input fixtures check the pure formulas. A pose jump is never divided by h and called velocity.

`velocity-poses.csv.gz` columns include row ID, scenario/seam/kind/time/h/slot, last included event index, mixer/Run/Shoot clocks, shot weight/state/count, carry age/gamma/state/count, FX clock/visibility, actual and native-Run marker XYZ, actual/native-target/captured local quaternion XYZW, quaternion norm error and branch boundary JSON. Missing captured quaternions are empty CSV fields. `base_*` marker columns are the separately sampled full Run baseline; `native_*` quaternion columns are the helper's current native masked Run/Shoot target, not pure Run.

`velocity-metrics.csv.gz` has scenario/seam/kind/time/h, metric kind/name, units/spaces, jump/left/right/delta XYZ and norms, six raw `pose_row_ids`, and branch boundary JSON. For marker rows it also retains **native_run_left/right/delta XYZ**, speeds and gap from the six native Run marker positions. Angular rows leave those Run-marker fields empty. Actual and native Run gap norms are **not subtracted** or presented as an isolated carry velocity. The two vector baselines are evidence for interpreting inherited source-key cusps.

`velocity-audit.json` retains the complete scenario/trigger/seam/skipped ledger, source key arrays and durations, per-seam finest-step summaries and all four Muzzle h estimates, raw hashes/row counts, execution checks and limits. Gzip timestamps are fixed. The verification receipt records a second complete run with all three output files byte-identical.

### Boundary flags

Run/Shoot Float32 track-time unions, Run loop cycles, source fade boundaries, source shot end, explicit triggers and nominal carry ends are candidate boundary annotations. Each branch lists exact anchor labels, near-anchor labels within1e-7s with signed deltas, strictly side-specific crossings inside its two-step window, and unsigned nearest non-anchor distance. Zero-weight Shoot keys can remain annotated; nominal carry ends may have been replaced. Candidate flags are context, not automatic defects or a claim that every annotated key has a derivative discontinuity.

Exact or Float32-near source keys matter: inherited native Run velocity gaps can remain even when all protected body positions match their native Run baseline. Do not attribute such a gap to pose carry. This package retains the flags and both branch vectors so the reader can assess source interpolation and finite-step effects.

## Finite observations, not C1 approval

At h=1/15360s:

| Seam | Muzzle pose jump | Actual branch-velocity gap | Native Run Muzzle gap |
| --- | ---: | ---: | ---: |
| default cut.42 | 0m | 0.000032161510m/s | 1.2294e-11m/s |
| early cut.20 | 0m | 5.659780803m/s | 1.5466e-11m/s |
| late cut.72 | 0m | 2.886167487m/s | 1.3702e-11m/s |
| rapid cut.34 | 0m | 6.941105953m/s | 4.9411e-11m/s |
| rapid cut.38 | 0m | 3.582537413m/s | 2.971449041m/s |
| recursive cut.46 | 0m | 5.002395276m/s | 1.8534e-11m/s |

Default Muzzle h-series is0.0750373,0.00795399,0.000511096,0.0000321615m/s: it decreases strongly with finer steps. Its outgoing source Shoot atage.25 is nearly stationary. **The finite default mismatch is not a demonstrated nonzero limiting mismatch or C1 counterexample.** The entire series and source-key context must accompany it.

Rapid cut.34 remains about7.07235,6.95354,6.94188,6.94111m/s across the four h values, with finest ArmR local angular gap11.87329348rad/s. Recursive cut.46 gives a finest Muzzle gap5.002395276m/s with no material native Run Muzzle gap at that stencil. These samples show substantial mismatched branch velocities in selected interruptions despite preserved sampled pose. They are finite observations, not a global C1 theorem, art judgement or gameplay threshold.

Rapid cut.38 is at a native Run key: its protected Pelvis gap is about2.942688m/s and native Run Muzzle gap2.971449m/s. The recursive bridge end also has a source-key context (actual Muzzle gap0.248274m/s, native Run0.378179m/s). These cannot be interpreted as isolated carry errors. All sampled protected marker **positions** match the native Run baseline within9.993e-16m; continuous body velocity/contact/C1 is a different question.

Execution has12 checks; `verification.json` adds8 grouped guard/repeatability checks (20 total). Diagnostic PASS establishes trace calculation/protection/reproduction. **Velocity/C1/C2/global C0/natural motion/target aim/contact/art/runtime/device performance/G1 remain NOT VERIFIED.** The draft motion is not accepted by this diagnostic.

## Reproduce

Requires the already installed Node24, Three r170 in the game's node_modules, no package installation. Keep the CLI, math and recipe together. Run from any directory:

```sh
node /path/to/package/run-single-rig-velocity.mjs /path/to/repo /external/fresh-output
```

Only the three named output files are written. Output must be outside and separate from the repo, not a filesystem root or an ancestor of the repo. Symlink ancestry, dangling/existing output symlinks and existing hardlinked output targets are rejected before writes. A changed recipe/math/helper pin rejects before output creation. `verification.json` records root/repo/symlink/hardlink/tampered input fault fixtures, run only in Worker-owned external scratch and excluded from retained package.

`DELIVERABLES.json` lists the ten retained files. Scripts/config/math/README form a source package; raw JSON/CSV and verification are QA evidence. No provider/login/credit/job query, generation, purchase, install, browser capture, renderer, game test, repo mutation or commit was performed by this Worker. Parent reproduction and independent Reviewer conclusions are separate evidence.
