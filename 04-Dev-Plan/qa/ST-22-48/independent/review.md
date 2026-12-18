# Independent temporal review — Unit-K local clearance derivative

**Status: technical kinematic audit complete; motion-quality advisory, not production approval.** The previous targeted clearance and structural checks remain valid. The temporal audit identifies new velocity corners that need motion authoring or artist review before promotion. No source or candidate asset was edited.

- Source SHA256: `249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8`.
- Candidate SHA256: `2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f`.
- Script: `analyze-temporal.mjs`; outputs `temporal-report.json`, the 1,920 Hz interval CSV, and raw key-boundary CSV.

## Method and numerical safeguards

The script independently reads all six edited rotation samplers and loads both GLBs in the game's Three.js r170 GLTFLoader. Local joint angular velocity uses a normalized shortest quaternion log (`q_next * inverse(q_prev)`), divided by time; its vector is expressed in the bone parent's coordinates. `atan2` avoids the cancellation of `acos` for tiny rotations. Four fixed-axis/tiny-angle/q-negation calibrations and twelve raw-SLERP versus actual Three peak-speed comparisons pass; the latter differ by less than 0.001 degrees/second.

Raw LINEAR quaternion segments use shortest SLERP. Adjacent segment angular velocity vectors give exact normalized one-sided key-boundary velocity changes. Actual playback is also sampled at 1,920 Hz and at one-sided neighborhoods of all source/candidate key times. Source defaults are restored; clips use LoopOnce/clamp. All reported numbers are finite. Intervals below 10 microseconds would be disclosed and excluded from velocity estimates: none occur. Minimum candidate key spacing is 8.3333 ms in Pose_Check and 2.0833 ms in Jump, so the peaks below are not coincident-key division artifacts.

## Findings

| Measurement | Source | Candidate |
| --- | ---: | ---: |
| Pose_Check L shin, whole-clip peak speed | 68.5775 deg/s | 198.1684 deg/s |
| Pose_Check L shin, terminal incoming speed | 10.7926 deg/s | 189.5902 deg/s |
| Jump R shin, whole-clip peak speed | 742.3666 deg/s | 1950.8303 deg/s |
| Jump R shin, opening 0–2.0833 ms speed | 157.4604 deg/s | 1950.8303 deg/s |
| Pose_Check L shin, velocity-vector jump at 0.825 s | approximately 0 deg/s | 194.1620 deg/s |
| Jump R shin, velocity-vector jump at 0.0291667 s | approximately 0 deg/s | 1410.7904 deg/s |

At the Jump 29.1667 ms boundary, source ankle velocity-vector change is about 0.0696 m/s versus 1.0329 m/s in the candidate. These are asset-space finite differences, not in-game root motion or collision response. Source has its own LINEAR velocity corners at its original keys; the specific boundaries highlighted here are newly introduced inside those source segments.

Every sampled start/end local joint pose matches the source. That preserves pose continuity, but it does not preserve velocity: the candidate Pose_Check shin approaches its exact endpoint about 17.57 times faster than the source over the final baked interval. The Jump shin starts about 12.39 times faster than the source in the first baked interval. Whole-clip maximum speed ratios alone would hide those time-local differences.

Higher speed or a piecewise-LINEAR boundary is not, by itself, an artistic failure. These measured local changes nevertheless provide a concrete reason to retain **DRAFT / REVIEW ONLY** and review the authored correction profile. Increasing bake density alone does not author smooth velocity. The next motion task should address activation, release and endpoint easing while rechecking floor clearance, endpoints, limb lengths and the unchanged six clips.

## Scope limits

Finite differences and raw SLERP metrics do not establish natural timing, acceleration bounds, anatomical limits, self-intersections, blended contacts or continuous-time clearance. No artistic pass threshold has been invented. Neither exact endpoints nor the earlier 101 structural/clearance checks validate temporal smoothness. Unchanged Run/Dash/DashToIdle/AirLand floor dips remain outside this study; Fall/Land/Shoot coverage, Tripo generation, concept acceptance, gameplay and G1 remain pending.

The media/sequence inspection is recorded separately below when those outputs are available. No continuous-video human viewing is claimed by this numerical audit.

## Media structure and sampled visual inspection

The final worker media are independently checked by `verify-media.py MEDIA_DIRECTORY OUTPUT_DIRECTORY`, which uses ffprobe/ffmpeg. `media-verification.json` records the results:

| Video | Decoded frames | Duration | Format | SHA256 |
| --- | ---: | ---: | --- | --- |
| Pose_Check comparison | 1,446 | 24.1 s | H.264, 960×540, 60 fps | `f0099016f598f10ae1f78e702f22896663fdc69d44893425f7d4d677f514c0de` |
| Jump comparison | 312 | 5.2 s | H.264, 960×540, 60 fps | `64510e0682184a85257235631471ae428aa5c30ec9e51aa053a2ae84ca411f2e` |

Each video has three-quarter, side and rear views, each at 1× and 0.25×. Every timeline frame index, video timestamp and declared source time follows the stated playback rate. Each segment resets explicitly to the beginning for its new labeled camera/rate and has 15 flagged endpoint-hold frames; no hidden looping or root motion is applied.

As an independent check of actual encoded content, decoded Jump frame 139 (side, 0.25×, source time 1/60 s) is compared with its separately rendered sequence frame. Scene-crop luma SSIM is 0.986368 against the declared time, versus 0.887254 and 0.843516 against adjacent sequence timestamps. The lossy encoded image is not expected to be pixel-equal; the correct time matches more closely than either neighbor. This verifies one content/time correspondence, not every pixel/frame in both movies.

The reviewer inspected all four sequential sheets: Jump takeoff (including 0.521/2.083 ms and the 29.167 ms release neighborhood), Pose_Check activation, release around 0.825 s, and terminal approach to 1.5 s. Source/candidate side views show coherent legs, with no visible exploded joint, disconnected armor or missing mesh in those samples. The candidate starts bending the right knee sooner in the opening Jump samples; it returns toward the source as the foot clears. Pose_Check visibly flexes the knee/ankle during contact correction and returns to the same endpoint. Those observations support the correction's direction and local silhouette, but sampled images cannot certify angular smoothness.

The reviewer also inspected decoded Jump side frame 139 at 1/60 s, Jump rear frame 243 at 1/60 s, and full-body Pose_Check rear frame 1382 at 1.3 s. The rear/full-body samples preserve gross source upper-body/leg proportion and show no missing mesh. Jump intentionally uses a legs-focused camera, so its upper body is partly cropped; Pose_Check provides a full-body view. Some captions overlap the bottom contact area, so precise submillimetre clearance still depends on the numeric audit rather than the encoded image.

**Final disposition:** media rendering/encoding/timeline structure is technically valid, and the sampled views are suitable for review. The existing clearance derivative remains **DRAFT / REVIEW ONLY** with the temporal velocity findings above. No continuous-video human viewing, artistic smoothness approval, whole-library floor approval, gameplay blend approval or G1 acceptance is claimed.

To reproduce: first run the worker renderer into scratch (including its `sequence/` frames), then run the independent media verifier against that output. The verifier's matching-scene test needs `sequence/jump-takeoff-05.png`, `-06.png` and `-07.png`; archived contact sheets alone do not substitute for those full-resolution reference frames.
