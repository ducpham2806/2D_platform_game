# ST-22-33 · Asset-contract Worker handoff

OWR batch 02/12/2026, baseline main `77c681a`. Scope: a dependency-free Node gate for the five shipped prototype GLBs. No model, Blender source, gameplay, physics, data or dependency changes were made by this Worker.

## Owned implementation

- `game/scripts/asset-check.mjs`: repository/manifest/provenance checks, JSON CLI, optional `--out` report path; resolves the game repository from its own file location.
- `game/scripts/asset-check-lib.mjs`: embedded GLB 2 structure, available indexed geometry and declared runtime contract checks.
- `game/scripts/asset-check.test.mjs`: 17 independent Node test cases, including malformed and missing-contract fixtures plus real five-file and arbitrary-working-directory CLI checks.

Root owns manifest updates, package scripts, CI, shared story/documentation and final commits. This handoff contains no commit or push.

## PASS · Worker checks

```sh
cd game
./node_modules/.bin/prettier --write scripts/asset-check.mjs scripts/asset-check-lib.mjs scripts/asset-check.test.mjs
./node_modules/.bin/eslint scripts/asset-check.mjs scripts/asset-check-lib.mjs scripts/asset-check.test.mjs
node --test scripts/asset-check.test.mjs
node scripts/asset-check.mjs --out ../04-Dev-Plan/qa/ST-22-33/asset-report.json
```

All 17 Node cases passed; all five real GLBs passed. CLI execution from a temporary directory returned exit 0 and matching JSON on stdout and in `--out`. Invalid CLI options returned exit 1 and JSON failure. Script hashes and the five unchanged GLB hashes are retained beside this handoff.

## Gate contract

- Exactly the five shipped ids and runtime paths; unique manifest entries, supported manifest schema, existing repository-owned art brief/editable sources/build recipes and nonempty source provenance/license fields.
- GLB 2 magic/version/total length, exactly JSON then BIN chunks, alignment/chunk boundaries, embedded-buffer padding, no external buffer/image URI, bufferView/accessor boundaries and alignment, finite float payloads.
- Supported geometry is uncompressed indexed TRIANGLES with float VEC3 positions. Primitive/accessor references, matching attribute counts, unsigned scalar indices and vertex index ranges are checked. Sparse accessors, morph geometry, geometry compression, quantized positions and GPU-instancing extensions are rejected with a diagnostic rather than assumed valid.
- Exact bytes, indexed-triangle/primitive/texture counts, named clips and declared SHA-256; skin joint counts consider skins used in the selected scene. Clip sampler/target and skin references are checked, without evaluating poses.
- Required nodes/pivots are unique and reachable in the selected/default scene. Required modules contain reachable meshes. State materials must be used by actual reachable primitives; `module_materials` must occur in the named module subtree. `pivot_parents` must match the direct runtime-owned parent.
- The test suite compares declared clip/module/Thorna pivot/material contracts against their existing TypeScript consumers, catching future contract drift that otherwise could weaken manifest-only checks.

## Limits

This is an internal structural and runtime-contract gate for the current asset format, not a full Khronos glTF Validator. It does not verify topology/manifoldness, normals quality, image decoding, animation deformation or pose quality, model orientation/scale by visual judgment, artistic approval, physical collision fit, frame rate or G1. Passing technical metadata does not change the current Kai art-direction rejection or any human approval state.

## Evidence

- `asset-report.json`: per-model measurements, hashes, reachable-node and module-triangle results.
- `worker-node-tests.txt`: Node test output, including failure fixtures.
- `worker-script-hashes.sha256`: exact source freeze submitted to Reviewer.
- `model-hashes.sha256`: hashes of the five unchanged runtime files.

Independent Reviewer still owns acceptance of this handoff and final integration checks.
