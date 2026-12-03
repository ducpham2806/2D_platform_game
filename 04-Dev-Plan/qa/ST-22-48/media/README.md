# Unit-K temporal comparison media — DRAFT / REVIEW ONLY

These two videos compare the immutable recovered motion library (left) with the immutable local two-pair clearance derivative (right). They are offline deterministic render media, **not a new animation, Tripo output, gameplay playtest, human continuous-playback signoff or production/G1 approval**. Mesh/rig data and animation samplers are not edited.

## Reproduce

```sh
node render-temporal.mjs /path/to/2D_platform_game /path/to/output-outside-repository
```

Requires the existing Node/Three r170/Vite/Playwright installation under `game/node_modules`, `/usr/bin/chromium`, `ffmpeg` with libx264 and `ffprobe`. No provider, network service, account, credit or paid generation is used. Vite binds an ephemeral loopback port; it does not open the user's browser or expose a preview.

The source files are pinned to these SHA256 values and checked again after rendering:

- `motion-library-draft/Unit-K-Motion-Library-draft.glb`: `249131fbcf1a041f4c614acf6829411e4d8fdb650a629c82fb46eab33ecce7a8`
- `clearance-study/Unit-K-Motion-Clearance-draft.glb`: `2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f`

Paths above are under `05-Assets/prototype-3d/review/kai-unit-k/`. The output directory must be outside the repository. The optional third argument `--sheets-only` refreshes sampled contact sheets using an already successful output manifest, retaining the existing video metadata. `--jump-only` rerenders the Jump movie and all sheets while retaining a previously successful Pose_Check movie.

## Movies and frame provenance

- `pose-temporal-comparison.mp4`: full Pose_Check clip, full-body views.
- `jump-temporal-comparison.mp4`: full Jump clip, closer leg views.

Both are H.264/yuv420p, 960×540, 60 output frames/s. Each contains six consecutive segments: three-quarter at 1× and 0.25×, side at 1× and 0.25×, then rear at 1× and 0.25×. Every segment starts at clip time zero, samples the full original duration, clamps to the endpoint, and holds that endpoint for 15 additional frames (0.25 s). The next segment explicitly resets clip time to zero and changes its camera/speed label; this is **not a seamless animation loop**.

At 1×, source time increments by 1/60 s; at 0.25×, by 1/240 s. The final sample clamps to the exact Float32 clip duration. `ceil(duration / rate * fps) + 1` includes the endpoint; a duration slightly beyond a grid boundary can add a final clamped sample. The per-segment actual frame count/time is recorded rather than assuming an exact multiple of the nominal clip duration.

`temporal-render-report.json` includes immutable input fingerprints, rendering errors, segment frame/time boundaries, video SHA256 and independent ffprobe width/height/fps/decoded-frame counts. `Pose_Check-timeline.json` and `Jump-timeline.json` record every output frame's video time, source clip time, camera, speed, endpoint-hold flag and measured source/candidate foot minimum Y.

Playback uses Three r170 GLTFLoader/AnimationMixer with LoopOnce and clampWhenFinished. Every sample restores the source default transforms, sets the actual clip time, updates world matrices/skeletons and renders. Both panes use identical cameras, lighting and plane Y=0; source root/world motion is not added. Foot height checks cover all 300 Foot-weight ≥0.9 vertices per side. The numbers are asset-space measurements, not gameplay contact or collision findings.

## Sampled temporal sheets

The PNG sequences are read left-to-right, top-to-bottom. Each tile retains source/candidate labels and source clip time:

- `jump-takeoff-sequence.png`: 16 samples from 0–50 ms, including 0.521/2.083/4.167 ms and the correction release around 25/28.646/29.167/31.25/33.333 ms.
- `pose-activation-sequence.png`: 12 samples from 0.475–0.550 s.
- `pose-release-sequence.png`: 12 samples from 0.790–0.850 s, including the 0.825 s key neighborhood.
- `pose-terminal-sequence.png`: 12 samples from 1.450–1.500 s.

Exact times, individual frame paths and foot-height metrics are in the render report. These sequences support sampled pose progression inspection. They do not establish velocity smoothness, natural timing, anatomical limits or continuous collision/contact bounds. Use the independent temporal audit for quantitative angular/linear derivative findings. Keep all studies DRAFT until temporal authoring, other clip contacts, blending, concept/model acceptance and G1 are separately resolved.

## Archiving

Keep the script, this README, two videos, both per-frame timelines, four sequence sheets and `temporal-render-report.json`. Individual sequence frames may be retained as detailed evidence if desired. Do not vendor generated `index.html`, `.vite/` or dependency/cache directories. Read or decode final media before reporting them as reviewed; rendering/encoding PASS is not an animation-quality PASS.
