# ST-22-63 independent lifecycle media review

**PASS for the finite frozen review movie and sampled images.** This review does not approve a gameplay cancellation policy, whole-game controller reset, natural movement, GPU release, runtime performance, art, C1/C2 or G1. Reviewer wrote only this scratch package and did not render, edit the repository or use providers.

The input movie compares the same frozen power3 motion in both panels. Left continues without lifecycle commands. Right cancels at wall0.535s, resets at0.82s, and disposes at1.4s. It has676 encoded frames and18 exact stills, with three-quarter/side views at1×/0.5× and15 end-hold frames per segment. H.264 is1280×720/60fps,11.266667s. Every segment and the exact-still sequence starts with fresh generation1 sessions.

## Independent numerical and command evidence

`verify-lifecycle-render.mjs` imports only pinned frozen QA61 scalar carry math and QA56 raw GLB/FK/skinning/VFX libraries, not the Worker session or parent renderer. Raw source meshes, source quaternion norms, source clocks and the recursive power3 trajectory remain unchanged. `lifecycle-oracle.mjs` independently defines wall-to-local generation/state changes and half-open fire delivery. All15 recorded lifecycle operations across four segments and the still sequence are checked, together with every step's event batch. Cancel uses the strict upper boundary; already delivered fire is not undone.

There are1,388 panel receipts:1,107 active,106 cancelled/live-base and175 disposed/blank, hence1,213 character geometries. All5,641 actor-state records are checked. Active ownership is13 mixers/9 cloned roots/4 mounts, cancel leaves only1 live-base mixer/root and0 mounts, reset returns fresh generation2 ownership, and dispose leaves0 owned mixers/roots/mounts/root children/visible actors. Cleanup telemetry flags and zero action/binding caches are checked repeatedly in receipts. Actual retained mixer-reference cleanup and source resource ownership belong to the separate core Reviewer; this movie is not a memory/GPU performance proof.

Wall/local clock mapping residual is0. Raw marker-component residual is at most1.030e−13m, masked quaternion-component residual8.000e−14, selected rigid-foot minimum-Y residual1.916e−15m, FX/socket vector-component residual1.602e−13m and MuzzleBurst scale residual1.111e−16. Source-native skin/velocity/contact acceptance is not inferred from these sampled values. Clocks are independently checked first; raw pose and exact flash activation then use the verified recorded double clock.

Current Muzzle fitted offset2mm, original effect wrapper rotation/scale, effect+Z to Muzzle+Y, selected actor visibility, effect scale/time, hidden mounts and cancellation/disposal zero FX pass. After reset, C fires in generation2; pre-reset events do not appear in the new epoch. The `replay-fire` wall probe is literal1.32s, mapping to local0.5000000000000001s, one floating-point step at/after sourcefire. It is not labelled an exact-source-clock hit and no epsilon activation is used.

Cancel at wall0.535s deliberately replaces the raised firing arm with the same-time live base. Independent raw Muzzle jump is0.5616348746987775m; Pelvis/FootL/FootR marker gaps are0 in this fixture. This is an explicit hard cut, **not C0 or a natural transition**. The core suite's maximum over other fixtures is a different statistic and is not substituted here.

## Encoded and actually opened-image evidence

All676 encoded PTS/frame mappings, all18 exact still timestamps/dimensions/hashes and the video hash pass. Largest PTS residual is0.334µs. All8 sampled right-side scene-luma SSIM comparisons favor the intended still over a different lifecycle pose, with HUD and the left control excluded. For example cancel1× is0.984825 versus control0.936006; reset0.5× is0.988397 versus0.881904; dispose0.5× is0.993726 versus0.905301. These measure correspondence, not visual quality or continuous motion.

Reviewer actually opened the18-cell exact sheet,16-cell decoded sheet, four full-resolution exact images (`cancel-before`, `cancel`, `replay-burst`, `dispose`) and four full-resolution decoded images. Before cancel both arms/attached bursts match. At cancel the right arm drops to base and its flash disappears while the left burst continues. Reset shows fresh pose/generation2, followed by its own attached burst. Dispose shows an empty right panel with only background/grid; no duplicate rig or detached flash is visible in the inspected samples. The sharp arm cut is visible and intentionally retained as a limitation.

`media/media-visual-review.json` lists exactly opened file hashes. Boundary decoded samples use first-at/after or last-before selection as appropriate; their actual wall/local offsets are retained. No continuous playback or every-pixel inspection is claimed.

## Reproduction and provenance

Set `REPO` to the repository checkout, `MEDIA` to the frozen final movie directory, and `OUT` to scratch outside the repository. Node uses installed Three r170. Python requires the already available Pillow, ffmpeg and ffprobe. Run from this package directory.

```sh
node verify-lifecycle-render.mjs "$REPO" "$MEDIA" "$OUT/render-verification.json" e36c3e56fdf8b587abd9dddbb3d06ed94ac19c75a6a6cd7135f2e55dc72ddfa4
python verify-media.py "$MEDIA" "$OUT/media" "$REPO" e36c3e56fdf8b587abd9dddbb3d06ed94ac19c75a6a6cd7135f2e55dc72ddfa4
```

| Frozen input | SHA-256 |
| --- | --- |
| report | e36c3e56fdf8b587abd9dddbb3d06ed94ac19c75a6a6cd7135f2e55dc72ddfa4 |
| parent runner | 5161556686a075766b88eb97a0d262f1feba8fc7a7f81d6d88b0a7ac786544be |
| MP4 | 62148c075716e10d7d5392ab895d7c1d604aad0a769872161afb8dc2f32bf322 |

The mathematical JSON/CSV reproduce byte-for-byte in fresh Node processes; see `reproducibility.json`. Encoded verification reads the frozen input movie and does not create another render. Only files in `DELIVERABLES.txt` belong to this package. `.scratch-repro`, logs and `__pycache__` are excluded; `SHA256SUMS` covers the retained list excluding itself.
