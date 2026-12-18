# ST-22-69 · Independent finite branch velocity review

**Diagnostic review: PASS, 17 bounded groups. No diagnostic implementation defect found.** Measured motion observation: **NEEDS_WORK_SELECTED_BRANCH_VELOCITY_MISMATCH**, which is separate from diagnostic correctness. G1, art, gameplay and C1/C2 approval remain **NOT VERIFIED**.

Reviewer `/root/carry_audit_reviewer` read the frozen Worker CLI, math, recipe, ledger, raw data, verification and source claims. The Worker package is frozen at manifest SHA-256 `0cad4f48ab534ac4d3c2aad4cc4bf2973efc4813aebd6bb6778d5f29431ebceb`. Source commit is `e618fd45fad28d4b12114a1739991434fb410658`; ST67 helper remains `c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae`, recipe `b4df65d292e9984aaf5df665ffa8e31c6715983acf63b66a70459ca8ec4d06f6`. Full source/runtime/package/plot hashes are in `review-report.json`.

## Independent checks

The review has its own derivative/quaternion implementation. It uses second-order one-sided stencils with **separate old/new branch anchors**. Angular displacement is the shortest SO(3) rotation-vector log `2*log(q_sample*inverse(q_anchor))`, expressed in the joint's fixed local parent frame, radians; this is spatial-parent angular velocity, not body-local velocity. No pose jump is divided by h. Known constant/linear/quadratic/cubic position fixtures verify the O(h²) formulas; a constant spatial quaternion twist about a nonidentity anchor, antipodal q/−q and separate-anchor hard-jump fixtures verify orientation and units.

All **456 pose rows and 456 metric rows** were parsed independently. Their six row IDs, slot times, branch event indices, mixer/Run/Shoot clocks, states/weights, carry captures/gamma and metric unit/frame labels were checked. The exact ten **unpaused** histories generate **19 measured seams: 10 cuts and 9 surviving bridge ends**, with four h values `1/240`, `1/960`, `1/3840`, `1/15360 s`. First/fresh/gapped triggers are skipped as carry seams; the two equal-time internal cuts lack a positive displayed branch and are skipped, with their receipts preserved. Their surviving final bridge end is retained. All stencils have positive room to neighbouring explicit commands.

Every marker/angular derivative, jump vector, delta, speed and norm was recomputed from the six raw rows without importing Worker math: **maximum metric residual zero**. Native Run left/right/delta vectors, speeds and gap norms were checked separately. Actual/native Run gap norms are never subtracted. Summary tables and every Muzzle h-series exactly project the raw metrics.

The read-only ST68 independent raw glTF accessor/sampler/quaternion/FK oracle was reused as a reference, not modified. It checks every raw actual marker, native Run marker, local arm quaternion, native mixed target and captured quaternion from command history. Maximum component residuals are **1.7140287350558836e−7 m** for marker position; **7.208775465450401e−9** for actual arm quaternion; **2.9180542537865506e−8** for native target; **3.462027997613859e−9** for captured quaternion. Selected source-derived finite derivatives across five seam profiles and all four h values agree within **1.5462836824298165e−5** in their respective component units (m/s or rad/s); normalized double-precision reference versus source float interpolation has bounded residual.

Fresh actual-GLB helper replays covered **all 114 finest-step six-slot poses** across every measured seam/scenario and all 114 associated finest-step metrics. Recorded marker/quaternion/derivative residuals are **zero**. Protected Pelvis/FootL/FootR positions match the native Run baseline, maximum component residual **9.992007221626409e−16 m**. This is position protection, not continuous body velocity or contact acceptance.

Raw Run/Shoot Float32 key unions were reconstructed from the asset, then all branch-specific exact/near-anchor labels, signed crossings and nearest-boundary distances were checked. The default largest minus window crosses a Run key; its source Shoot age .25 is a stationary key. Rapid cut .38 also has an inherited Run-key context. Candidate flags do not assert every source key is a derivative discontinuity: zero-weight keys and replaced nominal bridge-end annotations can remain.

A separate independent active-carry pause fixture freezes actual markers/arm quaternions/shot/carry clocks while the source FX advances .22s and expires. It is **not an eleventh CSV profile or a paused derivative trace**.

## Finite motion findings

At h=`1/15360 s`:

| Seam | Pose jump | Muzzle branch velocity gap | Native Run Muzzle gap |
| --- | ---: | ---: | ---: |
| default cut .42 | 0 m | .000032161510 m/s | ~1.23e−11 m/s |
| early cut .20 | 0 m | 5.659780803 m/s | ~1.55e−11 m/s |
| late cut .72 | 0 m | 2.886167487 m/s | ~1.37e−11 m/s |
| rapid cut .34 | 0 m | 6.941105953 m/s | ~4.94e−11 m/s |
| rapid cut .38 | 0 m | 3.582537413 m/s | 2.971449041 m/s |
| recursive cut .46 | 0 m | 5.002395276 m/s | ~1.85e−11 m/s |

Default gap decreases `.0750373 → .00795399 → .000511096 → .0000321615 m/s` as h decreases. Its finite nonzero value is **not** a demonstrated nonzero limiting mismatch or a C1 counterexample. Rapid .34 remains approximately `7.07235 → 6.95354 → 6.94188 → 6.94111 m/s`; recursive .46 retains about5.0024m/s at the finest step without a material native Run comparator gap. These are selected finite mismatches despite sampled pose continuity. Rapid .38 and some bridge ends have native source-key contributions and cannot isolate a carry error by subtracting norms. No acceptance threshold or global smoothness theorem is introduced.

## Plots and reproduction

The reviewer opened all **three final PNGs**, verified their PNG/SVG hashes and checked **all selected numeric arrays and raw row IDs** in the parent plot manifest: four Muzzle convergence series plus native Run comparators, eight finest-step arm bars and eighteen XYZ branch position points. The convergence plot distinguishes default decay from persistent selected finite gaps; dashed native Run curves are comparators. Arm units are rad/s. The XYZ plot connects six recorded samples around recursive .46, at h=1/240; it contains no extra animation poses. All figures label finite scope and avoid C1/art approval. Recorded visual observations do not imply that rerunning the numeric review opens images automatically.

An independent complete CLI reproduction writes its three files only under external Reviewer scratch; **all three files are byte-identical to the frozen Worker package**. The Worker source/package/runtime files remain unchanged. Root/repo/ancestor output rejections were tested through its pure imported guard, without attempting a repo write. Symlink/hardlink output faults and recipe/math tampering were exercised on Reviewer-owned scratch/copies and rejected before output creation. The Worker verification is additional evidence, not the sole review oracle.

Keep this one script with its report/docs/manifest. It imports the pinned ST68 raw oracle through the explicitly supplied repo path; no dependency installation is needed. Example:

```sh
node review-velocity.mjs REPO WORKER_PACKAGE_DIR EXTERNAL_REPORT_JSON REPO/04-Dev-Plan/qa/ST-22-69/plots
```

The report output must be outside the repo/package and must not be a symlink or hardlinked file. Its parent must exist. Numeric review creates only explicit external report/scratch outputs, including a `reproduced/` directory and owned guard fixtures beside the report; those intermediates are not retained deliverables. Without the optional plot argument, sixteen numeric/source groups run; the frozen report includes all seventeen groups.

## Limits and next work

This validates a **finite diagnostic**, not a new motion candidate. It does not establish global C0/C1/C2, velocity acceptance, natural motion, aim, contact, gameplay/runtime integration, device performance, art or G1. There was no provider/login/credit/job call, generation, purchase, install, renderer, full game test, commit or repository write by this Reviewer. No ST59/60/61 multiple-rig numerical result was inherited; only the separately inspected pure mathematical convention matches.

Next work can evaluate a source-preserving velocity-aware candidate against the same anchors, full h-series and source-key baselines. Current pose-carry source stays frozen; acceptance requires evidence beyond this finite review.
