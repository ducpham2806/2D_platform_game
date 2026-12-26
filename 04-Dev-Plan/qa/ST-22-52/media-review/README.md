# Unit-K Land · independent media review

**PASS within technical media scope; DRAFT / REVIEW ONLY.** The final archive report SHA `a765253e147837d581ac02e50eac06fe9ef55aed7cee77dce79005d560d66288` and movie SHA `1ce62adb7e42e7b8f96bb1e4ee1b9206c5a5bd7bbb2791aea5f5bc8101b9223c` were checked. No worker builder/audit was imported.

`render-math-verification.json` verifies **all 622 frames + 11 exact-time stills** using raw GLB sampler/FK/inverse-bind skinning, independently of the renderer. Source Fall/Idle come from pinned Fall10; new Land comes from candidate `c2906f…874`. Phase error is0; maximum bone-position error is `9.992e−16 m` and foot-Y error `1.1394e−15 m`. The reused independent sampler was run against actual Three r170 on50 source poses and additionally7 Land poses; matrix errors stay≤`1.23e−15`, rigid-foot Y errors≤`8.61e−16 m`.

The four segments are three-quarter/side ×1×/0.5×: one actual Fall cycle, Land once, paused Idle0 for0.3s and15 extra end-hold frames. Display offset and scene root remain identity/zero. `media/media-verification.json` independently verifies H.264/960×540/60fps, **622 decoded frames /10.366667s**, every declared frame mapping, and all encoded PTS timestamps (max error0.334µs).

Decoded side mid frames373/543 compare with the separate exact-time mid still at scene-luma SSIM0.986714/0.993379, above different quarter-pose samples0.938502/0.939776. The1× nearest encoded mid is8.333ms later than exactmid; half-speed is within6ns. These are lossy/quantized checks, not pixel-exact claims.

Visual inspection opened the11-cell exact-time still sheet,16-cell decoded half-speed sequence, and full-resolution decoded side mid at0.5×. The samples show readable knee flex/recovery to Idle, assembled limbs/cannon and explicit foot recentering. No obvious collapse or cannon-through-torso was seen at these samples. Cell labels overlap tiny HUD text in the overview sheets; original media remains separately available. See `media/media-visual-review.json` for precise coverage.

The source stance is airborne/asymmetric. Feet move horizontally; no planted-foot, gravity, impact/contact controller, continuous collision, art/timing, gameplay or G1 acceptance follows from these checks. This reviewer did not watch a continuous real-time movie.

## Reproduce

Use Node24/Three r170 installed in the repo, Python3 with Pillow, ffmpeg/ffprobe. Keep these scripts beside `gltf-audit-lib.mjs`; output paths must be outside the repository.

```sh
node calibrate-fk.mjs /path/to/repo /path/to/scratch/fk-calibration.json
node verify-render-math.mjs /path/to/repo /path/to/ST-22-52/media /path/to/scratch/render-math-verification.json
python3 verify-media.py /path/to/ST-22-52/media /path/to/scratch/media /path/to/repo
```

The scripts establish numeric receipts; visual observations must be repeated by opening the generated images. No source/runtime assets or repository files were edited by this reviewer.
