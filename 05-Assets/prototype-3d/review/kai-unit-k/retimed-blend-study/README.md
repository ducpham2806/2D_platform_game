# Unit-K target-clock retiming study

**DRAFT / REVIEW ONLY.** This adds a browser helper and reproducible diagnostics on the existing Land plant GLB. No GLB, runtime, state machine, physics, provider or paid generation is created/edited. Input `land-plant-study/Unit-K-Land-Plant-draft.glb` stays SHA `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`. The previous moving-blend helper/recipe remain unchanged.

## What changes

The requested fade and scalar linear/quintic weight envelope stay the same. Source Fall remains unpaused, LoopRepeat, timeScale1, including at weight0. The target Land action runs a **custom retimed clock**, then LoopOnce/clamps; this is not native `crossFadeTo(...,warp=false)` equivalence or a runtime timing decision.

For requested fade F, the recipe sets the target-clock cap R=0.18s and catch-up duration C=0.12s. Let r=min(1,R/F). For r=1, the helper returns target clock t **exactly**, preserving the short presets. Otherwise:

- During fade: target clock c(t)=r×t, so c(F)=R.
- During the following C seconds, target speed smoothly changes from r to1 using h(u)=6u⁵−15u⁴+10u³. The integrated clock uses I(u)=u⁶−3u⁵+2.5u⁴.
- After catch-up: target speed1; the time lost during the slow phase remains an explicit delay.

The 0.18s cap is an empirical review choice informed by previous finite presets, not an artist/contact threshold or a solver guaranteeing all phases/durations. Moving Land more slowly keeps its near-floor approach out of the positive-source-weight part of the tested long fade. The old dip can occur **before** its old plant event; this is not only a post-event lock issue. No floor clamp, foot IK modification, source pause or hidden fade shortening is used.

For F=0.36s, r=0.5. Target speed rises0.5→1 during elapsed0.36→0.48s. Asset plant time remains `0.30000001192092896s`, while its **elapsed time becomes0.5100000119209289s**. Land's asset end remains `0.6000000238418579s`, while elapsed end becomes0.8100000238418579s. Plant and recovery are delayed **0.21s**. This slower/longer response is the main tradeoff and still requires art/gameplay review.

Ideal scalar clock speed is continuous at fade-end and catch-up-end, with quintic speed endpoint derivatives0. This does not prove world-space C1, natural rhythm, continuous collision or accepted support/contact under glTF float/mixer details. Linear weight blending still has its original envelope boundary derivative step.

## Browser API and time-scale semantics

`retimed-transition-player.mjs` is a pure ES module with no I/O. Frozen helper SHA `3adbaca3022cf94bf50cdd808cf386ea5f65f0b0d150380e0c0664a5f81b1904`; recipe SHA `ba494273d7d88a1f2048f451c58fd7fa6ed9488a21f506377156ca35c8e88378`.

```js
import {
  createRetimedTransitionPlayer, targetClockSeconds,
  targetClockSpeed, elapsedForTargetTime,
} from './retimed-transition-player.mjs';
const player = createRetimedTransitionPlayer(THREE, gltf, {
  sourcePhaseSeconds: 0.6, fadeSeconds: 0.36, envelope: 'linear',
  maxTargetClockAtFadeEndSeconds: 0.18, catchUpSeconds: 0.12,
  plantTimeSeconds: 0.30000001192092896, retiming: true,
});
player.sample(t); // seconds from fade start; negative = source-only pre-roll
player.resetIncremental();
player.advance(dt);
player.dispose();
```

`retiming:false` selects the unretimed clock. The parent preview compares this baseline with retiming using the same phase/requested fade/envelope/camera.

Seeking uses a real AnimationMixer step with target interval scale c(t)/t, then records the requested instantaneous speed. Incremental playback uses exact integrated clock differences per dt, then records the instantaneous speed. Receipts distinguish `intervalScaleUsed`, `targetClockSpeedRequested`, actual `targetTimeScale`, clocks and paused/enabled state. Once the target clamps, its actual effective scale is0; requested clock speed may remain1. Source is never paused. This avoids presenting average interval speed as instantaneous speed or clamped effective speed. Baseline CSV interval scale is explicitly1 at nonnegative elapsed time and blank before the target starts; a blank means not applicable, not speed0.

`elapsedForTargetTime(assetTime,cfg)` maps declared asset events into elapsed time. Rendering/inspection must use these mapped event times, not reuse asset0.3s as wall-clock plant for the long fade.

## Actual mixer results and retained failures

`retime-audit.json` records **108 implementation checks**,32 retimed scenarios and their32 unretimed baselines. The frozen grid is4 source phases0/0.2/0.4/0.6s ×4 fades0.06/0.12/0.18/0.36s ×2 envelopes. It covers29,024 ordinary sampled rows at480Hz plus events/pre-roll; separate post-plant drift sampling uses1,920Hz plus packed keys/midpoints,693 poses per scenario.

| Diagnostic | Worker result |
| --- | ---: |
| Retimed finite floor/foot-hold cases | 32/32 |
| Original baseline cases still NEEDS WORK | 8/32, the0.36s fades |
| Worst retimed ordinary floor sample | −0.218252 µm |
| Worst ordinary unretimed floor sample | −7.593749 mm |
| Max post-plant rigid-foot vertex drift /600 vertices | 1.370681 µm |
| Seek/incremental foot gap /13,152 samples | 1.875351e−15 m |
| Short-preset full-skin preservation /408 selected poses | gap0 |
| Event inverse clock error on tested events | 0 |

Floor ≥−0.1mm, post-plant drift ≤0.1mm and segment delta ≤1µm are finite technical bounds. Floor summary above is480Hz/events; dense post-plant measurements are specifically for rigid-foot hold. Independent review may use a different denser floor union. None proves continuous extrema, collision/self-intersection, world support, arbitrary phase/duration behavior, artistic rhythm, interrupted transitions or gameplay/G1.

The default long linear case (phase0.6/fade0.36) preserves the unretimed failure at−7.594mm and source weight≈0.166667 at its old elapsed plant. Retiming has source weight0 by its **later** plant, and finite post-event hold passes. Both use the same immutable model. Passing the32 tested retimed cases does not erase the historical eight baseline failures or approve a runtime policy.

## Data archive and reproduction

Use Node24 with installed Three r170; no installation, network, DCC, Python or provider is needed:

```sh
node run-retime-study.mjs /path/to/repo /path/to/external-output
node verify-study.mjs /path/to/repo /path/to/new-external-verification
```

The large trace is stored as deterministic **`retime-metrics.csv.gz`** using Node zlib. `traceArchive` in the audit stores decompressed SHA/byte count and gzip SHA/byte count; gunzip restores the exact CSV. `retime-events.csv` stays readable. The CLI generates the gzip directly; source path, baseline helper and five runtime hashes are compared before/after.

The verifier records two byte-exact audit/gzip/event reproductions plus pre-write rejection of repo root/nested, filesystem root, repository-directory symlink, source-file symlink, dangling output-file symlink, changed frozen recipe and changed helper (nine cases total). Outputs must be outside the repo; existing output files must be single-link regular files. Verification scratch must be new. All files are review-only, pending independent core/media review and parent archival.

## Archived independent evidence

[ST-22-55 QA](../../../../../04-Dev-Plan/qa/ST-22-55/README.md) contains independent core/raw-data and paired baseline/retimed media reviews, byte-exact parent reproduction, and explicit event latency. All32 retimed presets pass finite constraints; the eight unretimed baseline failures remain. No art/world-contact/gameplay/G1 acceptance is implied.
