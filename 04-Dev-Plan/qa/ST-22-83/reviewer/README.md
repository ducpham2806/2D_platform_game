# ST83 independent runtime review

**PASS_FINITE_DIAGNOSTIC_WITH_LIMITS.** Reviewer `joint_runtime_reviewer83` independently verifies the frozen one-case diagnostic. This is the runtime reviewer, distinct from the plan-only method reviewer and from root reproduction; root is not another reviewer. No asset quality threshold or art/human/G1 acceptance is assigned.

The frozen Worker CLI was run afresh: 13 source joints, Shoot5/34, actual Bpy seconds 0.08823529879252116 and frame 2.117647171020508. Its five stable output files match the frozen Worker files byte for byte. `audit.py` imports neither Worker modules nor prior reviewer modules; it decodes the source GLB itself and uses independent solve-based algebra for every row. `probe-native.mjs` uses a new GLTFLoader parse and a direct owned scene (rather than the Worker's clone). `probe-bpy.py` reads the saved .blend directly. These separately authored probes corroborate Pelvis, Spine, Arm.R and Forearm.R at reference and the same single posed clock, including virtual parent, source vertex3934 and Muzzle controls. Historical ST81/82 probes were read for context but are not executed/imported as new independent code.

To rerun the independent probes and audit against a fresh Worker results directory:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /BUNDLE/review.py /REPO /FROZEN_WORKER_PACKAGE /FRESH_WORKER_RESULTS /NEW_EXTERNAL_RESULTS /NEW_EXTERNAL_TRANSIENT
```

All paths are absolute. Results/transient directories must be new and outside the repo, Worker package and reviewer bundle. The runner uses existing Node/Three r170 and Blender; it installs nothing, runs no network/provider job, saves no source and exports nothing. It isolates Blender writable state under the transient directory, clears evaluated meshes, and restores action/pose/frame state without saving. The supplied Worker results are independently pinned against all five frozen stable files. The root's Worker rerun may be used here; this command does not redundantly run the Worker pipeline.

For algebra-only repetition on retained snapshots:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /BUNDLE/audit.py /REPO /FROZEN_WORKER_PACKAGE /FRESH_WORKER_RESULTS /BUNDLE/results/native.json /BUNDLE/results/bpy.json /BUNDLE/source-pins.json /NEW_AUDIT.json
```

Stable outputs are `audit.json`, `native.json`, and `bpy.json`; `before.json` and `commands.json` are receipts. Commands vary with paths. The bundle retains compact matrices/onevertex/Muzzle only, no full mesh arrays or new images. `source-pins.json` fixes 103 protected source/old-QA/plan/method-review files and the 13-file frozen Worker inventory, all unchanged before/after. Root owns broader 3458-file preservation, game checks, docs/canvas/journal/integration/commit.

Read `findings.md` for measured values and the explicit lower-rank roundoff observation. This review does not isolate interpolation/import/skin/FP/backend cause or certify full curves, C1, contact, aim, PBR, neutral, roundtrip, runtime or performance. Model/animation/VFX/runtime remain untouched. 0 human/art approvals; G1 OPEN_NOT_ACCEPTED.
