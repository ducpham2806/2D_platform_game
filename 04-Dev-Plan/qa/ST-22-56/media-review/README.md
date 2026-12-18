# ST-22-56 independent overlay media review

**PASS within the default technical draft scope.** Independent raw GLB math, encoded timestamps and sampled visual evidence agree with the paired full-body/right-arm Shoot media. This review does not grant G1 approval.

## Pinned inputs

The input directory is `04-Dev-Plan/qa/ST-22-56/media` beneath the game repository.

| Input | SHA-256 |
| --- | --- |
| `overlay-render-report.json` | `8b418ae18058e5eabd2423cee5bcdac384519fb8b9ef63eda1903c3c80a39c10` |
| `shoot-overlay-vfx.mp4` | `1985916e97836bfa0b4c350040c6c11cfc625ee9b68e0cce65ede77fb959a7cb` |
| `Unit-K-Land-Plant-draft.glb` | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| `Unit-K-VFX-fit-study.glb` | `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f` |

The left panel is the full-body Shoot diagnostic; the right applies Shoot only to `ArmR.quaternion` and `ForearmR.quaternion`. Both retain the same phase .6/fade .36 quintic retimed Fall→Land base and Shoot trigger .24. Shoot lasts 0.6000000238418579 s. This is a partial-body overlay, not whole-state cancellation.

## Math coverage and precision

`verify-render-math.mjs` uses independent raw GLB sampling, blend/retime equations, FK and rigid skin-foot minima. It imports no Worker helper. Its own Three r170 calibration covers 24 character poses and six source MuzzleBurst scale samples. It verifies all 476 movie reports and 14 still reports in both panels: **980 panel poses**, including clocks, envelope, per-binding weights, root/bone positions, feet, muzzle attachment, axes, event visibility and VFX scale.

The independently expanded quintic schedule differs from the recorded Horner-form schedule by at most 2.3315e-15 in weights. Non-unit exporter quaternions make flat-slerp branches sensitive to those last bits. Independent analytic-schedule reconstruction differs by at most **14.592 nm in bone position / 18.542 nm in foot Y**, below the explicit **1 µm** roundoff budget. After checking those analytic weights and clocks, reconstruction with the verified recorded per-binding double weights agrees within 1.222e-15 m for bones and 1.624e-15 m for foot Y. These are different checks; the analytic reconstruction is not claimed to match at 1e-15 m.

Actual Three calibration errors are ≤1.222e-15 for world-matrix elements and 8.021e-16 m for foot Y. Source VFX scale calibration error is ≤5.465e-17. Across media, socket-vector error is ≤9.437e-16 m and VFX-scale error ≤1.111e-16. The VFX mount is 2 mm along the current muzzle's +Y, with source wrapper rotation/scale retained; mount +Z maps onto that axis. Its event window is absolute elapsed **[.42, .62)**, with the independent source MuzzleBurst clock restarted at fire. Hidden instances restore source defaults. World +Z aim is observed, not used as the old Idle aim acceptance threshold.

The sampled side witness is frame 368 at elapsed .275: right foot −6.012151 mm in the full-body diagnostic versus +32.449849 mm in the masked panel. This is the worst rendered side-frame sample, not a continuous or global-grid minimum and not a pixel-depth measurement.

## Encoded and visual evidence

The H.264 movie decodes to **476 frames, 1280×720, 60 fps, 7.933333 s**. Every encoded PTS agrees with frame/60 within 0.334 µs. Three-quarter/side views each run at 1× and 0.5× with 15 final hold frames per segment. All declared frame timelines and 14 still metadata/SHA records pass.

Selected decoded scene-luma comparisons exclude the headings/HUD. Each intended witness/burst sample scores above its different-pose control; these scores are correspondence evidence, not an art-quality threshold:

| Sample | SSIM to exact still | Different-pose control | Phase offset |
| --- | ---: | ---: | ---: |
| Side witness 1× | .941802 | .892104 | +8.333333 ms |
| Side witness 0.5× | .990883 | .893067 | 0 ms |
| Three-quarter burst 1× | .983846 | .944928 | −3.333333 ms |
| Three-quarter burst 0.5× | .984130 | .945140 | −3.333333 ms |

`media/media-visual-review.json` records direct inspection of the 14-still sheet, 16 decoded half-speed frames, and full-resolution decoded burst/witness. Selected poses show coherent limbs, attached flashes and the intended masked-leg difference. No continuous movie playback, continuous extrema, smoothness/art acceptance or collision/contact validation is asserted. The flash at its final pre-end sample can be extremely small; visibility/event correctness also comes from the math receipt.

## Reproduction

Requires Node with the repository's Three r170 dependency installed, Python 3 with Pillow, and ffmpeg/ffprobe. Use an output directory outside the repository. From this review directory:

```sh
node verify-render-math.mjs /workspace/work/2D_platform_game /workspace/work/2D_platform_game/04-Dev-Plan/qa/ST-22-56/media /workspace/work/reproduce-overlay-media/render-math-verification.json 8b418ae18058e5eabd2423cee5bcdac384519fb8b9ef63eda1903c3c80a39c10
python3 verify-media.py /workspace/work/2D_platform_game/04-Dev-Plan/qa/ST-22-56/media /workspace/work/reproduce-overlay-media/media /workspace/work/2D_platform_game
sha256sum --check SHA256SUMS
```

Scripts create verification receipts and derived decode sheets only. No repo file, source GLB, controller, runtime, provider task or G1 status was changed. `DELIVERABLES.txt` lists this independent review package; the source movie/14 source stills remain in the pinned archive.
