# Unit-K moving-source blend · independent core review

**PASS implementation/numeric scope; eight overspill policies remain NEEDS WORK. DRAFT / REVIEW ONLY.** This review reads pinned source GLB `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`, Worker recipe/helper hashes and numeric CSV. It imports **no Worker helper, runner or audit**. Actual mixers, raw-track sampling, weighted local-pose composition, FK and inverse-bind rigid-foot skinning are implemented separately.

## Scope and calibration

`review-blend.mjs` checks 32 combinations: linear/quintic × four moving Fall phases 0/.2/.4/.6 × fades .06/.12/.18/.36 s. Fall stays enabled, unpaused and at timeScale1 even at weight0; Land runs then clamps. No warp, world motion, new GLB, runtime/state machine or provider change is made.

Independent raw weighted-pose/FK/skin math is calibrated on **258 mixed/fixture poses** against actual Three r170: max local-component error 4.44e−16, world-matrix error 1.777e−15 and foot-Y error 1.582e−15 m. Explicit fixtures cover total weights below/above1 and quaternion-sign/tiny-angle cases. Property accumulation follows source then target; when total effective weight is below1, the original bound pose contributes the remainder. The scalar/vector and quaternion cases are modeled separately.

`verify-worker-data.mjs` checks **all 13,088 Worker CSV rows / 32 scenarios** against that independent math. Max weight error is 2.332e−15, clip-time error 2.221e−16 s, bone/socket position error 1.943e−15 m and rigid-foot-Y error 2.526e−15 m. Every row records an unpaused source. This tests the receipt produced through the helper without importing its implementation.

## Native fades and seek/incremental equivalence

400 native `crossFadeTo` samples verify Float32 fade control times **and Float32 interpolant results**. Effective weight sums span 0.999999970198–1.000000029802; 112 samples have an original-pose contribution. Independent weighted FK including that contribution matches native matrices within 3.109e−15 and foot Y within 2.027e−15 m. Manual-linear versus native visible rigid-foot positions differ by up to **11.200 nm**; they are not claimed bit-exact.

32 independent incremental mixers / **12,352 samples** agree with seek-visible poses: max rigid-foot gap 1.876e−15 m, bone/socket gap 1.442e−15 m. Native fades can disable the source after fade-out; the review helper intentionally keeps its zero-weight Fall moving. Likewise, a one-shot seek that first clamps Land may still report effective timeScale1 alongside paused=true, while a later incremental update reports0. Visible-pose equivalence is verified; those inactive/clamped receipt fields are not promised identical.

## Accepted finite cases and failing diagnostics

All **24 cases with fades .06/.12/.18 s** complete before declared plant0.300000011921 s. Their sampled floor minima meet the existing technical −0.1 mm bound and source weight is0 at/post-plant; post-plant rigid-foot drift remains at most **1.370681 µm**. Object-root matrix drift is0 and every sampled pose is finite. These are finite asset checks, not accepted world contact or artistic thresholds.

All **eight .36 s cases** still blend a moving Fall after declared plant and **fail the sampled floor bound**. Worst right-foot minima are **−7.593749 mm linear / −4.019775 mm quintic** (source phase.6). These explicitly reproduced failures are **NEEDS WORK diagnostics**, not approved presets or failures of the immutable GLB by itself. Completing a fade before plant is the condition under which the sampled target-exclusive hold above was tested; this study does not choose a runtime transition policy.

## Finite seam observations and tradeoff

Independent seam observations measure the difference between backward/forward **secant velocities** using h1/120,1/480,1/1920 s. Their maxima cover **600 rigid-foot vertices** and, separately, thirteen bone origins plus Muzzle. They are not all-mesh statistics or proof of instantaneous world-space C1.

At the default source phase.4 / fade.12 and h1/1920:

| Boundary | Linear foot velocity mismatch | Quintic foot velocity mismatch |
| --- | ---: | ---: |
| Fade start | 0.205123 m/s | 0.000438 m/s |
| Fade end | 0.679109 m/s | 0.007595 m/s |

Worker all-mesh seam observations have a different coverage and must be labeled separately. The scalar quintic envelope has zero first/second derivatives at its endpoints, but its peak weight rate is **1.875/fade**, versus linear1/fade. The middle of the blend may therefore move faster. Reduced finite seam mismatch in this example is not a global animation/timing improvement, natural-motion approval or universal state-transition policy. Float normalization, clip dynamics and finite h remain visible.

## Reproduce

Use Node24 and Three r170 already installed in the repository; no installation/network is needed. Keep scripts beside the independent libraries. Outputs must be outside the repo; output-file symlinks and repository destinations are rejected.

```sh
node review-blend.mjs /path/to/repo /path/to/transition-package /path/to/scratch/review-report.json
node verify-worker-data.mjs /path/to/repo /path/to/transition-package /path/to/scratch/worker-data-verification.json
```

`review-report.json` / `.csv` and `review-report-seams.csv` contain the independent core observations. `worker-data-verification.json` pins the Worker CSV hash. Media rendering/decoding is reviewed separately. No collision/self-intersection, continuous real-time visual, art, gameplay, performance, moving world contact or G1 acceptance follows from this core verdict.
