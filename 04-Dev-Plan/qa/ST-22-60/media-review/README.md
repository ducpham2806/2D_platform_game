# ST-22-60 independent media review

Both frozen paired renders pass the finite raw-pose, clock, event, FK/skinning, current-actor socket, encoded timeline and sampled-pixel checks. These are review assets, not G1 or natural-motion acceptance. Reviewer made no repository, provider, runtime, model or weapon changes.

| Case | Requests (s) | Frames | Exact stills | Panel poses | Actor-state checks |
| --- | --- | ---: | ---: | ---: | ---: |
| default | A .24, B .44 | 548 | 19 | 1,134 | 3,402 |
| rapid | A .24, B .28, C .32 | 506 | 20 | 1,052 | 4,208 |
| Total | | 1,054 | 39 | 2,186 | 7,610 |

Both videos are H.264, 1280×720, 60 fps, with three-quarter and side views at 1x and 0.5x, and 15 end-hold frames per segment. Frozen pose carry is left; angular-velocity carry is right. Effective phase is .6 s, fade .36 s, bridge .12 s, diagnostic capture step 1/15360 s. Movie durations are 9.133333 s and 8.433333 s.

## Independent numerical evidence

`velocity-carry-math.mjs` implements its own scalar schedule, normalized diagnostic angular logarithm, second-order spatial left stencil, quaternion exponential, slerp and expanded quintic. Recursive captures evaluate the outgoing corrected pose, including a still-active prior bridge. It does not import the Worker, a player factory or parent pose code. Raw interpolation/FK/skinning uses frozen ST-22-56 audit libraries by repository path, with their exact hashes checked before import. The character and VFX GLBs are likewise checked against c036e1cf…f971 and 19fe005f…974f.

The analytic path is checked first. Verified recorded per-binding action weights, capture q/omega and bridge alpha are then used only for a separately labelled double-precision reconstruction. All 2,186 panel receipts supply both masked local quaternion witnesses (4,372 quaternions). The largest analytic marker component residual is 1.177e-10 m; the verified-double marker residual is 1.166e-15 m, foot-Y residual 1.624e-15 m, socket-vector residual 9.437e-16 m, quaternion-component residual 3.331e-16. Capture omega residual is 3.411e-12 rad/s default and 5.427e-12 rapid. The distinction matters because diagnostic normalization and differing scalar arithmetic amplify finite-difference roundoff.

Own independent Three r170 native-action/bridge calibration checks 40 character poses and 12 MuzzleBurst scales. Largest matrix component error is 1.777e-15, rigid-foot Y error 1.555e-15 m, and VFX scale error 5.465e-17. All frame and still receipts are checked for selected actor, hidden actor mounts, active actor lookup, frozen base/overlay clocks, native action weights, bridge records and local q, feet markers, fitted 2 mm forward socket, raw MuzzleBurst clock and scale. Only the selected actor is visible. Cancelled actors cannot retain a visible flash.

At exact cut, each panel is compared against its own outgoing raw pose: largest Muzzle gap is 2.221e-16 m default and 1.176e-13 m rapid. Rapid C has a 0.261337 m Muzzle difference *between* modes because their B histories already differ; this is not a cut continuity error. The .12 s bridge has ended before .13 s aim and .18 s fire. Native still identity across panels is checked after the selected bridge; no carried VFX time or hidden mount survives a cut. Default A fires .42–.44 s then cancels exactly at B; B fires .62 s. Rapid A/B fires are suppressed and C fires .50 s.

Both mathematical JSON and CSV outputs were reproduced byte-for-byte in fresh verifier processes; see `reproducibility.json`.

## Encoded and visual evidence

Every encoded frame PTS and report timeline is checked. Largest PTS residual is 0.334 microseconds. Segment mapping, all exact still IDs/times/dimensions/hashes, active/flash timeline and video hashes pass. The sampled encoded scene luma is compared with exact stills and a different-pose control (HUD excluded). All 10 comparisons favor the intended still. Examples: default cut-B 0.5x SSIM .988985 versus initial-pose .869586; rapid cut-C 0.5x .978774 versus .895384; rapid last-burst 1x .987810 versus flash-end .910153. Encoded cut samples are explicitly selected at/after the boundary; their phase offsets are recorded, not assumed to be exact-cut images.

The reviewer actually opened both exact-still sheets (39 cells), both decoded sequence sheets (32 cells), four full-resolution exact images, and four full-resolution decoded images. Default cut B retains the raised arm and cancels the old flash. Rapid C visibly differs between carry histories, then returns to matching native aim/fire/burst. The opened images show attached bursts without a visible detached flash or duplicate rig silhouette. Per-case `media/media-visual-review.json` records precisely opened files and their hashes. No continuous playback or general smoothness judgement is claimed.

## Reproduction

Set `REPO` to the repository checkout, `MEDIA_ROOT` to the directory containing frozen `default` and `rapid` render directories, and `OUT` to a writable scratch directory outside the repository. Run from this package directory. Node uses the repository's installed Three r170; Python requires Pillow and ffmpeg/ffprobe on PATH.

```sh
node verify-render-math.mjs "$REPO" "$MEDIA_ROOT/default" "$OUT/default/render-math-verification.json" b05c117389a6fd0b7d42405ec43cbbbe043972721f9f33bc96c365978d6f59a8
node verify-render-math.mjs "$REPO" "$MEDIA_ROOT/rapid" "$OUT/rapid/render-math-verification.json" 4accc6bfbf2ee075b10abfff68c9fc8f557cf9ab8eb50644bacf44ab50d64798
python3 verify-media.py "$MEDIA_ROOT/default" "$OUT/default/media" "$REPO" b05c117389a6fd0b7d42405ec43cbbbe043972721f9f33bc96c365978d6f59a8
python3 verify-media.py "$MEDIA_ROOT/rapid" "$OUT/rapid/media" "$REPO" 4accc6bfbf2ee075b10abfff68c9fc8f557cf9ab8eb50644bacf44ab50d64798
```

The finite candidate is the helper recorded by the renderer as SHA-256 28809d49f3bf460016dd7b41c57015926e1b405e502da362d0463b022c56f1d7, recipe 038fa1971d5177bfe53a8f02ce630362630b8af80a4add961bb67f43feb0eb2e. Report bytes, raw GLBs and audit imports are checked here; candidate source/factory correctness and finite velocity convergence are separate core-review evidence.

| Input | SHA-256 |
| --- | --- |
| default report | b05c117389a6fd0b7d42405ec43cbbbe043972721f9f33bc96c365978d6f59a8 |
| rapid report | 4accc6bfbf2ee075b10abfff68c9fc8f557cf9ab8eb50644bacf44ab50d64798 |
| default MP4 | 8f243ee020bfe720ee771f7f9278c964d4c566afad32a24ef9e53ce8a1cbd79a |
| rapid MP4 | 9ebd4e48e338bfd12d1b43715efc0a1877161782e9185a3b5e3ba90cfe7753c3 |

Limits: finite default/rapid preview only; no universal C1 theorem, natural-motion/art approval, continuous collision/contact/aim proof, controller/weapon cadence, runtime allocation/performance or G1 acceptance. No new provider/generation/payment jobs. `DELIVERABLES.txt` lists retained files; `SHA256SUMS` covers that list excluding itself.
