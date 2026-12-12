# Capture schema · ST72

`media/{candidate,control}/render-report.json.gz` is gzip of original full JSON bytes; retention receipt records compressed and decompressed SHA.81frames/variant =79PC frames0..78 (30fps/2.6s), plus touch frames23/54.74live rows/variant; disposed rows preserve lifecycle but geometry null. No raw row reduction, display rounding or animation resampling during retention.

| Field | Meaning |
| --- | --- |
| inputHashes, variant, schedule | Exact renderer/helper/observer/GLB/recipe/dependency files; separate variant command stream |
| sourcePreview, guideSemantics, guideLengthM | Frozen source age annotations;2m debug convention, depthTest false overlay |
| frame, wallTime, mode, paused | Sample ordinal/time, touch marker where relevant, character pause |
| receipt | Frozen67/70 copied helper snapshot; clocks/actions/shot/carry/nativecache/FX/owned resources |
| cuts | Exact-time before/after Shoot receipt +beforeAim/afterAim +own Muzzle jump; separate from30fps still |
| raw.characterMatrix/nodes | Current world character matrix;14bones/socket localTRS and world matrix, xyzw quaternion |
| raw.effectMatrix/effectLocal/visibleBounds | FittedFX transform/visibility and sampled rendered-vertex bodyworld/NDC box |
| aimReference | Frozen71 observer copied actual/native matrices, socket/direction/tip, angle rad/gap m, lineage, clocks/0reference rigs/mixers; null afterdispose |
| guideGeometry | Actual drawn Float32 two-endpoint line buffers/local-to-world matrices; endpoint marker world matrices; color/depth/dash. Null afterdispose. |
| guideNdc | Four projected double endpoints, order actual socket/tip thennative socket/tip; not the buffer's Float32 rounding |
| guides | Six debug primitives, visible flag, depthtest false, helper rig count, observer0rig/0mixer; scene primitives remain allocated hidden afterhelperdispose |
| sourceAnnotations | Current active shot age in aim/flash intervals; dispatched:false; separate from receipt.burst.visible |
| viewport/uiLayout | CSS viewport/pixelRatio, actual text range/header/footer/button bounds |
| ui | PC/touch click/tap receipts: run,pause/held,FXexpiry,retry/dispose; disposedAim cached read null/hidden |
| encoded/errors/status | ffprobeH264 dimensions/30fps/79frames, browserpage/console/HTTP errors, capture execution status |

Matrices column-major affine16; positions/tips/gaps meters; angle radians, display degrees; mixer/time seconds. Native reference uses current copied chain with only ArmR/ForearmR quaternion replaced; no target/range/collision semantics. Audit independently reconstructs the source glTF parent chain and composes raw TRS; it does not make a new animation sample. Static Unit-K/Unit-K_Rig TRS come from rawGLBJSON, animated bone TRS from capture, native pair from receipt.carry.nativeLocalQuaternions.

Frozen70 receipt/bone/FX/clock comparison is exact; camera and body NDC projections differ deliberately. Audit against retained files regenerates compareH264/decodedframe and numeric report outside repo. Encoding MAE bound verifies correspondence under compression, not aesthetic quality. Same-author audit/reproduction, no fresh independent OWR acceptance.
