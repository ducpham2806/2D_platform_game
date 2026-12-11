# ST-22-86 independent frozen-candidate artifact/runtime review

PASS, bounded to the frozen persisted DRAFT candidate, fixed QA85 grid and the explicitly inventoried authored domains. Zero human/art approvals; G1 OPEN. No export or runtime promotion.

Frozen candidate SHA256 `8dc90067aed37b30bc9974edf55295eca2caaf64858248bcd00a722c0b70d892` (3,942,552 bytes). Source GLB and original .blend are unchanged.

## Reproduce

First run the frozen Worker's **read-only** CLI on this same candidate into absent external directories. Never invoke create.py for this review:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 WORKER_PACKAGE/run.py REPO CANDIDATE FRESH_WORKER_RESULTS FRESH_RAW_STREAMS
PYTHONDONTWRITEBYTECODE=1 python3 REVIEWER_PACKAGE/run_review.py REPO WORKER_PACKAGE CANDIDATE FRESH_WORKER_RESULTS FRESH_RAW_STREAMS NEW_RESULTS NEW_TRANSIENT
```

All paths are absolute. Existing inputs must be nonsymlink. NEW_RESULTS and NEW_TRANSIENT must be absent, disjoint and outside REPO/WORKER_PACKAGE/REVIEWER_PACKAGE. Runs consume installed Blender4.3.2/importer4.3.47, Node24.22.3/Three r170 and Python3.12.14. No installs/network/provider actions. Each subprocess timeout is180s; review orchestration timeout540s. Config/cache directories are owned external transients, never HOME. Native uses freshly measured Bpy B0 seconds.

The five stable outputs to compare byte for byte are `audit.json`, `own-bpy.json`, `own-native.json`, `probe-comparison.json`, `preservation.json`. commands.json intentionally contains invocation-dependent paths. Raw points and caches are external and excluded from this compact packet.

## Independence and coverage

The separate fresh Worker reproduction shares Worker code and establishes repeatability only. The independent code imports no Worker modules. `audit.py`, backend probe structure and native loader logic explicitly adapt the pinned QA85 **reviewer** files (hashes in manifest), not Worker implementations. `authored.py` is new reviewer code. Installed Blender/glTF importer and Three engine implementations are shared tools.

The raw audit independently decodes the GLB and rebuilds the exact47-alias/45-row grid, checks all180 streams/6832vertices, all four effects, clocks/12near-key sides/collision04+05, ties/ranges/component witnesses, Muzzle/fixed3934/algebra and frozen84/85 controls. Numeric math.dist/math.fsum-vs-Worker Kahan reductions permit8binary64ULP only; coordinates, digests, clocks, ties and controls are exact.17reductions differ by oneULP, maximum6.938893903907228e-18; no art tolerance.

Own Bpy probes open the actual persisted new action, with **zero action copies/patches/saves**, for existing rows00,02,05,12,14,18,44. Own native probes use seven fresh SkeletonUtils clones/mixers and one setTime per row, including legitimate endpoint paused=true/cache1.28full coordinate digests/224selected coordinate triples, all clocks/Muzzle and64stored handles match.21evaluated meshes are cleared; all12saved actions, IDs, refs and exact opening are restored.

Own authored comparison opens original source and actual candidate, checking originals11actions, new130curves,64handle records/122othercurves, custom properties/UI and posemarkers, source-minus-new mesh/weights/triangles/attributes/UV/helper, rig rest/pose/hierarchy/NLA/modifiers/constraints, materials/nodes/sockets/links/ramps, collections/scenes/layers/cameras/worlds and guide text. Writable scalar/array RNA and explicit child collections are covered; nested unexpanded pointers are typed-name stubs. This is bounded coverage, not every Blender RNA field. Rawusers/fakeusers/action/NLA references are separately read. Historical shading wireframe_color_type rawenum0 warning remains exact; no warning-free claim. The empty Render Result VIEWER is retained as a cache.

## Required limits and build history

All three historical create.py CLI invocations were overall nonzero: before-open import failure; expected inventory order failure before Save; then actual builder+Save success followed by readonly transient-alias failure. There were two memory copy attempts and exactly one successful SaveAs. A one-line readonly alias fix led to a separate successful read-only run on unchanged bytes. The original at-build inputs JSON was not separately archived; its hash is reconstructable from the disclosed diff. Code-pin/history consistency is verified, not historical execution independently witnessed.

**Final full create+reopen recipe: NOT_VERIFIED.** It was not rerun successfully and this reviewer did not recreate or save the artifact. This limitation does not change the separately verified frozen-artifact result.

Finite combined two-channel Shoot samples only. Maximum residual0.355298308µm(row02), max per-row RMS0.114897747µm(row25), pooled RMS0.108299665µm over307440logical pairs per effect.45rollback pairs exact.44actual clocks are not45independent clocks; collision rows retain both logical weights. No time integral, fullcurve/C1/nonzero/isolated-channel/historical-importer-cause/contact/aim/PBR/neutral/performance/art/human/runtime/G1 approval.
