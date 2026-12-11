# ST84 fresh independent runtime review

**PASS_BOUNDED_MEASURED_COUNTERFACTUAL_DRAFT.** This is a fresh runtime review of the frozen Worker implementation and one measured counterfactual, distinct from the earlier method-only receipt. It approves the bounded measurement evidence and controls. It does not approve an asset candidate, runtime integration, art or G1. No persisted candidate exists; human/art approvals remain0, G1 open.

Scope: Cyber Vanguard, Three r170 (installed0.170.0), Node24.22.3, Blender4.3.2/current importer4.3.47, Python3.12.14. Fixed predeclared Shoot5/34 clock0.08823529879252116s, Blender frame2.117647171020508 at24fps/base1. Plan commit9db491f4c78fcc3b88db34316be3ffac9355b7ff, frozen Worker13files428080bytes, SHA-list e96d406d0622cfdb8751688d046883291ff8b95c64bdc1938b794ddd2aea7b30, manifest295b0b6dbe1fc70c91b7eb80b64a945f6fc31cf8acaba51cf880b9a4fb28ca0f.

Read-only QA role/router and Three glTF loading guidance were read from the assigned Game Studio Hub. The catalog examples target r187; this review uses installed r170 APIs and hashes. No installation, network, provider, purchase, source save/reimport/export, product change, commit or push. No images are needed for this numerical memory-only experiment. Root retains full tracked-source/game/docs integration-check responsibility.

## Reproduce

Run the frozen Worker CLI separately into new external directories, then run this reviewer against those fresh point streams:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /FROZEN_WORKER/run.py /REPO /NEW_WORKER_RESULTS /NEW_WORKER_TRANSIENT
PYTHONDONTWRITEBYTECODE=1 python3 /REVIEWER/audit.py /REPO /FROZEN_WORKER /NEW_WORKER_RESULTS /NEW_WORKER_TRANSIENT /NEW_REVIEW_RESULTS /NEW_REVIEW_TRANSIENT
```

The reviewer does not import Worker modules. Its only shared runtime dependencies are actual installed Three/Bpy/importer APIs and read-only repository evidence. Inputs and outputs must have no symlink ancestors; review results and transient paths must be new, distinct, outside the repository and packages. All six selected ordinals are fixed:0,2158,3879,3934,3958,6831. No new time grid is run. Blender/Mesa/Matplotlib configuration/logs stay in external transient state. Commands and external log paths are in `results/commands.json` and vary by invocation.

Stable reviewer outputs: **audit.json, own-native.json, own-bpy.json, preservation.json**. `results/audit.json` is the machine-readable review. `report.md` explains evidence and limits; `findings.json` distinguishes blockers from unverified quality. `finalstamp.json` records the initial-to-final guard and evidence/source hashes. No full vertex streams or source GLB/blend/importer copies are included.

The first own Bpy script hit an unsupported Action context attribute after completing cleanup, before emitting its report. The context reporting getter was corrected; final own Bpy and portable audit subprocesses exit0 at the unchanged clock/policy. `implementation-history.json` retains that harness-only failure; it is not hidden as a clean first attempt or a policy experiment.
