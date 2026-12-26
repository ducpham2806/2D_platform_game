# Unit-K · Full action bundle study · DRAFT

One Blender export plus one fixed sign-only derivative from frozen candidate86; source .blend and production consumers unchanged. Both files are818980bytes:

- Raw `Unit-K-AllClips-Raw-draft.glb`, SHA256 `27cb377fd7d0f976e5ace8f17da3c378b04bdb4b9430ffe3def1220aa8bea0fb`, preflight NEEDS WORK with7sign boundaries.
- Guarded `Unit-K-AllClips-SignGuard-draft.glb`, SHA256 `fb11fe45e1f27654719b76360c079c16296992657a2cb22e56d42a035d94d930`, preflight PASS for narrow data/sign/required-name scope. It is not production acceptance.

Exactly11clip names: Pose_Check,Run,Jump,Dash,DashToIdle,Idle,DashToFall,AirLand,Shoot,Fall,Land. Seven manifest Kai names present;13source joints/6materials/3626triangles,6995corners covering6832source IDs, diagnostic `_ST88_SOURCE_VERTEX` retained. Copied action data exact except names, Shoot from persisted zero-tangent candidate; other10 imported actions' original-GLB motion parity remains unproven.

Experimental guard changes2520Float32 sign bits/bytes at210keys across4streams (Jump.Thigh.R,Land.Arm.L,Pose_Check.Thigh.L,Shoot.Arm.R), negating in/value/out consistently. Raw JSON/header/times/other channels/geometry/rest rig/skin/weights/material/ID bytes unchanged; no normalize/retime/resample or source save/re-export.

75logicalrows/74clip-clockgroups: raw vertex max1.341719566m→guarded0.581158429µm; guarded max-rowRMS0.212056795µm, pooledRMS0.112104818µm/524625pairs; Muzzle max0.630487109µm. Shoot45rows, other10clips only0/half/end. **Five new raw sign-boundary interiors in Jump/Land/Pose_Check are NOT VERIFIED**; small errors at three times do not prove fullcurve quality or validate those intervals. Raw is retained for review.

[QA91](../../../../../04-Dev-Plan/qa/ST-22-91/README.md), [open intervals](../../../../../04-Dev-Plan/qa/ST-22-91/open-sign-intervals.json) and [recipe](../../../../../04-Dev-Plan/qa/ST-22-91/worker/README.md) preserve source controls/creator/readonly receipts and3actual r170 technical stills. No full runtime rig/socket/controller/VFX/two-room/PBR/performance/art/G1 acceptance. Independent review89/90/91 NOT_VERIFIED due agent credit,0human/art approvals,G1 OPEN. Next separately predeclare readonly holdouts at the five new intervals, then independent review/full asset gates before runtime.
