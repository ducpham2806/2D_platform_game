# Unit-K Land target-lock · independent media review

**PASS within technical media scope; DRAFT / REVIEW ONLY.** Authoritative archived report SHA `252f078d8845f7b4c6d5a778e03c78c49d536ccb096fd22788612af3bb141de3` and movie SHA `32a1058229569f17e114a88cf20a0a4395659df1cf07113a36e85923edbc8082` were checked. No worker builder, controls or audit implementation was imported.

`render-math-verification.json` checks **all 680 movie frame records + 12 exact-time stills** with independent raw GLB sampling/FK/inverse-bind rigid-foot skinning. Fall/Idle use the pinned previous Land11 source (`c2906f…874`); new Land uses candidate `c036e1…971`. Phase error is **0**. Maximum bone-position error is **8.882e−16 m**, foot-Y error **9.535e−16 m**. Additional actual Three r170 calibration covers six source Fall/Idle poses and seven candidate Land poses around plant/end; matrix error ≤1.222e−15 and foot Y ≤8.605e−16 m.

Four segments show three-quarter/side ×1×/0.5×: one Fall cycle, Land once, paused Idle0 hold0.3s and15 extra end-hold frames. Zero display offset, identity root and every `air-recenter`/`target-lock` label were independently checked. Plant is the packed time **0.300000011920929 s**, Land duration **0.600000023841858 s**. `landStageCounts` includes both movie records and stills. A movie sample displayed as0.300000s can remain just before the packed plant time; the exact-time `plant-at` still separately verifies the boundary.

`media/media-verification.json` verifies **680 decoded H.264 frames / 11.333333s / 60fps / 960×540**, all680 timeline records and every encoded PTS timestamp (max error0.334µs). Side recovery decoded frames415/609 match the separate exact-time recovery still at scene-luma SSIM **0.993587 / 0.994642**, versus airborne-approach samples **0.940589 / 0.941804**. Recovery encoded samples differ from exact still phase by−29.8ns. These lossy, quantized comparisons are not pixel-exact claims.

Visual inspection opened the12-cell exact-time still sheet,16-cell decoded half-speed sequence and full-resolution side recovery at0.5×. Samples show airborne foot recenter, transition into a consistent stance and recovery toward Idle, with assembled limbs and cannon. No obvious collapsed joint or cannon-through-torso was seen at these samples. Target-lock is an authored asset constraint; sampled appearance does not certify physical contact, impact, self-intersection, anatomy, natural pacing or G1. The reviewer did not watch a continuous real-time movie. Full-clip drift/contact constraints and comparison with the old Land are the separate core review's scope.

## Reproduce

Use Node24/Three r170 installed in the repo, Python3/Pillow and ffmpeg/ffprobe. Keep the scripts beside `gltf-audit-lib.mjs`; outputs must be outside the repository. Pass the archived media directory and frozen candidate/settings explicitly:

```sh
node verify-render-math.mjs /path/to/repo /path/to/ST-22-53/media /path/to/Unit-K-Land-Plant-draft.glb /path/to/preview-settings.json /path/to/scratch/render-math-verification.json
python3 verify-media.py /path/to/ST-22-53/media /path/to/scratch/media /path/to/repo
```

The scripts produce numeric receipts. Repeat visual inspection by opening the generated images. No repository/runtime/provider files were edited, dependencies installed or paid generation requested by this reviewer.
