# Unit-K moving-source blend · independent media review

**PASS within technical media scope; DRAFT / REVIEW ONLY.** The final report SHA `6c1f494b2ef4a8432d584fba7f4d523618f6ed69c8a54efe46cfc8a087a4252b` and movie SHA `85df9c7f5acdb06b6d83872f1ee7f5d941e8935578a893a67d128b197516c5b1` are pinned. No worker helper, builder or audit is imported.

All **392 frame records × two panels + 12 still records × two panels = 808 mixed poses** match independent raw-track/weighted-local-pose/FK/inverse-bind rigid-foot skinning. The core reviewer's independent `blend-math.mjs` is reused; this media audit separately calibrates 24 mixed poses against actual Three r170: max world-matrix error 1.222e−15 and rigid-foot Y error 8.605e−16 m. All-panel maximum errors are clip phase 2.22e−16 s, weight 9.99e−16, bone position 1.055e−15 m and foot Y 1.388e−15 m. See `render-math-verification.json` and `.csv`.

Left and right panels are manual **LINEAR / QUINTIC effective weights**, respectively. Both use moving source Fall at phase0.4, target Land, fade0.12s, pre-roll0.1s and post-hold0.2s. Fall continues unpaused even at weight0; Land clamps at its packed endpoint. The one-shot seek receipt may retain effective-time-scale getter1 on the first clamp tick while targetPaused=true; this is explicitly checked, not confused with continued target playback. Source GLB `c036e1…971` and both model roots/display offsets remain unchanged/zero. This is not native crossFadeTo media; native equivalence belongs the separate core diagnostic.

The movie is **H.264 /1280×720 /60fps, 392 decoded frames /6.533333s**. Four three-quarter/side ×1×/0.5× segments include 15 end-hold frames each. Every declared frame/timestamp/envelope weight and all encoded PTS are checked; max PTS quantization error is0.334µs. Two 640×720 viewports share the same camera and timeline without shifting either model.

Decoded side quarter frames204/283 compare with the exact quarter still at scene-luma SSIM **0.989479 /0.991719**, above later-fade pose samples **0.948773 /0.940434**. Both nearest quarter samples are3.333ms after the exact still; these are lossy/quantized comparisons, not pixel-exact images. Metadata, mappings and decoded crosschecks are in `media/media-verification.json` / `media/media-timeline.csv`.

Actual visual inspection opened the 12-cell exact-time still sheet, 16-cell decoded half-speed sequence and full-resolution decoded side quarter at0.5×. The samples show readable source-to-Land stance recovery, assembled limbs/cannon and the same final target stance. No obvious joint collapse or cannon-through-torso was seen in these samples. Envelope differences are subtle in overview thumbnails; no subjective smoothness verdict or continuous real-time viewing is claimed. Exact coverage is in `media/media-visual-review.json`.

This media verifies only the default phase0.4/fade0.12s recipe. Eight longer0.36s advisory cases from the core study are not rendered here. Finite sampled images/math do not accept contact, gravity, collision, self-intersection, art/timing, gameplay or G1.

## Reproduce

Use installed Node24/Three r170, Python3/Pillow and ffmpeg/ffprobe; no installation or provider call. Keep scripts and the two independent math libraries together. Output paths must remain outside the repository.

```sh
node verify-render-math.mjs /path/to/repo /path/to/ST-22-54/media /path/to/scratch/render-math-verification.json
python3 verify-media.py /path/to/ST-22-54/media /path/to/scratch/media /path/to/repo
```

Scripts produce numeric receipts. Visual observations require opening the generated images again. No source/runtime or repository files were edited by this reviewer.
