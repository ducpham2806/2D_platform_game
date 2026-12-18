# ST-22-61 independent media review

Both frozen paired renders pass finite raw-pose, prediction, clock, event, FK/skinning, selected-actor socket, encoded timeline and sampled-pixel checks. These are review assets, not art, natural-motion or G1 acceptance. Reviewer wrote only this scratch package and made no repository, provider, runtime, model or weapon changes.

| Case | Requests (s) | Frames | Exact stills | Panel poses | Actor-state checks |
| --- | --- | ---: | ---: | ---: | ---: |
| default | A .24, B .44 | 548 | 19 | 1,134 | 3,402 |
| rapid | A .24, B .28, C .32 | 506 | 22 | 1,056 | 4,224 |
| Total | | 1,054 | 41 | 2,190 | 7,626 |

Both H.264 videos are 1280×720, 60 fps, with three-quarter and side views at 1x and 0.5x, plus 15 end-hold frames per segment. Constant angular-velocity carry is left; integrated cubic taper p3 is right. Neither panel is the pose-only C0 reference. Phase is .6 s, fade .36 s, bridge .12 s, capture step 1/15360 s. Movie durations are 9.133333 s and 8.433333 s.

## Independent numerical evidence

`taper-carry-math.mjs` implements a scalar schedule, diagnostic quaternion log, second-order left velocity stencil, exponential, slerp and expanded quintic. It independently evaluates p3 prediction time as `T*(u - 1.5*u² + u³ - .25*u⁴)` and rate `(1-u)³`. It recursively samples each mode's own corrected outgoing branch for q/omega. It does not import the Worker, player factory, parent renderer or core-review oracle. Raw interpolation/FK/skinning imports the frozen ST-22-56 audit libraries by repository path after checking all four hashes. Source character/VFX hashes are c036e1cf…f971 and 19fe005f…974f; report provenance pins helper 2968e4ae…e3a7 and frozen dependencies.

All 2,190 panel receipts supply both masked local quaternion witnesses (4,380 quaternions). Source/base/Shoot clocks, per-binding weights, native beta, carry alpha, capture q/omega/stencil, predicted age/angle/rate/power/cap, all markers and rigid feet pass. p3 starts at prediction rate 1, has a .03 s prediction-time cap, and becomes a no-op at .12 s before .13 s aim and .18 s fire. Prediction rate is a property of the prediction branch; it is not native clip speed or the final blended-pose derivative.

The independent analytic schedule is checked first, followed by a separately labelled reconstruction using verified recorded double weights, capture q/omega and carry alpha. Largest analytic marker-component residual is 1.177e-10 m; verified-double marker residual is 1.166e-15 m, foot-Y residual 1.624e-15 m, masked quaternion residual 3.331e-16, and socket-vector residual 9.437e-16 m. Capture omega residual is 3.411e-12 rad/s default and 7.688e-12 rapid. Prediction-time residual is at most 2.082e-17 s and rate residual is zero. These precision paths are reported separately because source quaternions are not all unit length and scalar arithmetic/diagnostic normalization affects finite differences.

Own independent Three r170 native-action/bridge calibration checks 40 character poses and 12 VFX scales: largest world-matrix component residual 1.777e-15, rigid-foot-Y residual 1.555e-15 m, VFX scale residual 5.465e-17. Every actor receipt is checked for visibility and mount reset; only the selected actor is visible. Current Muzzle lookup, original mount rotation/scale, +Y 2 mm fit offset, forward axes, MuzzleBurst clock and scale pass. Effective flashes use the selected event window; nominal hidden-outgoing metadata does not count as active FX. Default A flashes .42–.44 s and cancels at B; B fires .62 s. Rapid A/B fires are suppressed and C fires .50 s.

At each cut, each panel is compared with its own outgoing raw branch: maximum Muzzle gap is 2.221e-16 m default and 1.176e-13 m rapid. Rapid C already differs between modes by .104958 m because their earlier histories differ; that panel gap is not a C0 discontinuity. Native still identity across panels passes after each bridge.

Two rapid full-resolution witnesses are verified against a separate nonrendered raw pose-carry oracle. At .3375 s, p3-to-C0 Muzzle distance is .17030787846 m while the rendered panel gap is .15755872841 m. At .36 s, rendered constant-to-p3 gap is .19271556531 m. These are finite distances, not an art/aim tolerance or an assertion that either panel depicts C0. Remaining arc is visible. Dense profile maxima and velocity convergence belong to the separate core-review evidence.

Both mathematical JSON/CSV outputs reproduce byte-for-byte in fresh processes; see `reproducibility.json`.

## Encoded and opened-image evidence

Every encoded frame PTS/report timeline, segment, active/flash state, exact still ID/time/dimensions/hash and video hash passes. Largest PTS residual is .334 microseconds. All 10 sampled encoded scene-luma comparisons favor the intended exact still over a different-pose control, with HUD excluded. Examples: default cut B 0.5x SSIM .988878 versus control .869745; rapid cut C 0.5x .976736 versus .890064; rapid burst 1x .987742 versus flash-end .910211. Encoded cut samples are selected at/after the boundary, with their actual phase offsets retained.

Reviewer actually opened both exact-still sheets (41 cells), both decoded sequence sheets (32 cells), four full-resolution exact images and four full-resolution decoded images. Default B preserves its raised arm and cancels old flash. Rapid witnesses visibly differ in arm/muzzle angle, then native aim/fire/burst matches. Inspected bursts remain attached, with no visible detached flash or duplicate rig silhouette. Per-case `media/media-visual-review.json` records exactly opened files/hashes and observations. No continuous playback or general smoothness judgement is claimed.

## Reproduction

Set `REPO` to the repository checkout, `MEDIA_ROOT` to the frozen default/rapid media root, and `OUT` to writable scratch outside the repository. Node uses repository Three r170; Python needs Pillow, ffmpeg and ffprobe. Run from this package directory.

```sh
node verify-render-math.mjs "$REPO" "$MEDIA_ROOT/default" "$OUT/default/render-math-verification.json" 3771376bff2ba76ea1b00ef4e7fffc2a85ad0db62a23aa24a413c76e10b4655e
node verify-render-math.mjs "$REPO" "$MEDIA_ROOT/rapid" "$OUT/rapid/render-math-verification.json" b77d278d264a547b15b02fe5f62e0bfaf6e57e72a805651055ebecb76d7a20d2
python3 verify-media.py "$MEDIA_ROOT/default" "$OUT/default/media" "$REPO" 3771376bff2ba76ea1b00ef4e7fffc2a85ad0db62a23aa24a413c76e10b4655e
python3 verify-media.py "$MEDIA_ROOT/rapid" "$OUT/rapid/media" "$REPO" b77d278d264a547b15b02fe5f62e0bfaf6e57e72a805651055ebecb76d7a20d2
```

| Input | SHA-256 |
| --- | --- |
| default report | 3771376bff2ba76ea1b00ef4e7fffc2a85ad0db62a23aa24a413c76e10b4655e |
| rapid report | b77d278d264a547b15b02fe5f62e0bfaf6e57e72a805651055ebecb76d7a20d2 |
| default MP4 | 4bfe972b78b1512dcd60c678d29671dea5efa2bbd9e1751ed2d884c2e2425667 |
| rapid MP4 | 3904698bd299a506f77befdefa4aa75c7bbbf3b06a8fdb5e947b3fb054911e65 |

Limits: finite default/rapid p3 preview only; no universal C1/C2, natural-motion/art approval, continuous collision/contact/aim proof, controller/weapon cadence, runtime allocation/performance or G1 acceptance. No new provider/generation/payment jobs. `DELIVERABLES.txt` lists retained files; `SHA256SUMS` covers that list excluding itself. Frozen audit libraries remain in the repository and are not duplicated here.
