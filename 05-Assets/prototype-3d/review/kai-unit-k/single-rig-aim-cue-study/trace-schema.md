# Raw schema · ST71

CSV UTF-8/header/newline, comma separator, RFC-style doubled quotes for JSON cells; numbers are JS double serialization without display rounding. Trace is gzip with fixed timestamp; audit hashes both compressed and decompressed bytes. Source files and dependencies are pinned/recorded in recipe and audit. `sample_id` is unique within `(variant, scenario)`, in capture order.

| Fields | Meaning |
| --- | --- |
| variant, scenario, profile_type | pose67/velocity70; frozen69 profile ID or separate manual-pause-fx |
| sample_id, sample_kind, event_index | capture ordinal; sample/command-before/command-after; command index when applicable |
| time_s, epoch, paused, state | wall seconds, reset epoch, declared character pause, helper lifecycle |
| character_clock_s, fx_clock_s | helper mixer clocks; character pauses, FX continues; reset retains global clocks |
| shot_age_s/weight/active/count | current helper Shoot receipt, copied; completed inactive age may clamp |
| carry_active/age_s/weight | bridge receipt; no velocity derivation from these geometric samples |
| actual_fx_visible/time_s/count | real manual Burst receipt, not a source cue annotation |
| source_aim_window_annotation | active shot age in source [.13,.38) |
| source_aim_to_fire_annotation | active shot age in [.13,.18) |
| source_flash_age_annotation | active shot age in [.18,.38); never dispatches |
| source_fire_age_delta_s | actual current shot age minus .18; null if inactive |
| exact_scheduled_cues | JSON array of ledger annotations whose scheduled double equals row time; may be superseded/tied, not current fire |
| guide_length_m, angle_rad, socket_gap_m, tip_gap_m | positive diagnostic length; atan2 unit-direction angle; world socket/tip distances |
| actual/native_world_matrix | JSON column-major affine16 from live actual socket and copied native FK |
| actual/native_position_m/forward/tip_m | JSON vec3 world meters / normalized direction / guide endpoint |
| actual/native_arm_quaternions | JSON pair of xyzw local quaternions, ordered ArmR then ForearmR |
| effect_axis_dot/forward_offset_m/lateral_offset_m/world_matrix | fittedFX attachment receipt, including while hidden |
| helper_mixers, reference_mixers | live helper2, disposed0; observer always0 extra mixers; separate CLI oracle not included |
| velocity_metadata | copied velocity70 receipt or null/control; diagnostic only |

Disposed rows retain lifecycle/clocks/counters but all aim geometry is empty/null, never a fake zero angle. Rows retain same-time command order and near-equal doubles; do not deduplicate by rounded time.

Ledger: `variant,scenario,event_index,cue,source_age_s,scheduled_time_s,next_trigger_s,delta_to_next_s,status,tie_kind,dispatched`. Seven milestones per trigger. Status is REACHABLE_ANNOTATION_ONLY, SUPERSEDED_BEFORE_CUE, or TIE_NOT_DISPATCHED within1e−12 s. `tie_kind` is EXACT_DOUBLE/NEAR_EQUAL_DOUBLE/empty. Last trigger has empty next/delta. Every dispatched cell is false. No manual fixture ledger is generated because paused wall/authored mapping is instead retained in trace.

Audit summaries take maxima over **all live rows**, retaining witness `(variant,scenario,sample_id,time_s,sample_kind)` for each geometric metric. Subsets include source aim→fire, source flash age, actual manualFX, and outsidecarry; empty subset max0 means no rows, not verified equality. Always inspect subset row count. Plots use all live rows in stored order and selected exact-time witnesses; manifest retains row IDs and field/aggregation lineage. Charts show meters/degrees/seconds; raw angle stays radians. No derivative, continuous upper bound, hit/range/target or quality threshold is defined here.
