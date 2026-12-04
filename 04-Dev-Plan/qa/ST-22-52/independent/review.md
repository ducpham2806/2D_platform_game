# Unit-K Land — independent core review (DRAFT)

Pinned candidate `c2906fdf62c0cb1959ba88edaaba4c10dc10f5aeb542803ee093ef87208a4874` passes **996 independent technical checks** under Node 24 / Three r170. Source is Fall10 SHA `55e8b3bf6798a00dfc840d069c49125647824fd832dd5cb6ff9e932074ddceb9`. This verdict covers asset data and explicit mixer diagnostics only; no art, contact, gameplay, runtime or G1 acceptance.

## Preservation and authored scope

All ten original animation objects, raw JSON substrings and accessor payloads, all original static hierarchy/mesh/material/skin/bind data and the full **467,936-byte source BIN prefix** remain exact. The appended eleventh clip is exact `Land`; all seven required names now exist, including distinct unchanged `AirLand` and `DashToFall`. The model stays 13 joints / 3,626 triangles.

Land is nominal 0.45 s (packed **0.449999988079071 s**), with 39 unique TRS channels and 65 CUBICSPLINE knots per channel. Its first raw values match source Fall0 keys. Last translation/scale keys exactly match Idle0; endpoint quaternion values match Idle0 up to a documented sole **Arm.L sign flip**. This avoids an unnecessary quaternion hemisphere turn without editing source clips.

Scene/object root is fixed. Pelvis has a deliberate local cushion of approximately **25 mm**; sampled local/world pelvis Y ranges **0.825000048–0.850000038 m**. Other local translations change by at most **0.307596 µm**, and scale by 2.235e−7, reflecting source endpoint roundoff. This is pose recovery with deliberately moving feet, not gravity, impact or planted-foot animation.

## Curves, sampling and endpoints

All packed incoming/outgoing derivatives agree at every knot, with zero outer derivatives. For each rotation, independently converted cubic Bezier controls have positive projection onto the starting quaternion; the minimum conservative whole-span raw-norm lower bound is **0.999795577575**. Normalized local Land quaternion curves therefore remain defined and C1. This does not establish source Fall velocity continuity or gameplay blend quality.

Three playback at 120/480/1,920 Hz plus packed keys and span midpoints yields **986 poses** in the densest union. Every pose is finite; root matrix drift is **0**. Maximum bone/socket segment-length change is **0.331336 µm**, within the declared 1 µm source-float allowance. Endpoints compared with actual source playback have maximum skinned-vertex gaps **0.031248 µm from Fall0** and **0 from Idle0**. The different worker Jump-END comparison uses a different source-normalization reference and is not substituted for this Fall0 observation.

Finite dense sampling and **8,582 targeted refinement evaluations** find both foot minima at Idle0, **−0.172512 µm**. These meet the explicit **−0.1 mm technical asset bound**, which is not a floor-contact or continuous-extrema proof. Foot ankle XZ recovers by up to **94.671 mm left / 212.881 mm right**; foot world orientation changes by about **5.448° / 19.364°**. The resulting slide remains an explicit art/contact limitation.

Separate uniform-grid normalized atan2 quaternion measurements avoid almost-coincident knot/dense differences and acos noise. Dense 1,920 Hz local angular-speed maxima are recorded in `review-report.json`; no artistic speed threshold is invented.

Independent raw track sampling, hierarchy matrices and inverse-bind rigid-foot skinning were calibrated on **50 poses across all ten source clips**, with maximum matrix error **1.222e−15** and foot-Y error **8.605e−16 m**. A further **135 source/candidate poses** agree with actual Three within **1.555e−15** for matrices and **1.143e−15 m** for foot Y. These implementations import no worker builder, controls or audit.

## Actual mixer diagnostics

Actual incremental LoopOnce playback covers **313 samples**, emits one finished event and clamps at Land END. It matches direct clip phases and the final Idle0 skin with maximum gap **0**.

Five actual **0.12 s / 480 Hz / warp=false** crossfades are tested: paused Fall at phases **0, 0.2, 0.4, 0.6 s** into running Land0, then paused clamped Land END into running Idle0. Source pause is deliberate and explicit; this does not test moving-source velocity handoff. Setup skin discontinuity is **0** in all five. All samples stay finite, root drift is 0, segment changes remain within 0.331336 µm, and post-fade poses match their direct target with gap 0.

The unblended initial target differs from the selected source Fall phases by up to **31.488219 mm** (phase0.4); setup blending prevents an immediate jump but does not make those source poses identical. Observed maximum per-step skin motion is about **3.371254 mm** for the Fall→Land diagnostics and **0.136140 mm** for Land→Idle. These measurements are diagnostics, without a claim of natural rhythm, zero velocity discontinuity or universal gameplay policy.

## Reproduce and limits

```sh
node source-baseline.mjs /path/to/repo /path/to/scratch/source-baseline.json
node calibrate-fk.mjs /path/to/repo /path/to/scratch/fk-calibration.json
node review-land.mjs /path/to/repo /path/to/Unit-K-Land-draft.glb /path/to/scratch/review-report.json
```

Output parents must be outside the repository; main reviewer rejects output-file symlinks. JSON is compact and dense measurements are in `review-report.csv` / `review-report-fades.csv`. Media verification is handled separately by the independent media reviewer and is not claimed by this core verdict. No source/provider/runtime edits, installations or paid generation occur. All seven names being present does not establish asset visual quality, collision/self-intersection, contact, art direction, performance or G1 acceptance.
