# ST-22-82 · Independent one-case clock audit · PASS

**PASS_ONE_CASE_NATIVE_CLOCK_SUBSTITUTION_CORRECTNESS**, 0 open findings/blockers. The fresh reviewer ran the frozen Worker CLI, independently audited all 6,832 vertex pairs for each of three comparisons and the Muzzle origin, then corroborated ten selected native world points through a newly authored Three r170 probe. No Worker modules were imported by the audit or own probe. Diagnostic/model/art remain **DRAFT**, G1 open, 0 human/artist approvals.

Requested time is 0.08823529762380264 s; fresh Blender combined frame2.117647171020508/24 gives 0.08823529879252116 s, a difference of **1.1687185247355458e-9 s**. Native maximum clock response is **0.000007145318444848351 mm**. The baseline B−Nrequested maximum **40.15767560807953 mm** becomes a remaining B−Nactual maximum **40.15768275001159 mm**. All three maximum witnesses are global ordinal3934 in this case. Muzzle origin norms are 38.00882415060692 / 0.000006758693799295357 / 38.00883090601666 mm respectively.

The substitution leaves a discrepancy at this sample. It does **not** isolate interpolation/import/skin/FP/backend causes, establish a general clock bound or prove a source defect. Maximum norms must not be added; the audited decomposition is pointwise D=C+R. The measured floating-point reconstruction residual is zero for this case, not assumed zero universally.

Independent reductions use `math.dist`/`math.fsum`, compared with the Worker sum/Kahan results using a declared 8ULP numerical roundoff allowance; actual observed differences are 0ULP for all recorded scalar metrics. This allowance is unrelated to any asset acceptance tolerance. The audit checks exact baseline coordinate digests and Muzzle origins against ST81, requested/actual clocks, all finite points, witnesses/ties, RMS, sum of squares and max component. The original3934 point and socket decomposition match every vector field.

Own native probe uses fresh rigs/actions and `mixer.update(seconds)`, while the shared ST81 probe uses `mixer.setTime`. At ordinals0/2158/3934/3958/6831, both declared clocks agree exactly for all ten world points, Muzzle origins and clocks/states. This does not add a new time grid. Blender evaluation/static mapping/weights/topology checks reuse pinned ST81 probe code and are separately labeled shared evidence, not an independently authored Blender evaluator. The fresh shared outputs and their source pins were audited.94 relevant source/plan/ST81 files plus the closed Worker package remained unchanged; root owns broader3413-file integration guards.

## Reproduce

Use existing Node24.22.3/Three0.170.0/Blender4.3.2/importer4.3.47/Python tools. No install/network/provider/export/save. Every output/transient directory must be fresh, outside the game repo, without symlink ancestors. Commands with absolute paths substituted:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /WORKER/run.py /REPO /NEW_WORKER_RESULTS /NEW_WORKER_TRANSIENT
PYTHONDONTWRITEBYTECODE=1 python3 /REVIEW/audit.py /REPO /WORKER /NEW_WORKER_RESULTS /NEW_WORKER_TRANSIENT /NEW_AUDIT_RESULTS /NEW_AUDIT_TRANSIENT
```

The second command runs the independent reducer and own native probe and writes one stable `audit.json`. Compare it byte-for-byte with `results/audit.json` in this bundle. Raw full coordinates/probe outputs remain external. Source review and actual commands/exit codes are retained; final stamp pins the reviewed Worker SHA-list. No additive check-group count is invented.

Continuous/full curve, general clock error bounds, curve-conversion diagnosis, C1, aim/contact, PBR, neutral/anatomical acceptance, export roundtrip, game runtime, performance and human/G1 acceptance remain unverified. No new visual/plot claim is made; this scope needs no new image.
