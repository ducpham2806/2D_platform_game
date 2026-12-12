# Unit-K source Idle@0 / left-hand evidence — ST-22-78

**AI_DRAFT_NOT_HUMAN_APPROVAL.** Separate supplement for ART77-06/07. The frozen ST77 packet/statuses remain unchanged; `modelArtAccepted=false`, `humanFeedbackCollected=false`, G1 `OPEN_NOT_ACCEPTED`. Native Idle@0 is an author-specified clip frame, **not verified neutral/T-pose/bind pose**. No asset or game runtime was changed.

Read [followup.md](followup.md) / [followup.json](followup.json) for two draft observations and outstanding human questions. All six retained PNGs and selected primary concept plus auxiliary front/left references were actually opened for the AI draft observations. Primary concept selected 03 December: white porcelain/petrol/cyan, large left shoulder, right cannon, left hand. Existing references are pinned in `input-pins.json` and not duplicated.

## Reproduce, with installed tools only

```sh
node /path/to/idle-hand-review/capture.mjs /path/to/2D_platform_game /path/to/FRESH_EXTERNAL_OUT
```

The output must not exist, must be outside the repo, and must have no symlink ancestor. The CLI validates input/script SHA256 pins and canonical production document at Git `bad781e42cdb0638db3b184e72ce10e656d49937`, then creates ephemeral `_probe/` HTML/module/source metadata, a local HTTP server and 6 captures/reports only inside that fresh output. It does not install anything, run a provider, alter source, expose a persistent viewer, or retain a duplicate GLB/build/site archive in this packet. The server serves original GLB bytes and installed Three modules read-only. Browser/server are closed in `finally`.

Verified environment: Node `v24.22.3`, Three `0.170.0` (r170 GLTFLoader/SkeletonUtils + BufferGeometryUtils, exact source pins), Playwright/Playwright-core `1.65.2`, Chromium `/usr/bin/chromium` `156.0.8078.79`. Vite `8.3.5` is installed/pinned but not needed by this native HTTP capture. PNG byte reproducibility is limited to the same rendering environment; stable JSON/PNG hashes omit run port/path/time.

## Exact source and pose semantics

The original `../land-plant-study/Unit-K-Land-Plant-draft.glb` SHA256 is `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`. Raw source has one mesh/six primitives, thirteen skin joints and eleven clips; loader produces six SkinnedMesh objects/6832 position vertices. The unique native `Idle` clip has duration `1.2000000476837158`, 39 channels over 13 joints with first times 0. Clone scene before constructing exactly one `AnimationMixer`; activate one source Idle action at time 0, weight 1, then update **0** once. Action has effective timeScale 1 but no loop/RAF/elapsed-time updates occur. No carry helper, pose editing, overlay, FX or MuzzleBurst is loaded.

`pose-report.json` retains all 39 first keys, expected endpoint reconstruction, all 13 raw joint + Muzzle local TRS/world matrices, source filename/SHA, mesh/resource counts and disposal. Actual maximum local TRS and world-matrix residual to raw first keys is 0 in this run, tested with numerical tolerance 1e-7. It is an endpoint calculation, not an art tolerance. Source nodes/clips/material semantic fingerprints remain unchanged across views, wall-time hold and disposal. Materials are cloned with identical semantic properties; geometry/clip data remain shared read-only. One owned rig is rendered with one mixer/action, while the source/template is retained; this does not mean one rig total in memory. Stop/uncache/remove owned root/mixer and dispose owned materials/renderer, then close page/browser/server. No GPU/GC/performance claim.

## Six original images and framing

Each full-page screenshot is original PNG 1280×800/DPR1. A 96px noninteractive DRAFT/source/view caption leaves a 1280×704 render viewport. No image cropping/editing or material override. Four full-body views +Z, −Z, +X, −X use shared actual Idle0 deformed-world bbox center and distance. Two outside-left obliques (+X/+Z and +X/−Z, slightly above) frame cẳng/bàn tay; those camera names do not identify anatomical palm/dorsal surfaces.

Source76 settings are preserved for coherence: background `#0d2029`; hemi `0xd5f4ff/0x26302b` intensity 2.5; key `0xfff2d6` at (3,5,4) intensity 3 fixed in world space; ACES exposure 1.15/SRGB; source76 floor/grid. All cameras FOV40°, upY, near0.05/far40. Exact target/position/quaternion/viewport/frustum projections are in `framing-report.json` and `capture-report.json`.

Actual 6832 deformed vertices define body bounds. Forearm.L weight >0.5 region has 842 vertices; its lower 45% world-Y band has 624 and defines the close camera target/radius. This is a **framing heuristic**, not anatomical finger segmentation. Original Arm.L and Forearm.L positions are on world +X. Four fullbody frusta contain all 6832 vertices; both detail frusta contain all 624 lower-band vertices and intentionally crop the body/upper forearm. These finite/frustum checks do not prove unoccluded fingers, geometry quality or all poses. Shadows/partial occlusion remain visible. No proportion/IoU/palette or art acceptance metric is asserted.

## File map and review state

`capture.mjs` + `probe.mjs`: portable ephemeral capturer. `input-pins.json`: frozen source77 packet, source76 settings/code, model/concept/aux refs, installed modules, script hashes, canonical production document. `pose-report.json`: native source endpoint/runtime/disposal. `framing-report.json`: deformed bounds/cameras/projections. `capture-report.json`: six PNG hashes, pose identity and errors/network. `followup.*`: two new draft evidence records only. `DELIVERABLES.json` + `SHA256SUMS`: closed packet inventory (manifest excludes itself/SHA to avoid recursion; SHA includes manifest).

Independent fresh Reviewer is pending at source freeze; same-author self checks do not approve art. The packet does not resolve ART77-06/07 by hash match. Human feedback, profile view/art acceptance, future mesh/animation/VFX quality and G1 remain NOT VERIFIED/open. [QA ST-22-78](../../../../../04-Dev-Plan/qa/ST-22-78/README.md) records integration review separately; canonical docs may append later while this source packet remains frozen.
