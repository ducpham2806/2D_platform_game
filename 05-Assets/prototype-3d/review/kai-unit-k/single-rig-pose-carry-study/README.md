# Unit-K · captured outgoing arm pose on one rig

**DRAFT / SELF-VERIFIED; independent review pending.** This is a separate fork of frozen ST66, with one character mixer and one fitted FX mixer. Runtime Kai/model/GLBs and game policy remain unchanged.

`triggerShoot()` captures the currently displayed ArmR/ForearmR local quaternions only when it interrupts an active Shoot or bridge. The new Shoot clocks/weights still follow frozen66. Over the review bridge0.12s, the displayed rotations slerp from the captured pose to the **current live native** mixed pose using clamped quintic progress. A fresh noninterrupting shot is unchanged. A trigger during a bridge captures the current carried pose recursively.

Before the next valid character mixer update, native local quaternions are restored from a private cache. Native PropertyMixer may skip unchanged property writes; without this restoration, externally overridden carried quaternions could feed back into the next native target. The new helper caches native output before applying the display override. Invalid arguments reject before restoring/mutating pose. Reads return plain copies and never advance clocks or matrices.

Pause freezes bridge age and all character clocks/weights; the FX clock still advances. Reset reuses resources/global clocks, restores Run phase and clears carry/shot/FX. Dispose stops/uncaches/detaches owned resources only. Source geometry/materials/clips are shared or deep-cloned as in ST66 and are not disposed/modified. This review helper allocates diagnostics and is not a production hot path.

[Recipe](single-rig-pose-carry-scenarios.json) pins both source GLBs, frozen66 control and ST56 weight helper. [CLI](verify-study.mjs) runs15 same-author actual-GLB groups: sampled cut continuity, moving-target quaternion interpolation, repeated dt0 cache restoration, protected skin/body/feet, paused active bridge/FX, recursive cuts, postbridge native parity, copied reads, invalid atomicity, reset/reuse, range/endpoint, configuration, cleanup and source integrity.

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-pose-carry-study/verify-study.mjs /path/to/repo /external/core
```

In the frozen66 fixture at characterclock0.42s/shotage0.25s, control Muzzle jump0.7047509862732555m becomes0 in the sampled before/after trigger. This is **sampled pose continuity**, not a global C0 proof or velocity/C1/C2, target aim/contact/art/G1 acceptance. No velocity is captured or carried, so derivatives may change at interruption. [QA ST67](../../../../../04-Dev-Plan/qa/ST-22-67/README.md) retains paired browser evidence and the explicit missing independent-review status.
