# ST-22-71 · Same-time native aim / cue diagnostic

**DRAFT / REVIEW ONLY; SELF-VERIFIED, independent review NOT VERIFIED.** Parent serial fallback after workspace agent credit failure; recovered Worker recipe only. No completed independent report recovered. [QA / scope](../../../../../04-Dev-Plan/qa/ST-22-71/README.md) records the blocker. Frozen67/70/GLBs/runtime remain unchanged; no new animation or gameplay firing policy.

## Observer

`measureSingleRigAimReference(THREE, session, guideLengthM)` reads a **fresh live** frozen67/70 session. It never advances/seeks/updates a scene, allocates a rig/mixer, clones a skeleton, or writes source TRS. The helper itself has one character rig/mixer and one fitted FX mixer. A separate frozen66 session exists only in the CLI as a native comparator; it is not part of the observer or a rendered character.

The actual socket uses `Muzzle.matrixWorld`. Native FK multiplies copied current chain TRS from the same character root, replacing only **ArmR / ForearmR quaternion** with the helper's native cache. Prefix includes all live external ancestors. Every other local TRS stays current Run. Numeric TRS/local/world coherence is checked; static-matrix ancestors and dirty transforms are rejected. Three r170's `matrixWorldNeedsUpdate` flag alone is not a freshness proof. Caller refreshes via the helper first. Disposed sessions return null; arrays/lineage are copied.

World forward = normalized linear world transform of local Muzzle **+Y** (normalize after scale/rotation). For actual/native unit directions u/v, angle = `atan2(length(cross(u,v)), dot(u,v))`; socket gap is Euclidean world translation gap. Tips = socket + **2 m** times unit direction. Tip separation includes both socket translation and direction. Guide length is a diagnostic convention, not range, enemy targeting, miss distance, hit probability or an acceptance threshold. `aimReferenceMetrics` also accepts copied finite affine matrices directly.

## Sampling and cue semantics

Two variants × ten frozen69 unpaused Shoot streams plus one separate manual wall/authored-time fixture: **7,688 trace rows / 322 cue ledger rows**. Grid1/240 s + trigger/bridge/cue boundaries±1/1920 s, tail20 ms after actual source clip end. Before/after commands are separate same-time rows; near-equal floating times are retained, not rounded or tolerance-merged. No derivatives or continuous bounds are inferred.

Source `preview-events.json`: aim [.13,.38), fire .18, flash [.18,.38), nominal duration .6 s. Actual GLB Shoot duration .6000000238418579 s; fitted MuzzleBurst .20000000298023224 s. Existing runtime flash .09 s is read/pinned only, not a dispatch input. These three timelines must not be substituted for one another.

Ledger milestones are annotations: reachable, superseded, or tie-not-dispatched. A declared `1e-12 s` tie tolerance identifies ambiguous event ordering, including `.17+.13=.30000000000000004` vs `.30`. Both main-profile tie rows are **near-equal**, not exact doubles. `exact_scheduled_cues` means the row's stored time equals the scheduled double; inspect `shot_age_s` and `source_fire_age_delta_s` separately. No cue dispatch occurs. All unpaused streams have actual FX false.

Manual fixture commands: Shoot .30/.34/.38, Burst .40, pause .42→.70, Shoot .75, Burst .76, pause .78→.90, Burst1.08, reset1.80, dispose2.40, end2.60. Character age/carry pause while FX clock continues. This deliberately early manual Burst can overlap carry; it is not the source preview fire cue or production timing.

## Results in retained samples

| Profile | pose67 max angle | velocity70 max angle | pose67 max tip gap | velocity70 max tip gap |
| --- | ---: | ---: | ---: | ---: |
| default | 76.178648° | 76.178651° | 3.158786 m | 3.158786 m |
| rapid | 17.621945° | 30.194023° | 0.808799 m | 1.371627 m |
| recursive | 56.334035° | 62.169034° | 2.438661 m | 2.660616 m |
| manual pause/FX | 59.215693° | 66.619257° | 2.549071 m | 2.825816 m |

Maxima are separate per metric/profile, not simultaneous witnesses unless raw IDs match. Velocity70's prior finite cut-velocity improvement is accompanied by larger native-relative direction deviations in several early/recursive samples. This diagnostic does not choose a profile or prove worse gameplay targeting. Default differs slightly numerically, not an exact tie.

All sampled source aim→fire and source flash-age subsets have angle/tip gap0: **260 /777 rows per variant**, including the separate manual fixture. Outside carry: **3,218 live rows per variant**, gap0. Manual actual FX has167 live rows per variant and can overlap large carry discrepancies; source flash-age annotations and actual manual FX visibility are distinct. Native FK vs separate66 comparator matrix residual0, direction norm residual≤3.34e−16, fitted axis dot residual≤2.89e−15. These are finite numeric observations.

## Run / evidence

Use existing Node/Three r170 dependencies; no provider, Blender, new package or paid generation required. Output must be outside the repository, not root/ancestor or symlink ancestry; existing output targets must be regular single-link files. Local recipe/observer and frozen inputs are hash checked before execution/output. Dependencies record actual bytes and enforce Three revision170.

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study/run-single-rig-aim-cue.mjs /path/to/repo /external/fresh-numeric
node 04-Dev-Plan/qa/ST-22-71/verify-study.mjs /path/to/repo /external/fresh-verification
python3 04-Dev-Plan/qa/ST-22-71/plot-aim-cue.py /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study /external/fresh-plots
```

[Raw schema](trace-schema.md), `aim-cue-audit.json`, deterministic `aim-cue-trace.csv.gz`, `aim-cue-ledger.csv`, manifest and SHA256SUMS retain provenance. Ten same-author core groups plus five reproduction/guard/protection groups pass; the retained receipt compares all three outputs byte for byte across two runs and against vendored raw. Fresh independent OWR review, animated native guide preview, target aim/contact/art/runtime/performance/human/G1 acceptance remain **NOT VERIFIED**. No new native scene render or phone test claimed.
