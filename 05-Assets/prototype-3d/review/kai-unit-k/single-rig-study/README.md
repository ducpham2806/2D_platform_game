# Unit-K · single character rig study

**DRAFT / REVIEW ONLY.** This adapter plays the existing Land-Plant library on one cloned character skeleton. It has **one character mixer plus one fitted-effect mixer: two mixers total**. It does not integrate or reproduce the retimed blend, partial-body overlay, prediction taper or multi-rig session from earlier studies. The runtime Kai GLB/controller and source clips remain unchanged.

## Inputs

| Input | SHA-256 |
| --- | --- |
| [Land-Plant eleven-clip source](../land-plant-study/Unit-K-Land-Plant-draft.glb) | `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971` |
| [Fitted VFX source](../vfx-fit-study/Unit-K-VFX-fit-study.glb) | `19fe005fb8b00b9a8147708914095698e8623a43e889aca33938351b2102974f` |

[Recipe](single-rig-scenarios.json) pins the actual inputs and Three r170. `fadeSeconds: 0.085` is an explicit review input matching the existing native runtime fade value, not a newly selected game policy. The source `MuzzleBurst` duration is `0.20000000298023224` s; it is deliberately **not** the runtime primitive cue lifetime of0.09s. The cloned fitted mount preserves its source local transform, including the approximately2mm forward offset, roll and scale. No geometry, material, clip or source socket is edited.

## API and finite contract

```js
const session = createSingleRigReviewSession(
  THREE, characterGltf, fittedGltf, { fadeSeconds: 0.085 }, { cloneSkeleton },
);
scene.add(session.rootGroup);
session.selectClip('Run');
session.advance(0.2);
session.selectClip('Shoot');
session.advance(0.18);
session.triggerBurst();
session.advance(0.04, { paused: true });
const copiedDiagnostics = session.inspect();
session.reset();
session.dispose();
```

- Initial state is native `Idle` at local time0/full weight. Seven required character actions are available: Idle/Run repeat; Jump/Fall/Land/Dash/Shoot play once and clamp. The other four source clips are retained in the GLB but are not actions of this adapter.
- `selectClip(name)` fades out the selected action and resets/fades in the incoming action. Selecting the same name is a no-op. This is native **full-body** playback, with no new continuity/contact/aim claim. Commands explicitly select subsequent clips; there is no automatic return, shot counter, fire event, damage or weapon cadence.
- `triggerBurst()` explicitly rewinds/replays the fitted source effect on the current Muzzle. Retriggering does not clone another rig, mount or mixer. No connection to authored Shoot/fire scheduling is inferred.
- `advance(dt,{paused})` advances character time/fades only when not paused. Effect globaltime advances on every call, including while the character is paused or the effect hidden. An active burst localtime clamps at its source duration and hides at the endpoint. Global effect time is not rewound on retrigger.
- `reset()` reuses both roots/mixers, stops old actions/fades, plays Idle0 at full weight and hides/rewinds the effect/counter. Both mixer globalclocks are retained. This deliberately follows the reuse observed in runtime ST64, rather than ST63's new-epoch allocation.
- `dispose()` stops and uncaches both mixer roots, detaches the cloned effect/character and clears the group. It is terminal/idempotent. This releases owned bindings/parents; it does not dispose shared geometry/materials or prove garbage collection/GPU release.
- Unknown clips, invalid delta/options/config and commands after dispose reject before mutation. Clone ownership is validated before adopting a reference, so a dependency returning a parented/source object does not detach that unowned object during failure cleanup.

`inspect()` returns copied plain diagnostics for state, selected clip, last-advance pause flag, both mixer clocks, burst, action flags/time/weights, cached marker/world matrices and resource counts. It does not tick/sample/update matrices. Mutation/advance methods update cached matrices before returning. `getOwnedResources()` exposes four live owned references for this **review scene's** rendering and resource verification only; it is not imported by the game or exposed through the public playtest bridge.

## Verification and reproduction

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-study/verify-study.mjs \
  /path/to/2D_platform_game /external/scratch
```

The CLI uses the repository's installed Three/GLTFLoader/SkeletonUtils, validates both input hashes, and writes `single-rig-audit.json` only to external output. Worker **22 grouped checks** pass: actual cloned skeleton identity/shared geometry/materials, native pose/clock/fade/loop/clamp, active FX during pause, resume/retrigger/reset,100 copied pure reads,20 reuse cycles, atomic rejections, source/parented clone failures, post-character construction failure cleanup, and retained actual mixer caches after disposal. Imported source TRS/tracks/geometry/material JSON signatures and GLB bytes remain unchanged. This is finite technical verification, not a performance or model-quality acceptance.

Independent review, new browser-rendered evidence and parent checks are recorded in [QA ST-22-65](../../../../../04-Dev-Plan/qa/ST-22-65/README.md). This source folder alone does not establish visual acceptance. No Tripo/provider request, purchase, installation, gameplay/controller change or G1 decision belongs to this study.
