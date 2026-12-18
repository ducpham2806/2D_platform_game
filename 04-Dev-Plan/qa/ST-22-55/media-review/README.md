# Unit-K target-clock retiming · independent media review

**PASS within default technical media scope; DRAFT / REVIEW ONLY.** The final archive report SHA is `6857d395fd447bc6543e153b407c8511099532f43e3cd92f0b5e6068443517f2`; movie SHA is `58d73435d2df8261e2eae41d88d22f9e8cbf0f375fed723a8e7bd138c805d690`. Source GLB remains `c036e1cf…f971`. No Worker helper/audit is imported.

## Numeric and encoded evidence

`render-math-verification.json` verifies **all 466 frames × 2 panels + 12 exact-time stills × 2 = 956 mixed poses**, using independently authored raw track sampling, weighted PropertyMixer/FK/inverse-bind skinning and target-clock functions. Maximum clip phase error is `2.22e−16 s`, weight/clock errors are0, requested-speed error `6.66e−16`, bone-position error `1.166e−15 m`, rigid-foot minimum-Y error `1.554e−15 m`. The reused independent math was separately calibrated here on28 actual Three r170 mixed poses around fade/catch-up/event/end times: world matrix max `1.333e−15`, foot Y `1.154e−15 m`.

Left/right have the **same** source phase0.6, requested fade0.36s and linear envelope. Left Land uses its unretimed clock; right Land intentionally slows to0.5× during fade and then catches up over0.12s. Both Fall sources stay unpaused even at weight0. The mapped plant/end are checked: asset plant0.300000011921s becomes elapsed0.510000011921s on the right; asset end0.600000023842 becomes elapsed0.810000023842. Effective target time scale after clamp, requested instantaneous clock speed and seek interval-average scale are checked separately. This is custom retiming, not native `warp=false` equivalence or identical asset phase at identical wall time.

Four segments are three-quarter/side ×1×/0.5×, with15 extra end-hold frames each. Zero display offsets and scene roots are verified in both scenes. The encoded file is H.264/1280×720/60fps, **466 decoded frames /7.766667s**. All466 frame mappings and encoded PTS timestamps pass; max PTS quantization error is0.334µs.

The sampled floor witness is independently confirmed as the worst baseline foot Y **among rendered side frames only**: source frame255, elapsed0.266666666667s. Baseline right foot Y is−7.593749mm, right-panel retimed foot Y+25.477202mm. This time is **before** baseline plant0.300000011921s: the dip already occurs during blended approach, not only after plant. It is not a continuous-extrema claim or pixel-based depth measurement.

Decoded side witness frames255/360 match the separate exact-time witness still at scene-luma SSIM0.991475/0.991883, above different fade-end pose samples0.912476/0.914047. Both encoded witness times match the exact still time. These are lossy sampled pixel comparisons, not pixel-exact verification.

## Sampled visual observations

Opened the12-cell exact-time still sheet,16-cell decoded half-speed sequence sheet, and full-resolution decoded side witness at0.5×. The two panels show coherent assembled limbs/cannon, an intentional difference in target phase and a later right-panel recovery to Idle. No obvious collapsed joint or cannon-through-torso was seen in these finite samples. The witness caption and independently verified numbers expose negative baseline versus positive retimed foot Y; the shallow floor dip is not judged as an exact millimeter depth from pixels. Overview labels sit below thumbnails; full-resolution media remains available separately.

This reviewer did not watch a continuous real-time movie or approve aesthetics/smoothness. Only default phase0.6/fade0.36/linear is rendered here; the broader preset grid belongs to core review. Numeric/encoded/sampled visual checks do not establish continuous collision, planted-foot support, world contact, natural landing timing, runtime integration or G1. The retimed recovery is later by0.21s, an explicit timing tradeoff.

## Reproduce

Use Node24/Three r170 installed in the repo, Python3/Pillow and ffmpeg/ffprobe. Keep these scripts and independent math libraries together. Outputs must be outside the repository.

```sh
node verify-render-math.mjs /path/to/repo /path/to/ST-22-55/media /path/to/scratch/render-math-verification.json 6857d395fd447bc6543e153b407c8511099532f43e3cd92f0b5e6068443517f2
python3 verify-media.py /path/to/ST-22-55/media /path/to/scratch/media /path/to/repo
```

Scripts generate numeric receipts, not visual conclusions. Repeat visual inspection by opening generated images. No source/runtime/repository edits, providers, paid generation or installations are used by this reviewer.
