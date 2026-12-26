# Unit-K Land plant study — DRAFT / REVIEW ONLY

This **replaces only Land on a copy** of the pinned eleven-clip Land library. The eleven names/order stay the same. The other ten raw animation JSON objects and data are exact; original Land animation JSON is deliberately replaced. Source Land on disk and all runtime assets are unchanged. No provider, paid generation, installation or game/controller edit is involved.

Input `05-Assets/prototype-3d/review/kai-unit-k/land-motion-study/Unit-K-Land-draft.glb`: SHA256 `c2906fdf62c0cb1959ba88edaaba4c10dc10f5aeb542803ee093ef87208a4874`, 684,820 bytes. Candidate `Unit-K-Land-Plant-draft.glb`: SHA256 `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`, 891,460 bytes. Original 536 accessors, bufferView definitions/payloads and the complete **569,596-byte source BIN prefix** are preserved, including now-unused source Land data. Mesh/material/skin/bind/hierarchy, 13 joints / 3,626 triangles and Muzzle are unchanged. Units remain meters, +Y up / +Z body forward; Muzzle local +Y aim is retained.

## Authored motion and event

New Land is nominal **0.6 s**, packed `0.6000000238418579` s. The new clip declares `extras.plantTimeSeconds = 0.30000001192092896`, exactly packed key64 of129 (zero-based), nominal0.3s. It starts at raw Fall0 = raw Jump END and ends at physical Idle0. Start source is asymmetric/airborne, not simultaneous impact. Arm.L end quaternion is sign-aligned to the starting hemisphere, physically equivalent to Idle0; source Idle is never edited.

Before the event, a quintic phase moves ankle XZ and world foot quaternion toward Idle0. Foot minimum Y interpolates source endpoint values plus a **35 mm sin⁴ clearance arch**, moving the recenter through the air. At and after the event, the ankle XYZ and world-foot quaternion targets are **constant Idle0 endpoints**. Pelvis local Y cushions by **−25 mm sin⁴(πu)** over the full clip and recovers. Two-bone thigh/shin IK retains source bone lengths. Scene/object root and display offset stay identity/zero; no world gravity, floor clipping or collision/contact controller is added.

All39 TRS channels cover the13joints. One procedural authoring pass solves129knots and records values plus shared finite-difference derivatives (`du=1e−5`) in `authoring-land.json`. End derivatives are zero; all channels are CUBICSPLINE. Positive Bezier projection bounds every normalized quaternion span away from zero (minimum bound **0.999863625235**), establishing ideal local C1. This does not prove an analytic IK path, source-velocity handoff, continuous floor contact or natural timing.

## Finite measurements and comparison

Actual Three r170 evaluates **1,256 poses** (1,920 Hz plus keys), including **628 post-event poses / 600 rigid-foot vertices**. `plant-audit.json`, `plant-metrics.csv` and `foot-lock-comparison.json` give the raw results.

| Measurement | Worker result |
| --- | ---: |
| Max post-event rigid-foot vertex XYZ drift from event pose | 1.370681 µm |
| Max post-event ankle XYZ drift | 0.707726 µm |
| Min foot asset Y, L/R | −0.218139 / −0.218451 µm |
| Max bone/socket segment-length delta | 0.323032 µm |
| Scene/object root matrix drift | 0 |
| Start skin gap vs actual Fall0 / end vs Idle0 | 0.031248 µm / 0 |
| Pelvis local Y min / max | 0.825000048 / 0.850000029 m |

The explicit post-event drift tolerance is **0.1 mm**, checked on every rigid-foot vertex, not only ankle centers. The floor threshold is **−0.1 mm**, a finite asset diagnostic. Neither is collision/contact/art/gameplay acceptance. Float quaternion normalization and exporter endpoint roundoff remain visible in measurements; “target lock” does not mean bit-exact frozen skinned geometry.

Total ankle XZ source-to-Idle displacement still measures about **94.671 / 212.881 mm**. It was moved into the pre-event recovery rather than erased. For a descriptive comparison, original Land's last50% normalized phase (`0.224999994…0.449999988 s`,577 samples) moves rigid-foot vertices up to **138.747682 mm** and ankles up to112.387627mm. The new post-event half spans `0.300000012…0.600000024 s` and has the micrometer drift above. Old Land has **no declared plant event**; these are different durations and authored trajectories, not a matched physics or artistic comparison. The earlier recenter is a timing tradeoff: sampled Shin.L peak local speed rises from about **329.7°/s** in old Land to **403.9°/s** here, despite the longer overall clip. No speed threshold or natural-motion acceptance is implied.

Four Blender4.3.2 views at nominal0.3s were opened. Knee flex and assembled limbs are readable; no obvious collapsed joint or cannon-through-torso appears at these samples. This is finite silhouette/geometry evidence with no floor/controller simulation. The recovered mesh remains a technical draft, not a newly approved concept-correct Tripo model. Continuous animation/art, anatomy/self-intersection, gameplay blending, accepted world contact and G1 remain pending.

## Reproduce

Use Node24 and installed Three r170. The **default builder is solverless** and pins frozen controls SHA256 `17ef3669c31cc2ff1ded2356e4ae3925df76b410fd879892907a218df814c047`; it does not run IK, DCC, Python, networking or a provider. Keep scripts/controls together, output outside the repository:

```sh
node build-land.mjs /path/to/repo /path/to/external-output
node verify-build.mjs /path/to/repo /path/to/external-verification
```

The eight-case receipt covers two byte-exact builds plus rejection before writes of repo root/nested, filesystem root, directory symlink into repo, output-file symlink into source, dangling output-file symlink, and changed controls. All output files are guarded; source Land and five runtime hashes are compared before/after.

`author-controls.mjs` is separate procedural provenance, reproducing frozen controls byte-exact. It requires a **new external output file** and does not run as part of the default build. Blender renders are supplemental:

```sh
node author-controls.mjs /path/to/repo /path/to/new-external-controls.json
blender --background --python render-check.py -- /path/to/repo /path/to/package /path/to/external-geometry
```

Preview settings retain source Fall one cycle → new Land → paused Idle0 for0.3s. Labels should distinguish pre-event recenter and post-event target-lock. This sequence and event do not prescribe runtime state/contact timing. Independent review and parent media should accompany archival; the package remains DRAFT / REVIEW ONLY.

## Archived independent evidence

[ST-22-53 QA](../../../../../04-Dev-Plan/qa/ST-22-53/README.md) contains independent core/mixer and all-frame media reviews, parent byte-exact reproduction, and a fixed-root Fall→Land→Idle0 preview with declared event labels. Post-event target-lock is a finite asset constraint, not accepted world contact, art, gameplay or G1.
