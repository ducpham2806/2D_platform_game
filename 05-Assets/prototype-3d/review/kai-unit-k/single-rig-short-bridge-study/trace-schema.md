# Raw envelope schema · ST74

`short-bridge-raw.csv.gz` is RFC4180-style CSV with exactly five columns. gzip is deterministic with level9; SHA256 of compressed and plain bytes is retained in the report. Parse CSV normally, then JSON.parse `payload_json`. Never split CSV rows on commas manually; quoted JSON contains commas and quotes. Full JavaScript numeric stringification is retained; no time rounding/dedup tolerance is applied.

| column       | meaning                                                               |
| ------------ | --------------------------------------------------------------------- |
| record_type  | `pose`, `metric`, `branch-pair`, `trace`, `trajectory`, `cue`, `rate` |
| variant      | `control70`, `short74`, or `paired`                                   |
| population   | explicit population below                                             |
| record_id    | unique within record_type+variant+population                          |
| payload_json | full source record, including vectors/matrices/annotations/flags      |

Record IDs and payloads:

- `pose` / `unpaused-branch`: `<seam>@<h>:<slot>`; six slots `minus2,minus1,old-anchor,new-anchor,plus1,plus2`. Actual world marker XYZ, nativeRun XYZ, arm/native/captured quaternions, shot/carry/velocity/clock receipts; side-specific boundaries includes exact/near/crossed keys/wrap/fades/carry/commands. Same-time anchors have separate IDs and explicit `last_event_index`.
- `metric` / `unpaused-branch`: `<seam>@<h>:<marker|angular>:<name>`. Units and frame labels, jump vector, independent left/right finite rate vectors, velocity gap, nativeRun finite velocity baseline, six `pose_row_ids`; recorded jump is never divided by h to construct velocity.
- `branch-pair` / `unpaused-branch`: same ID as metric; named .12 and .08 times, gaps and delta, holdout boolean. Bridge-end times differ with duration; they are homologous boundaries rather than same-wall samples. Cut times agree.
- `trace` / `unpaused-shoot-stream` or `manual-wall-paused`: `<scenario>:<sample_id>`. Event order, time_s, sample_kind, event_index, epoch/paused/state, global mixer clocks and local ages, source AGE booleans, actual manual FX state, full actual/native matrices/frames/quaternions and metric values; uniform_grid_sample flags exact dense-grid samples. Disposed geometry fields are null. Near-equal times remain distinct even if labels/cues coincide.
- `trajectory` / same two separate trace populations: `<scenario>:<sample_id>`; matched same-time/kind helper receipts, paired socket/body/feet and joint configuration differences, angle/socket/tip gap deltas. Null/disposed pairs are omitted, never merged with unpaused results.
- `cue` / `source-age-annotation`: `<scenario>:<event_index>:<cue>`. Source age→scheduled time, following trigger and full double delta, reachable/superseded/tie status, exact/near-double tie flag, `dispatched=false`. This ledger does not drive effects or gameplay.
- `rate` / `unpaused-fixed-grid`: `<scenario>:<from_sample_id>-><to_sample_id>`. Supplementary finite interval displacement/deltaT and arm spatial quaternion-vector magnitude/deltaT; actual positive delta_t_s, endpoint IDs/time and explicit trigger crossings. Only consecutive1/240 uniform-grid sample pairs from ten unpaused profiles; all command snapshots and supplemental near-equal times are excluded. Not instantaneous velocity or a one-sided continuity metric.

Vectors: meters in world space for marker/socket/tip values; spatial-parent-frame radians for arm quaternion differences; right-handed Three r170. Rates are m/s or rad/s, time is seconds. Guide axes use normalized world Muzzle+Y after transform;2m is a diagnostic guide length. Native cache is same-time incoming reference and can jump.

Report witnesses include scenario and sample/row ID, time/kind, and h or actual deltaT as appropriate. `aim.summaries` retains population-specific source AGE/manual FX/outside-bridge subsets. `pairedUnpaused` never includes manual rows. `branch` keeps all19seams/23receipts and skips per variant. Sources69/70/71 and comparator66 are shared code, so results are self checks rather than independent oracle evidence.
