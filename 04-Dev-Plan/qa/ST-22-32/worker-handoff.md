# ST-22-32 · Environment Worker handoff

OWR batch 02/12/2026, baseline main `4f16cfc`. Authored from project-owned primitives in Blender 4.3.2; no downloaded asset, texture, provider or new dependency.

| Module | Triangles | Primitives | Anchor and mating interface |
| --- | ---: | ---: | --- |
| CableTray | 468 | 4 | Lower flange at GLB Y=0; joins along X at approximately ±1.40 m, width 0.56 m. |
| JunctionCabinet | 440 | 4 | Ground at Y=0; height 1.435 m, width 1.03 m, depth 0.789 m; front faces +Z in GLB. |
| ServiceSupport | 224 | 3 | Ground at Y=0; saddle surface Y=0.72 m, side lips reach 0.815 m. Place CableTray at Y=0.72 above it. |

New modules add 1,132 triangles and 64,200 bytes. Complete pack: 8,396 triangles, 554,968 bytes. All three reuse the existing Service chassis/enamel/trim/recess materials, without emission or boss signal colors. These are static scenery, with no collision changes. Single low-poly meshes are intended for the existing instanced runtime path.

## PASS · Worker technical and DCC checks

- Regenerated editable scenery `.blend` and full GLB on installed Blender 4.3.2.
- All 28 pre-existing nodes retain their transforms and child hierarchy; each existing position, normal, index payload and material parameters matches baseline exactly. Existing handwheel, pump rotor and door leaf pivots remain unchanged.
- New source meshes have zero nonmanifold edges and degenerate faces, positive signed volume and applied unit scale; exported geometry has finite positions, valid indices and no degenerate triangles.
- No additional image textures or material slots. Solid-color PBR materials do not require UV maps.
- DCC family preview captured and visually inspected: cable tray on two supports, cabinet and isolated support share the service palette and readable silhouettes. This preview is not an in-game acceptance screenshot.

## NOT VERIFIED · Handoff to Orchestrator and Reviewer

- Register the three module names in the arena configuration validator and place outside the arena gameplay floor.
- Update shared asset manifest, art direction, story, session log and source-version documentation.
- Inspect game runtime on PC and Pixel 7 landscape, including Thorna telegraphs and scenery fallback. No claim of G1, device performance or final-art approval is made here.

## Reproduce

From repository root:

```sh
blender --background --factory-startup --python 05-Assets/prototype-3d/build_verdant_scenery.py
python3 04-Dev-Plan/qa/ST-22-32/verify-maintenance.py
blender --background 05-Assets/prototype-3d/verdant-scenery.blend --python 04-Dev-Plan/qa/ST-22-32/verify-source.py
blender --background 05-Assets/prototype-3d/verdant-scenery.blend --python 04-Dev-Plan/qa/ST-22-32/render-maintenance.py
```

The preview uses Cycles CPU without denoising because the installed Blender build does not contain OpenImageDenoise. Source and runtime assets are unaffected.
