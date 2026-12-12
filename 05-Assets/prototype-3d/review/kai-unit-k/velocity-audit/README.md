# Unit-K · finite velocity audit of frozen pose carry

**DRAFT / DIAGNOSTIC ONLY.** This package measures the unchanged ST-22-58 pose-carry adapter. It creates no animation/model, chooses no gameplay policy and grants no C1, art, contact, runtime or G1 acceptance. A continuous sampled pose at a restart is a separate question from matching velocities.

## Frozen inputs

The source is the eleven-clip Land-Plant GLB, SHA `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`. The installed engine is Three **r170** with Node24. The CLI checks these immutable dependencies before writing output files:

| Dependency | SHA-256 |
| --- | --- |
| ST-22-58 pose carry | `3d47d490bf9af0d9692873b10a3e9fd64e16895cfc941ffc5c593dae845bbd50` |
| ST-22-57 restart coordinator | `77a7265cd3e1502e05001e903b5d364f01af7e74dfda6b65243fcbd69af024ef` |
| ST-22-56 overlay | `ba42f438adedd423ef5aef48df6c3acf77278388ad021012366954d3ae25d503` |
| ST-22-55 retimed clock | `3adbaca3022cf94bf50cdd808cf386ea5f65f0b0d150380e0c0664a5f81b1904` |

Source event/VFX and all five runtime GLB hashes are also checked before/after. Imported original node TRS and complete animation track arrays/times/values retain their digests. Normalized quaternions are temporary diagnostic copies; no sampled or source pose is normalized in place. No provider, generation, credit, purchase, runtime or physics request is made.

`velocity-scenarios.json` SHA `74f7a59ca9c47382266a7e67056568b9aa50289dae95a7e8e32934d6255d8546` and pure `velocity-math.mjs` SHA `aca768afa4959e48e713846d0f9242bc6dce506dc22c144de1dcb4d5ad135668` are frozen by the CLI. The pure module has no Three, scene, sampler, filesystem or network imports.

## What is measured

The grid retains **24 unique ST-22-58 profiles**: phase0/0.6 × base fade0.12/0.36 × request pair[0.24,0.44]/[0.54,0.72], each with one hard control and pose-carry durations0.06/0.12s. Five edge request streams—rapid, equal timestamp, gap, prior nominal-end tie and fire tie—run in hard/carry0.12 modes, giving **34 profiles**.

Only a new positive-visible interval with an actually active outgoing shot creates a `cut` seam. Only an enabled bridge that survives until its end creates a `bridge-end` seam. First shots, gaps, zero-duration same-time actors and replaced bridge ends are retained as skipped entries. There are **51 seams:32 cuts and19 bridge ends**. No hidden zero-duration rig is treated as a visible motion branch.

Each seam is sampled at seven global-time steps:

`h = 1/240, 1/480, 1/960, 1/1920, 1/3840, 1/7680, 1/15360 s`.

World-space markers are **Muzzle, Pelvis, FootL, FootR**, in metres. Local rotation diagnostics are **ArmR and ForearmR**, with spatial angular velocity expressed in each joint's parent frame, in radians/second. These are marker and local-quaternion measurements, not full-skin velocity or continuous collision/contact tests.

### Branches and formulas

The outgoing anchor is evaluated by `sampleActorContinuation(oldId,s)` at the same global seam time as the incoming selected anchor. The hard control's positional jump is stored separately. It is never divided by `h` and called physical velocity.

For marker positions, using separate anchors:

```text
v_left  = ( 3*p_old(s) - 4*p(s-h) + p(s-2h)) / (2*h)
v_right = (-3*p_new(s) + 4*p(s+h) - p(s+2h)) / (2*h)
gap     = length(v_right - v_left)
jump    = p_new(s) - p_old(s)
```

For each quaternion branch, a normalized diagnostic copy defines the shortest-hemisphere rotation vector `r(t) = 2*log(q(t) * inverse(q_anchor))`. The same second-order stencil acts on `r`, with its anchor vector0. This is spatial parent-frame angular velocity. A nonidentity-anchor constant-twist fixture checks multiplication order; quadratic marker, antipodal quaternion, invalid-input and raw-input-immutability fixtures check the formulas. Local angular vectors across a hard orientation jump are branch diagnostics, not a physical instantaneous acceleration.

The sampler records selected actor identity/visibility separately from the actor being evaluated. A hidden outgoing continuation is useful for its left anchor, but is not a currently displayed character or active effect.

### Boundary annotations

Each side records potential native Fall/Land/Shoot key, request/effective-end, carry start/end, base fade/catch-up and Land plant/clamp boundaries inside its two-step stencil. Exact anchor boundaries are listed separately. Keys belonging to a zero-weight native action remain annotated; likewise a catch-up-end time can be inactive when target clock ratio is1. These flags describe potential numerical/interpolation boundaries, not automatic defects.

`nearest_fall/land/shoot_key_asset_distance_s` are **absolute distances from the sampled clip clock to a raw key in asset seconds**, not key timestamps. `nearest_left/right_boundary_distance_s` and JSON `nearestLeft/RightBoundaryDistanceSeconds` are **absolute global-time distances from the seam to the nearest non-anchor candidate boundary**, not boundary timestamps. Left/right indicate which branch's boundary set was inspected; the nearest distance is unsigned and can refer to a boundary on either temporal side. The actual crossing labels are strictly side-specific.

Raw Float32 keys near requested decimal boundaries can differ by nanoseconds, for example the Shoot key near0.12s. A small finite bridge-end estimate can therefore reflect source interpolation and roundoff as well as easing. Finite-step convergence does not prove differentiability at every time.

## Outputs and exact schema

- `velocity-audit.json`: profile plans/bridge snapshots, explicit seam and skipped records, all finite estimates, units, source/track hashes, raw/gzip hashes and implementation checks.
- `velocity-poses.csv.gz`: **4,284 rows**, actual/base snapshots for six stencil slots (`old-anchor`, `new-anchor`, `minus1`, `minus2`, `plus1`, `plus2`). Columns include raw marker XYZ, ArmR/ForearmR local quaternion components/norm deviation, global/native clocks, native per-binding weights, carry alpha, actor/selected IDs and raw-key distances.
- `velocity-metrics.csv.gz`: **4,284 rows**, including2,142 actual and2,142 base-control rows. Each row is keyed by profile/seam/h/scope/kind/name, with separate jump, left/right velocity and velocity-gap XYZ/norm, explicit spaces/units and boundary flags. There are four world marker and two angular joint rows per scope/stencil.
- `velocity-events.csv`: **72 rows**, retaining the frozen restart plan's nominal/effective event ledger. This file is authoritative for the effective fire/flash schedule.

Pose `flash_visible` has a required `flash_semantics`: `selected-effective`, `continuation-nominal` or `base-no-shoot`. In particular, an outgoing hidden anchor may report its hypothetical native nominal flash even though the selected restart actor's effective old flash has ended. This diagnostic does not attach, render or dispatch VFX.

CSV vectors are split into numeric components and norms. `kind=marker` uses `space=world`, velocity unit `m/s`, jump unit `m`; `kind=angular` uses `space=spatial-parent-frame`, velocity unit `rad/s`, jump unit `rad`. Raw and compressed hashes preserve lossless provenance. Gzip timestamps are fixed and two full runs reproduce every output byte.

## Observations in the finite data

The Worker passes **42 implementation/coverage/provenance checks**. They verify diagnostic execution and protection, not natural movement. Protected Pelvis/FootL/FootR marker gap to the concurrently sampled base is0, candidate Muzzle same-time cut gap0, and native marker identity at inherited actor aim/fire times0. This does not add a new full-skin preservation claim beyond the frozen ST-22-58 evidence.

At the finest step `h=1/15360s`:

| Case | Muzzle position jump | Muzzle branch-velocity gap |
| --- | ---: | ---: |
| Default hard restart, phase0.6/fade0.36/A0.24/B0.44 | 0.551369129m | 0.732592246m/s |
| Default carry0.12 at B cut | 0m | 0.307299621m/s |
| Default carry0.12 bridge end | 0m | 0.000000513949m/s |
| Rapid carry B0.28 cut | 0m | 8.289871554m/s |
| Rapid carry C0.32 cut | 0m | 1.735170679m/s |

The default carry cut's local angular mismatch is about0.235993595rad/s at ArmR and0.393356114rad/s at ForearmR. Rapid B is about14.471487789rad/s and2.544853817rad/s. These finite results show why sampled positional continuity alone is insufficient for a smoothness conclusion. They are not gameplay thresholds or a general C1 theorem. The full h-series and boundary annotations must accompany any interpretation; the hard jump is distinct from its finite branch-velocity estimates.

The default profiles for plots are `grid-18` hard, `grid-19` carry0.06, and `grid-20` carry0.12. Rapid candidate is `fixture-rapid-pose-carry`.

## Reproduction and protection

Requires Node24 and the repository's already installed Three r170. Outputs must be outside the repository; filesystem root, directory symlink ancestry, output symlinks/dangling links and hardlinks are rejected before output-file writes.

```sh
node run-velocity-audit.mjs /path/to/repo /path/to/external-output
node verify-study.mjs /path/to/repo /path/to/fresh-external-verification
gzip -dc velocity-metrics.csv.gz > /path/to/external-metrics.csv
sha256sum --check SHA256SUMS
```

`verify-study.mjs` checks two byte-exact reproductions plus11 prewrite/changed-recipe/changed-math controls (**12 checks**). `DELIVERABLES.txt` lists the compact retained package; scratch/reproduction directories are excluded. Parent plots and independent raw/core verification are separate evidence. No animation, movie, runtime code, controller, provider job or G1 state is changed by this package.
