# ST-22-74 · independent studio_qa review

**PASS with limits: 28 PASS, 0 NEEDS WORK, 2 NOT VERIFIED scope groups. No blocking finding.** Twenty-seven groups are reviewer assertions/observations; one is explicitly supplemental shared-CLI reproduction. Source/model/preview remain DRAFT; G1 remains open.

Tested frozen base `20c163e126b49275e5b712465e9baaf725062f50` on Three r170, Node24.22.3, Python3.12.14, Chromium/SwiftShader PC and emulated Pixel7 landscape. Input validation uses **54 exact SHA256 file pins**, never current HEAD equality. Metadata commits may change HEAD without changing these inputs.

The candidate is the canonical70 JSON with exactly `bridgeDurationSeconds: .12 → .08`; both variants import immutable helper70 `92c0e60d4abb5ab136b8bbefcaa3eb6924a3961d845f222eb13ecf76ee4eed31`. No helper fork, model, fire/cue policy, runtime or profile selection is introduced. The recipe records this sole candidate as preselected; I verified that the retained package contains this one candidate and no search. I cannot infer historical intent independently beyond that frozen record.

| Review suite | PASS groups | Evidence |
| --- | ---: | --- |
| Raw/config/branch/native/cues/trajectory/rates | 9 | core/core-report.json |
| Actual helper/observer/session behavior | 10 | sessions/observer-report.json |
| Render raw/encoding/paired poses/plot lineage | 4 | media/media-report.json |
| Fresh WebGL buffers, PC controls, touch controls | 3 | render/render-probe-report.json |
| Opened visual evidence | 1 | visual-review.json |
| Supplemental shared Worker CLI | 1 | cli/cli-report.json |

The independent raw audit parses all 19,693 unique composite envelope IDs: 960 pose rows, 960 metric rows, 480 branch pairs, 7,784 trace rows (7,682 live), 3,841 paired trajectories, 322 cues and 5,346 fixed-grid rate intervals. Each variant has ten profiles, 23 trigger receipts, 19 seams, 76 primary stencils plus four declared finer holdouts. Six pose slots retain separate old/new same-time anchors. Derivatives use each branch anchor, never jump/h, and angular vectors use spatial tangent-space quaternion differences. Run-key/wrap, Shoot key/fade/carry/command annotations are independently rebuilt from direct GLB Float32 key times. Primary finest h equals the unchanged helper estimator h=1/15360; holdout h=1/61440 is not monotonic proof.

The direct GLB STEP/LINEAR/CUBICSPLINE sampler and composed native FK do not call Worker CLI/math/observer or comparator66. Only this stable utility was reused with pinned provenance from independent73; all .08/.12 outcomes are recalculated. Maximum native matrix residual is 8.666619777386586e−8 at `trace/control70/unpaused-shoot-stream/mid:87`, wall `.30000000000000004`, shot age `5.551115123125783e−17`, weight `7.919302844717607e−45`. This known tinyweight normalization limit is retained, never described as rawGLB exactness. Branch scalar/vector recomputation residual≤2.3954e−11; rate residual≤7.2387e−14.

The result is a trade-off, not a winner. The following are separate finite maxima and can occur at different times:

| Profile | Max angle .12 / .08 (deg) | Max socket configuration rate .12 / .08 (m/s) |
| --- | ---: | ---: |
| default | 76.178651 / 76.022210 | 6.889351881 / 10.704197060 |
| early | 15.761828 / 15.226240 | 9.472140890 / 8.188568927 |
| mid | 48.845232 / 46.558763 | 6.889351881 / 9.682669439 |
| late | 15.274191 / 15.274191 | 7.103260443 / 7.206807885 |
| shifted | 52.502067 / 50.228592 | 6.411426638 / 10.280714736 |
| run-loop | 39.009853 / 34.158925 | 12.787486386 / 12.787486386 |
| rapid | 30.194023 / 23.637725 | 7.307326246 / 7.361841654 |
| recursive | 62.169034 / 60.371893 | 7.678875588 / 8.741797077 |
| equal-time | 73.908591 / 73.908591 | 7.678875588 / 9.450843760 |
| gap | 0.000000 / 0.000000 | 7.678876833 / 7.678876833 |

Selected gain and regression witnesses (full exact receipts and all ten profiles are in report.json):

- Rapid angle/tip gain: control `rapid:109`, sample at `.3958333333333333`, 30.194023° / 1.3716267638973445m; short `rapid:108`, sample at `.39166666666666666`, 23.637725° / 1.080564148975355m. Population: unpaused-shoot-stream. These are native-relative diagnostic values, not target/miss/hit distances.
- Default socket-rate regression: control `default:51->52` ends `.19583333333333333`, Δt `.00416666666666668`, 6.889351881181654m/s; short `default:127->128` ends `.45`, Δt `.004166666666666707`, 10.704197060332977m/s. Both use consecutive uniform 1/240 samples.
- Default ArmR configuration-rate regression: control `default:271->272` ends `.9791666666666666`, 10.628461890178476rad/s; short `default:126->127` ends `.4458333333333333`, 13.22404652519352rad/s. Both Δt `.004166666666666652`. Shifted ArmR also increases 8.469383774→12.368416043rad/s; exact witnesses are retained.
- Early socket-rate gain: control `early:78->82` ends `.2833333333333333`, 9.472140889901533m/s; short `early:74->75` ends `.26666666666666666`, 8.188568926668786m/s; both Δt `.004166666666666652`.
- Rapid cut `.34`, Muzzle finite branch gap at h=1/15360 increases 2.043714826224765e−5→2.3627020202452334e−5m/s; h=1/61440 holdout is 4.9917882430000825e−5→5.029656516585289e−5m/s. Default finest increases 3.540788426311489e−5→1.1930668645987531e−4m/s and recursive cut `.46` 2.7993541657554812e−5→8.56126958676326e−5m/s. No universal continuity/smoothness claim follows.

All command snapshots and near-equal-double rows remain raw while the supplementary rate population excludes them. The 322 source cues independently classify as 188 reachable, 132 superseded, two near-double ties and zero exact ties; none is dispatched. The manual population is separate (1,366 trace rows, 1,264 live); each variant has 167 visible manual FX rows. Source aim/flash AGE booleans are never substituted for actual manual FX. Pause holds authored pose/carry while FX advances/expires; reset retains global clocks and reuses resources; disposed observer returns null. Same-time incoming native reference can jump. The copied observer adds no rig or mixer.

Media checks cover 162 rows/148 live, actual Float32 line buffers, four marker world positions, materials/depth test/dash style, independent NDC projection, UI text and button bounds. Cast Float32 buffers match exactly; maximum endpoint rounding residual is 1.0635447322826508e−7m. Control .12 reproduces all 81 frozen70 candidate pose/action/FX/clock rows exactly. Across 74 live .12/.08 pairs, body/native/actions/FX/global clocks match; 20 pairs have changed arms, as expected. Four PC cut snapshots per variant retain zero sampled muzzle jump. Guide dispose hides six primitives and nulls DTO while preserving prior buffers/materials; no GPU/GC claim.

Encoded validation covers 11 PNG, three H264 MP4 (79 frames each at30fps), eight still/frame comparisons and four hstack-half comparisons. Ten scientific plot series reference exactly 680 reselected raw composite IDs, including four primary h, the preselected holdout and nativeRun baseline. The maximum paired unpaused socket separation is 165.13141226096253mm at `trajectory/paired/unpaused-shoot-stream/default:132`, wall `.4666666666666667`; this is configuration separation between durations. Frame23 is wall23/30≈.766667, not the exact .75 command. Historical pending-review captions are capture-time metadata.

Fresh Chromium checked eight PC frames `[11,13,19,23,34,54,71,72]`, actual WebGL buffers/markers/materials and retained hidden dispose buffers; PC clicks and Pixel7 landscape emulated taps verified pause/step, FX expiry, retry and dispose, with zero errors. The scientific plot plus seven retained/decoded/fresh image views were opened and inspected. This is not artistic approval or human/real-device playtesting.

**NOT VERIFIED:** continuous C1/C2/global smoothness, physical game speed, winner/profile/policy/runtime/performance selection; source/model/preview art acceptance, contact/target/hit policy, human/real-device playtest and G1. Mixed gains/regressions are valid for this bounded study.

Reproduce from any checkout with matching pins, using fresh sibling output directories. Scripts require only already installed Node/Three/Playwright/Chromium/ffmpeg/Python NumPy/Pillow; no installation, provider, login, paid generation or credits were used. All Reviewer writes stayed in the assigned evidence directory; repository sources were read-only. Root owns repository docs/native canvas/game checks/commit.

```sh
REPO=/path/to/2D_platform_game
STUDY="$REPO/05-Assets/prototype-3d/review/kai-unit-k/single-rig-short-bridge-study"
EVIDENCE=/path/to/retained/reviewer
FRESH=/path/to/fresh-external-output
python "$EVIDENCE/review_core.py" "$REPO" "$STUDY" "$FRESH/core"
python "$EVIDENCE/review_media.py" "$REPO" "$STUDY" "$FRESH/media"
node "$EVIDENCE/probe_sessions.mjs" "$REPO" "$STUDY" "$FRESH/sessions"
node "$EVIDENCE/probe_render.mjs" "$REPO" "$STUDY" "$FRESH/render"
node "$EVIDENCE/reproduce_cli.mjs" "$REPO" "$STUDY" "$FRESH/cli"
```

Each runner validates exact input bytes. CLI reproduction is explicitly supplemental shared-code evidence; acceptance rests on the separate Reviewer calculations and observations. No source edit, assetgen, dependency install, issue, commit, merge or publication was performed.
