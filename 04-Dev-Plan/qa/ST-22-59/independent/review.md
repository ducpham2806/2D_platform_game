# ST-22-59 · independent finite velocity audit

**PASS for implementation and finite numerical diagnostics.** This does not accept C1, natural motion, art, contact, gameplay, runtime architecture or G1. No animation/model/runtime file changed.

## Method and independent coverage

The reviewer uses the frozen ST-22-58 adapter as the measured object, while a separate raw GLB sampler/FK/recursive pose-carry oracle supplies the reference. No Worker metric, planner or sampler is imported as an oracle. The five raw modules are copied unchanged from `ST-22-58/independent/`; their bytes are retained in this package and covered by its checksum manifest.

`review-velocity.mjs` passes **91 checks** over34 profiles:24 grid profiles (8 hard controls +16 pose-carry candidates at0.06/0.12s) and10 edge profiles (rapid, equal-time, gap, nominal-end tie and fire tie, each hard/carry). It discovers51 visible seams. Its trace has2,142 actual/raw pose sample comparisons,2,142 base-control samples and2,142 actual metric rows. `verify-worker-data.mjs` independently checks all **4,284 Worker pose rows,4,284 actual/base metric rows and72 ledger rows**. It also checks all conservative boundary annotations, nearest distances, raw quaternion norms, clocks/native weights/carry alpha, visibility, hypothetical versus selected flash semantics and complete h/entity/slot coverage.

The seven h values are1/240,1/480,…,1/15360 seconds. Each branch uses its own endpoint anchor. Marker velocity is the second-order one-sided vector derivative; local angular velocity uses the same formula on `2log(q(t) × inverse(q_anchor))` after normalizing copies and choosing the shortest hemisphere. Units are world metres/second for Muzzle/Pelvis/FootL/FootR markers, and radians/second in the joint parent frame for ArmR/ForearmR. Raw scene quaternions remain unchanged. The hard control has a discontinuous pose, so its angular coordinates on separate parent frames are diagnostic; they are not a physical acceleration estimate.

Position/angular jumps are retained separately. **jump/h is never called physical velocity.** The gap reported below is the vector mismatch `|v_right − v_left|`, not the difference between two scalar speeds. Constant/vector quadratic fixtures and constant spatial angular velocity at a nonidentity anchor test formula sign, quaternion multiplication order, hemisphere handling and input immutability.

## Observed finite results

At the finest declared h=1/15360s, using the unchanged phase0.6/fade0.36 base:

| Case / seam | Muzzle pose jump (m) | Muzzle velocity mismatch (m/s) | ArmR mismatch (rad/s) | ForearmR mismatch (rad/s) |
| --- | ---: | ---: | ---: | ---: |
| Default hard cut A0.24→B0.44 |0.551369129|0.732592246|0.635550094|1.145667509|
| Default carry0.12 cut |0|0.307299621|0.235993595|0.393356114|
| Rapid carry cut B@0.28 |0|8.289871554|14.471487789|2.544853817|
| Rapid carry cut C@0.32 |0|1.735170679|3.010612967|0.510021369|
| Default carry end0.56 |0|5.139491206e−7|5.938410822e−7|3.813506437e−7|
| Rapid carry C end0.44 |0|2.218017514e−5|2.858411996e−5|1.266880746e−5|

For the three finest h values, default carry cut Muzzle mismatch is0.306982992→0.307235958→0.307299621m/s. Rapid B is8.290523965→8.290002496→8.289871554; rapid C is1.734954679→1.735128165→1.735170679m/s. These are far above the measured independent numerical residuals. The measured candidate preserves the pose at the cut but does **not preserve outgoing finite velocity** in these cases.

At the default bridge end, Muzzle mismatch decreases9.054167086e−6→2.123077212e−6→5.139491206e−7m/s across the same three h values. Rapid C end decreases0.000351513→0.000088440→0.000022180m/s. This finite convergence trend supports a different endpoint behavior; it is **not a proof of the continuous derivative limit**.

Actual Pelvis/FootL/FootR positions and branch velocities equal the base controls with measured gap0. This is marker coverage, not a new full-skin or collision/contact proof. Candidate Muzzle same-time cut jump remains0; hard worst grid Muzzle jump remains0.559158834m. Native aim/fire marker identity is retained in the frozen Worker receipts, and the event ledger is independently checked unchanged.

## Precision, boundary and flash semantics

- Independent raw marker position residual≤1.761e−15m; local quaternion component residual≤7.772e−16.
- Raw-reference marker branch velocity residual≤3.628e−11m/s; angular branch velocity residual≤2.657e−11rad/s. This is amplification at the declared finite h, recorded separately from pose precision.
- Recomputing every recorded metric vector from independently verified recorded poses gives residual0 in this run. Native weight/carry alpha differences versus expanded raw math are≤2.443e−15; clock residual≤1.111e−16s.
- Boundary flags deliberately include potential native track keys, request/carry events, and nominal target-clock transition markers. Inactive-weight clip keys remain annotated; the nominal catch-up-end marker also remains when target rate is already1. These labels mean possible stencil crossings, not active derivative breaks. Nearest values are **distances in seconds**, not global boundary timestamps. Packed float key times close to seams and coarse stencils are retained as caveats; no source C1 theorem is inferred.
- The196 nominal-flash-ON old-anchor rows describe a **hidden outgoing hypothetical continuation**. They carry `flash_semantics=continuation-nominal` and separate actor/selected IDs/visibility. They do not reactivate an old effect. Selected rows use effective schedule semantics; base rows have no Shoot. This is an audit, not a new VFX render.

## Reproduction and provenance

Requires Node24 and repository Three r170. Outputs must be outside the repository. Keep all files together. Worker package and DATA may be the same frozen source-study directory.

```sh
node review-velocity.mjs /path/to/repo /path/to/external/review-report.json
node verify-worker-data.mjs /path/to/repo /path/to/velocity-audit /path/to/velocity-audit /path/to/external/worker-data-verification.json
sha256sum --check SHA256SUMS
```

The source is unchanged Land-Plant GLB `c036e1…f971`; pose carry helper `3d47d490…bd50`, coordinator `77a7265…24ef`, overlay `ba42f438…d503` and clock `3adbaca3…1904` are checked before sampling. Source/default TRS/animation arrays and all five runtime GLBs retain their hashes. Worker recipe/math/audit and archive hashes are checked by the all-row verifier.

Parent-generated scientific plots are a separate artifact, not reviewed by this core report. Reusing the existing ST-22-58 movie by source hash does not constitute a new render or fresh gameplay check. No provider, credit, purchase, game event dispatch or G1 state changed.
