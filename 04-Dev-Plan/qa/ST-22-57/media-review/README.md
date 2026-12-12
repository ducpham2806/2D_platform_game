# ST-22-57 independent retrigger media review

**PASS within the default technical draft scope.** Independent raw GLB pose/FK/skinning and a separate finite request schedule agree with all recorded panel poses. Encoded timestamps and sampled decoded images also agree. This does not select a game weapon policy or grant G1 approval.

## Inputs and scope

| Input | SHA-256 |
| --- | --- |
| `retrigger-render-report.json` | `5eaf020d8c1acc32ebab7711d01dc2b2e51e0b987b7b01768b62ff204c86d9d3` |
| `shoot-retrigger-vfx.mp4` | `2081eca862351d8c16c1b6d63fa1396484d22c721ed1f54d88db3d2b677a0996` |
| Land-Plant source GLB | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| Fitted VFX source GLB | `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f` |

The movie compares **restart left / complete-shot queue right**. Both panels use right-arm Shoot on the same phase .6 / fade .36 quintic retimed Fall→Land base, with requests A@.24 and B@.44. Global base time is never rebased at a request.

- Restart cuts A's flash to **[.42,.44)**, then B fires at .62. Its immediate arm pose cut is intentional diagnostic evidence.
- Queue keeps A's flash **[.42,.62)**. B begins at .840000023842 and fires at 1.020000023842, adding **.400000023842 s request latency**.

Each panel has a base rig plus one rig per request, selected by the finite schedule. The report exposes the selected actor and all per-actor visibility/mount states. This is a cloned-rig review adapter, not runtime/performance architecture. Exact event/replacement tie fixtures belong to the core study; this default movie does not render those additional cases.

## Independent math

`verify-render-math.mjs` imports the immutable raw GLB, blend, retime and overlay math from `ST-22-56/media-review/` by repository path, with explicit library hash checks. It imports **no Worker or render helper**. `retrigger-math.mjs` separately computes the finite schedule.

The audit covers **692 movie frame reports +19 still reports ×2 panels =1,422 panel poses**, plus **4,266 per-actor visibility/mount records**. It checks request starts/ends/delays, active/pending IDs, fire ledger, half-open effective flash windows, global source/Land/Shoot clocks, weights, body/feet, current selected Muzzle, wrapper axes/offset and source MuzzleBurst scale/time. Inactive actors have hidden mounts; exactly one rig is visible per panel/sample.

Its own actual Three r170 calibration covers12 character poses and6 VFX scale samples. Calibration matrix error is ≤1.222e−15 and rigid-foot Y error ≤8.021e−16 m. Independently expanded envelope weights differ from the report's Horner-form weights by ≤2.554e−15. Analytic reconstruction differs by ≤**.118 nm in recorded bone positions** and1.916e−15 m in foot Y, within the explicit1 µm numerical budget. After checking those analytic weights, reconstruction with the verified recorded per-binding doubles agrees within1.166e−15 m for bones and1.624e−15 m for foot Y. These are different precision checks.

Muzzle socket vector error is ≤9.437e−16 m and effect scale error ≤1.111e−16. The mount remains2 mm along the selected Muzzle's +Y, with source wrapper rotation/scale retained and effect +Z mapped to that axis. No stale duplicate-name socket lookup is used as a reference.

## Encoded and visual evidence

`verify-media.py` verifies **692 decoded H.264 frames /1280×720 /60 fps /11.533333 s**. Every encoded PTS agrees with frame/60 within.334 µs. The four segments are three-quarter/side at1×/.5×, with15 final hold frames each. All19 exact still paths, dimensions, timeline records and hashes pass.

At the discontinuous replacement, nearest1× encoded time is before the cut. The correspondence check therefore uses the **first frame at/after the cut**: .45 s at1× and.441666666667 s at.5×, compared with the earlier first-fire pose. This is deliberate boundary-side selection, not a claim of an exact .44 encoded frame.

| Sample | SSIM to exact still | Different-pose control | Phase offset |
| --- | ---: | ---: | ---: |
| Side replacement1× | .970200 | .931594 | +10 ms |
| Side replacement.5× | .989486 | .932688 | +1.667 ms |
| Queue second burst1× | .988306 | .984711 | −3.333 ms |
| Queue second burst.5× | .991966 | .988301 | −3.333 ms |

SSIM excludes headings/HUD and supports sample correspondence; it is not an art-quality threshold. Direct image inspection opened the19-still sheet,16-decoded-frame sheet, exact replacement-before/replacement, and full-resolution decoded replacement/queued second burst. The sampled restart arm visibly returns to base and its old flash disappears at replacement, while the queue keeps A's raised arm/attached flash with B pending. The later queue burst is attached to its muzzle; the restart panel has returned to base. Lower body stance aligns across panels in these samples. No duplicate rig silhouette or detached ghost flash was visible in the inspected samples.

`media/media-visual-review.json` records these limited observations and opened-image hashes. This review does **not** assert continuous playback/smoothness, continuous extrema, self-intersection, collision/support/contact, full-state cancellation, art acceptance or gameplay/G1 readiness. Only the default two-request case is rendered.

## Reproduction

Requires repository Three r170 dependencies, Node, Python3 with Pillow and ffmpeg/ffprobe. Output directories must be outside the repository. The source media directory is `04-Dev-Plan/qa/ST-22-57/media`.

```sh
node verify-render-math.mjs /path/to/repo /path/to/repo/04-Dev-Plan/qa/ST-22-57/media /path/to/external/render-math-verification.json 5eaf020d8c1acc32ebab7711d01dc2b2e51e0b987b7b01768b62ff204c86d9d3
python3 verify-media.py /path/to/repo/04-Dev-Plan/qa/ST-22-57/media /path/to/external/media /path/to/repo 5eaf020d8c1acc32ebab7711d01dc2b2e51e0b987b7b01768b62ff204c86d9d3
sha256sum --check SHA256SUMS
```

Scripts write derived verification/decode evidence only. No repository file, source model, runtime, controller, provider job or G1 state was changed by this reviewer.
