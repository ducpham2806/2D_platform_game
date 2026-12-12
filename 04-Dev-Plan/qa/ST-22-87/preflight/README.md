# Unit-K export preflight · READ ONLY

Validated preparation only: eleven source clip/action mappings, proposed first profile selecting Shoot, 19 supported exporter properties, frozen12 action fingerprints/reference context. **No GLB export, SaveAs, pose evaluation, action assignment or selection change is implemented.** Independent OWR review is NOT_VERIFIED after the Worker failed with workspace-agent credit exhaustion.

```
PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_EXTERNAL_RESULTS NEW_EXTERNAL_TRANSIENT
```

Requires existing Blender4.3.2/glTF addon4.3.47 (embeddedPython3.13.5), orchestratorPython3.12.14. Both new directories must be absent/disjoint/nonsymlink/outside repo/package. Caches/configs are owned external children. One Blender inspection process,180s timeout; orchestration240s. Five stable reports: source.json,operator-rna.json,report.json,pins.json,preservation.json. commands.json records invocation-dependent absolute paths; logs remain external. Failures return NEEDS_WORK/nonzero without a quality/export approval.

The root ran the final command twice in fresh directories; all five reports are byte-identical,3751 protected tracked files/candidate/source hashes unchanged. This is root self-check/reproduction, not independent review.

`clip-map.json` maps all11 source GLB names to candidate actions. Shoot maps to `Unit-K.Shoot.ZeroTangent.DRAFT`; the original `Shoot_Unit-K Rig` remains untouched and excluded from the proposed map. The first profile selects only Shoot; the other10 rows describe future full-bundle mapping. The candidate's new action is currently **unassigned**, fakeuser=true/rawusers1/zero object/NLA references. Any future ACTIVE_ACTIONS export must deliberately bind it in memory and restore context; this tool does neither.

`proposed-settings.json` is an unapplied option proposal, not a complete export recipe or production contract. Installed RNA supports ACTIVE_ACTIONS (active actions merged) and a merged animation name. The proposed name is Shoot. ACTIONS includes active and NLA actions; retaining original NLA strips is why future selection needs deliberate control. Frame range/sampling/axes/skins/material flags are validated for property type/enum only. Dynamic export_format options come from the installed pure get_format_items callback; its raw RNA default is not resolved without an operator instance.

No source-to-export vertex correspondence has been established. Custom vertex-ID attributes, actual interpolation/sampling, axes/material/socket/geometry behavior and glTF roundtrip require a separate predeclared export and review. Source CUBICSPLINE branches do not prove output parity. The proposed Shoot-only file would not satisfy the full runtime Kai clip bundle. G1 stays OPEN; model/art/proposal DRAFT;0human/art approvals.

Shared ST86 action-property serializer is pinned in the repo, not independent code. No exporter source/dependency/model copy, paid provider call, install, refill/purchase or uncertain-job retry. Root QA README records the exact blocker, static findings, failed pre-freeze read-only harness assumptions and next steps.
