# Unit-K Shoot overlay — independent core review

**PASS 108/108 technical checks; DRAFT / REVIEW ONLY.** This reviews a partial-body Shoot overlay while the retimed Fall→Land base continues. It does not cancel a complete gameplay state or approve art, world contact, runtime integration or G1. Source GLB SHA is `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`.

The current frozen Worker helper is `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503`, recipe `2a0f6f8dcfcb51dda2b5dd7c8eb56837b7d3c9daa793930a7b57cb42b39d6112`. The reviewer imports no Worker helper, clock implementation or audit. Its independent raw sampler/weighted PropertyMixer/FK/skinning is calibrated against actual Three r170 on 288 poses: matrix error ≤1.777e−15 and foot-Y error ≤1.374e−15 m.

## Mask and preserved base

There are 36 profiles: three source phases × two base fades × three Shoot triggers × full-body/right-arm modes. Masked Shoot receives only `ArmR.quaternion` and `ForearmR.quaternion`. The other 37 base tracks retain their original weights; the masked arm bindings blend their two base rotations with Shoot separately. Weight sums apply per binding group, not to every action globally. Original imported track arrays remain intact; derived clips are not exported to a GLB.

Across all 18 masked profiles, the 11 protected joints' world matrices and 6,216 protected skinned vertices have **exactly zero sampled drift from the running base**. All 600 rigid-foot vertices are in the protected set. Masked floor minimum is approximately **−0.218252 µm**, within the finite −0.1 mm diagnostic bound. This is sampled base fidelity, not a proof of support/collision or arbitrary time-step bit identity.

Full-body Shoot is a negative control: protected skin deviates by up to **382.864924 mm** and **15/18 profiles** violate the floor bound, with worst minimum **−16.458405 mm**. These outcomes remain diagnostics, not accepted target behavior. The Worker's separately measured protected-foot deviation of about272.689 mm has different coverage from the full protected-skin maximum above.

## Boundaries, clocks and trace

At every absolute Shoot trigger/end, the whole mesh matches the base with skin gap0 in the direct samples. Fire uses `t >= trigger + 0.18` and flash ends at `t >= trigger + 0.38`; beta is exactly0 at the absolute overlay boundaries. In particular, `0.72 - 0.54` is slightly below0.18 in double arithmetic, so age-only fire comparison would miss that exact event. All three trigger pairs and 72 event-boundary CSV rows are checked against global time.

Independent incremental playback covers **9,564 samples**: maximum protected-skin gap about1.598e−15 m and bone-matrix gap2.665e−15. This uses an independently constructed mixer. The Worker helper's own seek/incremental test has a separately reported nanometer-scale residual, within its1 µm source-float allowance; the two coverages are not substituted or described as universal bit equality. Land and Shoot clamp naturally, with requested, interval-average and effective scales reported separately.

`verify-worker-data.mjs` independently verifies **all21,840 rows** of the corrected Worker gzip trace. Its receipt pins gzip SHA `71b43d34dea5b9ac81391a96fc6928ecae419e92af84b1dfd30fdaf507da5003` and raw SHA `7000d22810b614015554d1775cb134fe8fdf355f84f6d3ce34179687ad3a821b`. Maximum clock error is1.666e−15 s, bone-position error9.615e−10 m, foot-Y error1.257e−9 m and Muzzle-axis error5.359e−10, within the stated source-float allowance. These nanometer residuals are reported rather than called bit-exact pose agreement.

Core trace `review-report.csv.gz` contains20,292 rows, losslessly compressed; raw/gzip hashes and sizes are in `review-report.json`. Source model and all five runtime GLB hashes match their before/after receipts and were rechecked at handoff. No source/runtime files were edited.

## Reproduce and scope

Use Node24 and installed Three r170; keep the four independent math modules with these scripts. Output paths must be outside the repository.

```sh
node review-overlay.mjs /path/to/repo /path/to/scratch/review-report.json
node verify-worker-data.mjs /path/to/repo /path/to/worker-package /path/to/scratch/worker-data-verification.json
```

This core verdict does not claim MuzzleBurst geometry, encoded media or visual inspection; those belong to the separate media review. The base torso may lean, so an unchanged local Muzzle axis does not imply the old static-Idle world +Z aim threshold. Repeated triggers, full-state cancellation, subjective timing, continuous collision/self-intersection, weapon cadence and G1 remain outside this review.
