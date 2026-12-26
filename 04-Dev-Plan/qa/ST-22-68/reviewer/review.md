# ST-22-68 — Independent review of frozen ST-22-67

**PASS, bounded scope. No helper defect found.** Fresh reviewer agent `/root/carry_audit_reviewer` inspected the actual helper, recipe, frozen66 source, source GLB samplers, retained renderer and retained evidence at commit `afa36f27017df4fc88b0b66c0b7162180ab53641`. This fills the independent review gap recorded by ST67 after its earlier workspace agent credit failure. It does not rewrite that historical status or approve the draft asset.

## Independently verified

`core-report.json`: **18/18 groups, 136 pose samples**. Expected poses use a separate raw glTF accessor/sampler reader, double precision quaternion interpolation, column-major FK and inverse-bind skin computation. The expected clock/envelope/bridge model does not call the helper's interpolation/envelope implementation. Frozen66 is used only as a cut witness. The native envelope is quintic on .06/.08 windows; the bridge is quintic over .12 toward the current native mixed target, not a frozen target. Initial non-interrupting Shoot remains native66. Two arm quaternion tracks change; one character mixer plus one FX mixer remain owned per session.

The audit covers a .42 character-clock/.25 shot-age interruption, live target bridge steps, 24 recursive interruptions, 50 consecutive dt0 updates during carry (PropertyMixer cache feedback guard), pause with active/expiring FX, invalid-call atomicity, inspection purity/copy isolation, reset reference/global-clock preservation, simultaneous session state isolation, constructor contract failures, terminal idempotent stop/uncache/detach and no shared material/geometry disposal. Source transforms/geometry/animation arrays and pinned source bytes remain unchanged.

All **6832 source vertices across six skinned primitives** were checked at selected poses; **616 arm-weighted vertices** are excluded from the protected set, leaving **6216 protected vertices**. Feet remain source Run samples; this is a numeric pose check, not an art/contact judgement. Maximum absolute component residuals: local pose `9.728585781410004e-8`; world matrix coefficient `5.138491968592618e-7`; native arm quaternion `3.026025696684087e-8`; skinned/protected/foot position `1.6794510179773958e-7 m`. Cut muzzle displacement is **0 m** versus frozen66 **0.7047509862732555 m**.

`media-report.json`: **6/6 groups**, two paired 81-row reports (79 PC samples +2 touch samples each), **148 live rows**, raw 14-node local/world transforms, independently replayed schedule/action clocks, source arm/native bridge targets, source fitted FX matrices/scale/visibility and selected skin+FX bounds. Protected transform and outside-bridge paired residuals are zero. At exact wall .90 the carried muzzle displacement is **0 m**, control **0.5303383643549041 m**. Paused frames29–31 preserve carry/actual bones while source FX continues. Source GLB duration ~.20 remains distinct from production cue .09.

All retained files are hashed and checked against their Git blobs at the pinned commit. All **three MP4s** are h264/30 fps/79 frames (two 960×576 previews, one 1920×576 hstack). Seven retained PC PNGs correspond to encoded frame27/29/36/54/72 as applicable (RGB RMSE **1.837–2.188 /255**); ten selected compare halves correspond to their source movies (RMSE **.610–.890 /255**). Lossy codec residual is expected; no claim of byte-identical pixels. No renderer recapture was needed.

## Visual observations

The reviewer opened **all nine retained PNGs**. At .90 candidate holds the extended outgoing right arm; control shows the Run-directed arm, with the same body/leg pose. At paused .9667 candidate shows a cyan burst at the muzzle, carry age .04/blend .210 and FX local .0467. At1.20 candidate/control match the source target arm, with cyan burst present. Retry1.80 returns Run with hidden burst; dispose2.40 removes the character and dims controls. Touch landscape cut/retry keep the full character, readable controls and stats in frame. These are narrow retained-image observations, not human art approval. Frozen overlays intentionally still say independent review pending; this new record supersedes the verification gap without altering the media.

## Pinned sources

| Input | SHA-256 |
| --- | --- |
| helper | `c7eaf1ba1650e020018a47f371f9be75665141cf19a1b4e4377a1bbf51694bae` |
| recipe | `b4df65d292e9984aaf5df665ffa8e31c6715983acf63b66a70459ca8ec4d06f6` |
| frozen66 helper | `bc29421aae0fd8f8ec5ede9e9c27adddaf82d766f052823c58abc1ff8b30bec9` |
| frozen envelope | `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503` |
| character GLB | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| fitted FX GLB | `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f` |

Reports contain the pinned Three r170 module/loader/SkeletonUtils hashes and all retained file hashes/Git blobs. `DELIVERABLES.json` lists only the seven portable deliverables; `SHA256SUMS` covers the other six files.

## Reproduce without modifying the repo

Requires the existing `game/node_modules` (Three r170), Node and local ffmpeg/ffprobe; no package installation. Use an already-created external directory for reports. Both scripts reject an output in the repo or a symlink output/ancestor. `review-media.mjs` imports its sibling `review-core.mjs`, so copy the two scripts together. Example, from any directory:

```sh
node /path/to/reviewer/review-core.mjs /path/to/repo /external/review/core.json
node /path/to/reviewer/review-media.mjs /path/to/repo /path/to/repo/04-Dev-Plan/qa/ST-22-67/media /external/review/media.json
```

Only explicit external report paths are written. The media script decodes existing encoded samples to memory; it does not rerender a scene or create persistent extracted frames. Visual notes are the reviewer's recorded observations, not a claim that rerunning the script performs visual judgement.

## Limits and next work

**NOT VERIFIED:** velocity/C1/C2/acceleration continuity, global C0 proof, retiming/ST63 parity, aim/contact/art quality, gameplay integration, real controller/human playtest, device performance and G1. Carry preserves finite sampled pose at interrupt cuts; the incoming target moves and no outgoing velocity is retained. Smooth quintic gamma alone cannot establish C1. The compare movie stacks two separate captures and does not prove four live mixers in one scene. Retained UI checks use controlled Step1/30 click/touch simulation.

No provider, asset generation, new model/animation, installation, purchase, game test, commit or repo edit was performed by this reviewer. Existing draft source/media are retained. A future source-preserving finite velocity diagnostic can investigate the remaining motion question; G1 remains pending.
