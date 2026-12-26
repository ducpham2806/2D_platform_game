# ST-22-58 · independent pose-carry media review

**PASS within the default technical draft scope.** The recorded pose, event, actor-selection and moving-MuzzleBurst receipts agree with independent raw GLB reconstruction. Encoded timestamps and inspected image samples agree. This is a finite C0 study, not continuous smoothness, C1, art, gameplay or G1 acceptance.

## Inputs and default case

| Input | SHA-256 |
| --- | --- |
| `pose-carry-render-report.json` | `3f2f292ee38bad8c1880694326bcfeb2b9c6c5b8339ae4dd2f7399ffc2773740` |
| `shoot-pose-carry-vfx.mp4` | `9d039a650a9a45705d6bc290b4e5f93908a46d142593a81f6135e6d29032e485` |
| Source Land-Plant GLB | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| Fitted VFX GLB | `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f` |

The movie compares **hard restart left / pose carry right**, both retaining the same immediate-restart schedule: A@0.24s and B@0.44s, base phase0.6/fade0.36/quintic. B starts0.44s and fires0.62s in both panels. The old A flash ends at replacement0.44s in both panels, even though the candidate preserves its outgoing local arm pose at that instant.

The candidate blends captured ArmR/ForearmR quaternions toward the live incoming native pose for0.12s, ending0.56s before the second aim window0.57s/fire0.62s. Base clocks remain global; only the selected cloned rig is visible. This adapter is for finite review, not runtime allocation/performance architecture. Rapid-repeat, equal-time, duplicate and other non-default fixtures belong to the separate core review; only this default pair is rendered here.

## Independent math

`pose-carry-math.mjs` independently computes the restart plan and recursively captures the last actually visible outgoing pose. It uses raw native animation sampling and local quaternion slerp, not Worker/helper or parent-renderer imports. The verifier imports immutable raw GLB/FK/skinning/overlay modules from `ST-22-56/media-review/` by repository path and checks their explicit hashes.

`verify-render-math.mjs` covers **548 frame reports +19 still reports ×2 =1,134 panel receipts**, with **3,402 per-actor visibility/mount records**. It checks current/pending IDs, global clocks and native weights, carry alpha/snapshot metadata, half-open fire/flash windows, the recorded Pelvis/Muzzle/ankle markers, rigid-foot minY, root identity, active Muzzle axes/anchor, wrapper offset and source MuzzleBurst time/scale. Each sample has exactly one visible rig; hidden rigs have hidden mounts.

At the exact default replacement0.44s, old-shot continuation versus hard-restart Muzzle differs by **551.369129mm**. Candidate Muzzle gap is **2.220e−16m** to that outgoing continuation. These are the default preview's same-time marker comparisons, distinct from the core grid's worst result. Both old flashes are OFF. Seven exact stills—first fire, bridge end, second aim start/fire/burst/flash end and shot end—have identical recorded Muzzle/foot/FX data across panels once carry is absent or complete.

Independent actual Three r170 calibration uses12 character poses and6 VFX-scale samples: matrix error≤1.333e−15, rigid-foot Y error≤8.021e−16m. Analytic expanded weights differ from reported native Horner weights by≤2.554e−15; analytic carry alpha differs by≤1.222e−15 and captured-quaternion components by≤1.111e−16. Analytic recorded-marker reconstruction has maximum bone-position gap **0.118nm** and foot Y gap1.916e−15m. After checking those weights, reconstruction with the verified per-binding double weights agrees within1.166e−15m for recorded bones and1.624e−15m for foot Y. These are separate precision checks, not universal bit-exact or continuity claims.

Socket-vector error≤9.437e−16m and FX-scale error≤1.111e−16. The fitted wrapper remains2mm along the **selected actor's** Muzzle +Y, with effect +Z mapped to that axis. Flash is absent during carry, and the source-native pose is restored before the new aim/fire window. A new fire cannot inherit a hidden old rig's effect.

## Encoded and sampled visual evidence

`verify-media.py` checks **548 H.264 frames /1280×720 /60fps /9.133333s**, all encoded PTS (maximum error0.334µs), every declared frame-to-phase mapping, all19 still dimensions/paths/hashes, and four view/rate segments with15 final hold frames each.

The nearest1× sample to replacement is before the hard cut, so comparison uses the **first encoded frame at or after** replacement: elapsed0.45s at1× and0.441666667s at0.5×. The following SSIM comparisons exclude the HUD and support sample correspondence; they are not art-quality scores.

| Sample | SSIM to exact still | Different-pose control | Time difference |
| --- | ---: | ---: | ---: |
| Side replacement1× | .974776 | .935802 | +10ms |
| Side replacement0.5× | .988967 | .935453 | +1.667ms |
| Second burst1× | .982867 | .940215 | −3.333ms |
| Second burst0.5× | .983119 | .940192 | −3.333ms |

Direct inspection opened the19-still sheet,16-decoded-frame sheet, exact replacement-before/replacement images, and full-resolution decoded replacement/second-burst images. Just before replacement both raised arms have attached flashes. At replacement the hard arm drops toward native base, while the candidate retains the outgoing raised arm; **both flashes disappear**. During the inspected carry samples the candidate approaches the incoming pose. At the later second burst both panels display the same pose with VFX attached to their muzzle. Lower-body stance aligns in these inspected pairs. No duplicate rig silhouette or detached ghost flash was visible in these samples.

`media/media-visual-review.json` records the opened-image hashes and limited observations. Neither stills nor sampled decoding establish continuous velocity/C1, natural movement, self-intersection, aim acceptance, collision/support/contact, gameplay cadence, full-state cancellation, real-device performance or G1 readiness.

## Reproduction and provenance

Requires repository Three r170, Node24, Python3/Pillow and ffmpeg/ffprobe. Use external output directories; source media lives at `04-Dev-Plan/qa/ST-22-58/media`.

```sh
node verify-render-math.mjs /path/to/repo /path/to/repo/04-Dev-Plan/qa/ST-22-58/media /path/to/external/render-math-verification.json 3f2f292ee38bad8c1880694326bcfeb2b9c6c5b8339ae4dd2f7399ffc2773740
python3 verify-media.py /path/to/repo/04-Dev-Plan/qa/ST-22-58/media /path/to/external/media /path/to/repo 3f2f292ee38bad8c1880694326bcfeb2b9c6c5b8339ae4dd2f7399ffc2773740
sha256sum --check SHA256SUMS
```

No repository source, model, runtime, controller, provider job or G1 state was edited by this reviewer. `DELIVERABLES.txt` lists only retained review files, excluding scratch/reproduction directories and logs.
