# Unit-K smooth contact study — DRAFT / REVIEW ONLY

A **new local derivative** of the immutable recovered motion library. Only the six allowed leg rotation samplers change: Pose_Check left Thigh/Shin/Foot, Jump right Thigh/Shin/Foot. No provider generation, new mesh/rig, runtime integration, concept acceptance or G1 approval is implied.

The previous v1 clearance derivative is also unchanged. This study trades its nearly exact source foot orientation / ankle-XZ for an explicitly bounded contact-motion experiment: **world-foot orientation deviation ≤5° and ankle-XZ deviation ≤5 mm**, tapering corrections while retaining source endpoint poses. These are experimental bounds, not art-acceptance criteria. The six new local curves smooth the entire allowed trajectories, including airborne intervals; source key **times** and endpoint quaternion values are retained, not every original LINEAR interior path.

## Provenance

- Recovered library source SHA256: `249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8`.
- Previous v1 SHA256: `2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f`.
- New `Unit-K-Motion-Smooth-draft.glb` SHA256: `35ec673c982c41ba3e2ecbd69d2f0ba4c25526b3710bedad55432f3ce5070bf9`.
- Frozen `authoring-curves.json` SHA256: `a555ed2d11d2bfb3581da7238eb1ffa255440fb5745bc8cb2026c53d2665188b`.

Sources are under `05-Assets/prototype-3d/review/kai-unit-k/`, in `motion-library-draft/` and `clearance-study/`. The full original binary payload, original bufferViews/accessors, static hierarchy/mesh/material/skin data and 306 other samplers remain byte-exact. All six other clip JSON blocks are unchanged. The asset still has 13 joints, 3,626 triangles and the same eight names/durations; it still lacks exact runtime Fall/Land/Shoot clips.

## Authored method

The six replacement samplers are glTF **CUBICSPLINE** quaternion curves. Values and shared incoming/outgoing derivative tangents use 120 Hz control knots plus all original sampler key times. Quaternion hemispheres are aligned before fitting: source Thigh tracks contain two q/−q sign flips each, which are harmless for SLERP but must be aligned before component-Hermite interpolation. Endpoint values are copied, with zero endpoint local tangents. Three normalizes cubic quaternion values during interpolation.

Sparse SciPy least-squares fitted one local-parent-X pitch correction per allowed joint/control knot. Residuals penalize convex-hull foot vertices below −0.02 mm, bound orientation/XZ with a small safety margin, prefer small ankle drift and angle corrections, and regularize correction acceleration. FK includes every source local translation/scale and source thigh-parent world matrix. All 300 foot vertices are rigidly weighted to Foot; fitting uses their exact convex hull and final Three audits use all vertices.

The optimizer stopped at its **180-evaluation cap**, not a convergence/optimality certificate. Frozen authoring controls are retained as curated draft data. The meaningful claims are the measured final constraints and temporal improvement, independently reviewable through the packed GLB; no global optimum or artistic quality is claimed. A fresh default build reproduced the reviewed candidate byte-for-byte.

## Builder measurements

Actual Three.js r170 playback checks 1,920 Hz plus source/control keys in the two affected clips and 480 Hz elsewhere, 4,672 poses in total. Root remains at the source origin; the reference plane is asset Y=0.

| Pair / metric | New derivative |
| --- | ---: |
| Pose_Check left minimum foot Y | −0.023406 mm |
| Jump right minimum foot Y | −0.090870 mm |
| Maximum world-foot angle deviation | 4.198° |
| Maximum ankle-XZ displacement | 4.745 mm |
| Maximum segment-length change | 0.0000833 mm |
| Maximum endpoint skinned-vertex gap | 0.0001241 mm |

The targeted foot minima meet the finite-sample ≥−0.1 mm bound. Endpoint raw quaternion values match source, but cubic normalization removes tiny exporter norm noise; actual first endpoint geometry differs by 0.124 µm, within the explicitly allowed 1 µm roundoff bound. It is not described as bit-exact endpoint geometry.

`temporal-compare.mjs` adds a read-only 3,840 Hz comparison of source, v1 and candidate local joint kinematics:

| Local shin metric | v1 | New |
| --- | ---: | ---: |
| Pose_Check whole-clip peak | 198.17°/s | 116.00°/s |
| Jump whole-clip peak | 1,950.83°/s | 769.26°/s |
| Jump first 1/3,840 s interval | 1,950.83°/s | 30.07°/s |
| Pose_Check final 1/3,840 s interval | 189.59°/s | 0.531°/s |

At cubic key neighborhoods, the measured velocity-vector difference decreases as the two-sided interval shrinks (see JSON); v1's LINEAR corners stay near 194.16°/s and 1,410.79°/s. Finite-difference endpoint numbers depend on sample interval. Higher/lower speed alone is not an artistic pass/fail criterion. Shared internal quaternion tangents and a nonzero interpolation norm support local C1 curves, but world transforms still include protected source channels and natural timing/blends remain unapproved.

## Reproduce

From any directory, with Node 24 and the repository's installed Three r170:

```sh
node build-smooth.mjs /path/to/2D_platform_game /path/to/output-outside-repository
node temporal-compare.mjs /path/to/2D_platform_game /path/to/output/Unit-K-Motion-Smooth-draft.glb /path/to/output/temporal-comparison.json
```

The default build reads the pinned frozen authoring curves and needs no Python/SciPy. It verifies immutable source hashes, original key-time compatibility, preservation allowlists, endpoint roundoff, all-foot dense clearance, the 5°/5 mm experiment bounds and segment lengths **before writing a final GLB**. Output equal to or inside the repo is rejected. Generated `fit-input.json` is scratch diagnostic data, not another source asset.

To independently refit the authoring data:

```sh
node build-smooth.mjs /path/to/2D_platform_game /path/to/new-scratch --refit
```

Refitting requires Python 3, NumPy 2.3.5 and SciPy 1.17.0 as used here. It may produce a different draft and requires renewed audit/review; it does not replace the pinned authoring file. `fit-smooth.py` and the frozen controls preserve the fitting method and optimizer-cap provenance.

## Limits and next review

This remains a **review-only draft**. Other source clips retain existing floor dips; whole-library clearance does not pass. Finite sampling is not a continuous-extrema proof. World-foot orientation and ankle-XZ are deliberately less source-exact than v1 and require visual/artist review. New source-restoring easing, anatomical limits, self-intersection, foot slip, blending, gameplay and G1 have not been accepted. No Tripo or paid jobs were sent. The parent QA bundle should accompany this package with independent cubic-aware audits and WebGL comparison media before any promotion.

## Archived independent QA

[ST-22-49 evidence](../../../../../04-Dev-Plan/qa/ST-22-49/README.md) records the independent 138 checks, refined contact minima, C1 scope, bounded orientation/XZ tradeoff, final comparison media and parent reproduction receipt. Keep this model DRAFT / REVIEW ONLY.
