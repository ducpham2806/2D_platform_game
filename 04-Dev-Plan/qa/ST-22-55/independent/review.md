# Unit-K target-clock retiming — independent core review

**TECHNICAL PASS / DRAFT / REVIEW ONLY.** The independent core audit passes **97 checks**, with no verifier errors. It samples **32 retimed presets plus 32 unretimed baselines**, retaining the baseline's eight long-fade failures rather than changing their status. Source model SHA `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`, helper SHA `3adbaca3022cf94bf50cdd808cf386ea5f65f0b0d150380e0c0664a5f81b1904`, recipe SHA `ba494273d7d88a1f2048f451c58fd7fa6ed9488a21f506377156ca35c8e88378` are pinned. No Worker helper or audit is imported.

## Clock policy and actual mixer

Requested fade and linear/quintic weight schedule are preserved. For a long fade, target Land advances at `r=min(1,0.18/fade)` during the fade, then smoothly recovers speed to1 over0.12s. The independent implementation integrates the quintic speed ramp with `I(u)=u⁶−3u⁵+2.5u⁴`; event elapsed times are independently inverted, including a bisection inside the ramp. This is custom target-clock retiming, **not native `crossFadeTo(...,warp=false)` equivalence**.

804 scalar samples check clock/inverse/speed and short-preset identity. Clock derivative finite-difference error is at most **7.421e−11**, inverse error **5.552e−17s**, and requested speed ranges0.5–1 for this grid. Clock and speed agree on both sides of fade/catch-up boundaries. These checks concern the scalar clock; no claim of world-space C1, collision support or artistic timing follows.

Actual Three r170 actions are independently advanced through the target's integrated clock. A seeking sample uses the average asset-clock advance for that interval, then reports instantaneous requested/effective speed separately. Incremental playback uses exact integrated-clock differences for each update. Source Fall remains unpaused, LoopRepeat, timeScale1, including at weight0; Land runs and eventually clamps. Baseline old-helper getters can remain1 on a one-shot clamp tick, whereas the new helper explicitly sets the post-tick instantaneous scale and reports0 when paused. These metadata differ without a pose disagreement. Corrected Worker CSV records baseline interval scale1 for active elapsed times and blank N/A for pre-roll.

## Finite geometry and event result

The core trace contains **42,944 rows**:18,808 baseline /24,136 retimed. All cases use480Hz plus mapped asset knots and clock/event neighborhoods; the eight retimed long cases additionally use1,920Hz after mapped plant. Foot drift is measured over all600 rigid-foot vertices against each profile's **own actual plant pose**, not an invented equivalent impact event.

| Metric | Independent result |
| --- | ---: |
| Retimed presets meeting finite floor/plant/source-out bounds | 32/32 |
| Baseline0.36s presets retaining NEEDS WORK | 8/8 |
| Max retimed post-plant foot vertex XYZ drift | 1.370681µm |
| Lowest retimed sampled foot Y | −0.218451µm |
| Root matrix drift | 0 |
| Max source-float segment-length variation | 0.323032µm |
| Source weight at/after retimed plant | 0 |

Finite acceptance bounds are floor≥−0.1mm, post-plant vertex drift≤0.1mm and segment variation≤1µm. These are asset diagnostics, not new production art/contact thresholds or continuous-extrema/collision proofs. No GLB, source hierarchy/skin, physics or runtime was changed.

For the default source phase0.6 /fade0.36s, Land's asset plant remains **0.30000001192092896s**, while its elapsed event moves to **0.5100000119209289s**. Land END moves to **0.8100000238418579s**: **0.21s longer recovery**. Requested fade still lasts0.36s. The measured floor improvement also applies before the original plant: denser mapped-key probes find a baseline dip of **−7.595254mm at elapsed0.267187506s**, before baseline plant0.300000012s. The parent's uniform-frame witness at0.266667s measures about−7.593749mm; different finite sample coverage explains the small difference. Do not describe the original problem as occurring only after plant. Retiming changes early approach poses and makes the source exclusive weight end precede the delayed plant.

## Independence, identity and clamp

Independent raw-track sampling, weighted PropertyMixer order, quaternion mixing, hierarchy matrices and inverse-bind rigid-foot skinning are calibrated on **448 baseline/retimed poses** against actual Three. Maximum local error is4.441e−16, world-matrix error **1.888e−15**, rigid-foot Y error **1.611e−15m**.

**792 short-preset pose comparisons** (fade0.06/0.12/0.18s) are exactly unchanged on foot vertices and joint/socket markers. The Worker additionally reports full-skin identity separately; this core comparison's coverage is explicitly feet/markers.

32 incremental retimed runs / **13,152 samples** agree with independent seeking at max foot gap **1.876e−15m**, marker gap1.475e−15m and target-clock error0. A default long run reaches one finished event over **486 samples**, with endpoint hold gap0. The event listener is detached after counting; later reuse does not mutate the receipt.

`worker-data-verification.json` additionally checks **all29,024 final Worker CSV rows** using only raw independent math: max time error2.221e−16s, weight error2.332e−15, requested clock-speed error1.666e−15, bone-position error1.943e−15m and foot-Y error2.526e−15m. It verifies the corrected final gzip SHA `de3732fd97727ef53b671544b643b2ef07837145a88b2d9b94fbb448e28f3705` and decompressed SHA `fb571810e0609ed1f132016a0a1c6c0b99d45ac057caf16fe930a9251fa9defb`. Reading Worker data is distinct from importing its implementation.

## Reproduce and archive

Use Node24 and the repo's installed Three r170. Keep the independent modules together; outputs must be outside the repo. Main audit and Worker-data verification reject output-file symlinks. The main CLI writes compact JSON plus a **losslessly compressed `.csv.gz`**; `review-report.json.traceArchive` records both compressed and decompressed byte/hash receipts. Deterministic gzip was checked for byte identity and lossless decompression. No trace row was dropped.

```sh
node review-retime.mjs /path/to/repo /path/to/worker-package /path/to/scratch/review-report.json
node verify-worker-data.mjs /path/to/repo /path/to/worker-package /path/to/scratch/worker-data-verification.json
# Optional final argument selects another .csv or .csv.gz trace without importing Worker code.
```

The separate media reviewer checks default paired video; this core verdict does not claim continuous visual inspection. Timing is slower/longer by design. Only the finite grid was evaluated; arbitrary source phases, interrupted transitions, world support/collision, natural rhythm, integration/performance, concept-correct new mesh and G1 remain pending. No provider/installation or paid generation occurred.
