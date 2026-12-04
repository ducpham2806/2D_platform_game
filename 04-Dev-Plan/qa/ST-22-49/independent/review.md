# Independent review — Unit-K smooth-profile draft

**Disposition: technical checks pass; suitable for review-only archival under the explicitly relaxed draft bounds.** The six authored local rotation curves have C1 interpolation and lower measured peaks than the previous clearance draft. This is not artistic motion approval, whole-library contact approval, runtime integration, concept acceptance or G1.

- Original library SHA256: `249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8`.
- Previous clearance draft SHA256: `2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f`.
- New smooth draft SHA256: `35ec673c982c41ba3e2ecbd69d2f0ba4c25526b3710bedad55432f3ce5070bf9`.

## Preserved data and sampler semantics

`review-smooth.mjs REPO CANDIDATE_GLB OUTPUT_JSON` passes **138 / 138** technical checks. The original declared binary prefix, mesh/index/skin weights, joint order and inverse binds, hierarchy/default node transforms, material data, all translation/scale tracks and all protected rotations are exact. Only Pose_Check left Thigh/Shin/Foot and Jump right Thigh/Shin/Foot rotation samplers change. The six other animation blocks are byte-value exact; all eight names and durations remain intact. Original raw start/end quaternion **values** are exact for all six replaced samplers.

The new samplers use glTF `CUBICSPLINE`. Triplet center values are checked for unit quaternions and hemisphere alignment; incoming/outgoing tangent vectors are checked for finiteness and are not mistaken for unit quaternions. Every internal key has exactly matching incoming/outgoing tangent vectors.

For each Hermite span, the independent audit converts to four Bezier controls: Q0, Q0+dt·dQ0/3, Q1−dt·dQ1/3, Q1. Projection of all four controls onto unit Q0 is positive. Their convex combinations therefore bound the unnormalized quaternion norm away from zero throughout every span; the conservative minimum bound over all six tracks is **0.9985408708**. Normalization is smooth, so matching tangents imply C1 continuity of these authored local rotation curves. This does not prove C1 continuity of the whole skeleton/world motion, because protected source channels retain their original LINEAR key corners. It also does not establish C2 continuity or natural acceleration.

At the affected start/end poses, the maximum independently measured skinned-vertex gap is **0.124 µm**, within the disclosed 1 µm roundoff allowance. This is cubic quaternion normalization of original exporter float noise; it is not a claim of zero rendered gap. Maximum sampled segment-length difference is about **0.084 µm**. All three input files remain unchanged after the audit.

## Clearance and explicit tradeoff

All 300 Foot-weight ≥0.9 vertices of the targeted foot are measured with source root at origin and reference plane Y=0. Dense grids at 480/1,920/3,840 Hz include all source/v1/new keys. Targeted local refinement samples around the 3,840 Hz minimum and near-contact candidate keys at up to 30,720 Hz, then applies bounded golden-section searches. These are finite/numerical checks, not an analytic floor-clearance proof.

| Pair | New refined minimum | Time | Target |
| --- | ---: | ---: | ---: |
| Pose_Check left | −0.023454 mm | 0.81423823 s | ≥ −0.1 mm |
| Jump right | −0.091135 mm | 0.00249523 s | ≥ −0.1 mm |

The earlier Y-only/source-foot-orientation constraints were explicitly relaxed for this new draft to **≤5° world foot orientation difference and ≤5 mm ankle XZ displacement**. Actual 3,840 Hz-plus-key maxima are 4.198° / 4.726 mm for Pose_Check and 2.044° / 4.745 mm for Jump. The study must not be described as preserving exact world foot orientation or ankle XZ.

The six complete local curves are smoothed, including some intervals where the source foot is above the reference plane; original LINEAR interiors are not exact. As a diagnostic only, where source foot minimum is ≥1 mm, Jump differs by up to **0.793° world foot orientation, 2.236 mm ankle XZ and 0.692° local rotation**. This threshold does not identify gameplay airborne state. Pose_Check corresponding differences are approximately 0.0244°, 0.123 mm and 0.0204°.

## Temporal comparison

Actual Three.js r170 GLTFLoader/AnimationMixer playback uses normalized quaternion-log finite differences at 1,920 Hz. Fixed-axis/tiny-angle/q-negation calibrations pass. Endpoint angular velocity is measured as a diagnostic, not required to match the original source; the authored endpoints use zero tangents and retain their poses.

| Shin angular speed, deg/s | Original source | Previous clearance | New smooth draft |
| --- | ---: | ---: | ---: |
| Pose_Check whole-clip peak | 68.5775 | 198.1684 | 115.9455 |
| Jump whole-clip peak | 742.3666 | 1,950.8303 | 769.1868 |
| Jump first 1/1,920 s interval | 157.4604 | 1,950.8303 | 58.9539 |
| Pose_Check final 1/1,920 s interval | 10.7926 | 189.5902 | 1.0455 |

At the previous advisory boundaries (Jump ~29.167 ms and Pose_Check ~0.825 s), quartering finite-difference h reduces the new measured velocity-vector difference by approximately fourfold, while v1's one-sided jump remains. The new residual at finite h reflects curvature/acceleration over the measurement window; it is not evidence of a remaining mathematical C1 discontinuity in the authored cubic curves. The Bezier/tangent argument above establishes their local C1 property independently of finite h. High finite accelerations and remaining source world-channel corners still need artistic/context review. No artistic pass threshold is inferred from lower speed alone.

## Final media verification and sampled viewing

`verify-media.py MEDIA_DIRECTORY OUTPUT_DIRECTORY` independently checks the final sign-clarified movies, frame timelines and one encoded-content/time correspondence. Final media fingerprints are recorded in `final-media/media-verification.json`:

- Pose_Check: 212 frames, 3.533333 s, H.264, 960×540, 60 fps; SHA `c2359fc9402ca148e19dc3f37975b2e9e5d326f063c57a99fe5f04a7b421f45f`.
- Jump: 146 frames, 2.433333 s, same format; SHA `96ba403b649a3ca4b70398e6fc9515a40a10041abb8ff5899ed39cae73289d8d`.

Each movie has two labeled segments, three-quarter then side; Pose_Check is 1× and Jump is 0.25×. Each explicitly starts at source clip time zero and adds 15 held endpoint frames. Every declared frame index/time/rate mapping is checked. Decoded Jump side frame 77 at source time 1/60 s has scene-crop luma SSIM **0.986397** against its separately rendered declared-time reference, versus 0.883776 / 0.844883 at adjacent sampled times. This verifies one content/time match, not every encoded pixel.

The reviewer inspected all four final sheets (Jump takeoff, Pose activation/release/terminal) and three decoded representative frames (Pose three-quarter at 1.3 s, Jump three-quarter and side at 1/60 s). Source/candidate limbs and armor remain visibly coherent in these samples, with no missing/exploded mesh or detached joint. The new draft has a less pronounced opening knee bend and adjusts foot roll/contact orientation within the disclosed bounds. The full-body Pose frame preserves the gross torso/arm silhouette. Jump intentionally frames the legs and crops some upper body. Captions partly cover the lowest contact region, so submillimetre bounds depend on numeric measurements rather than image inspection.

These are sampled sequences and decoded frames. No continuous-video human viewing, natural-timing approval, anatomical/joint-surface audit, whole-clip self-intersection proof or gameplay blending/contact approval is claimed. Keep **DRAFT / REVIEW ONLY** and obtain motion/artist review in context before runtime promotion. Unchanged Run/Dash/DashToIdle/AirLand source dips, exact Fall/Land/Shoot coverage, Tripo generation, concept acceptance and G1 remain separate pending work.

To reproduce the encoded content check, retain or regenerate `sequence/jump-takeoff-05.png`, `-06.png` and `-07.png` from the renderer. The numerical review reads the frozen new GLB and does not need SciPy or rerunning the authoring optimizer.
