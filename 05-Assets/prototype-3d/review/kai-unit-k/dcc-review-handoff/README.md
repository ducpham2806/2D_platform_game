# Unit-K editable DCC handoff · ST-22-79 · DRAFT

**EDITABLE_DCC_IMPORT_DRAFT_NOT_ART_OR_RUNTIME_APPROVAL.** Bản `.blend` này nhập từ GLB đã đóng băng để tiếp tục chỉnh mesh/deform rig/actions trong Blender. **Không phải nguồn authoring gốc**: không khôi phục lịch sử dựng, procedural modifiers, control/IK rig hoặc constraints gốc. Model, animation và VFX vẫn DRAFT;0 human/art approvals, G1 mở. Fresh independent review còn pending tại lúc freeze; kết luận cập nhật ở [QA79](../../../../../04-Dev-Plan/qa/ST-22-79/README.md).

## Nguồn và nội dung

Nguồn duy nhất: `05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb`, SHA256 `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`,891460byte. Nền Git `56b204cc151545d2e1f489631a60903d85529e4e`. Không có bản GLB lặp trong packet, không export GLB mới hoặc ghi đè model/clip/helper/VFX/runtime. Công cụ có sẵn: Blender4.3.2, bundled glTF importer4.3.47; không cài provider/package.

- Source1rawmesh/6primitives → **1 model mesh** `Unit-K Skin`,6832vertices/3626triangles,6material slots;13deform bones và socket Empty `Muzzle` parent-bone `Forearm.R` được giữ trong bản import. Số liệu là inventory, không nghiệm thu topology/skin/socket aim.
- Importer tự sinh `Icosphere`42vertices/80triangles làm custom bone-shape cho13bones. Nó nằm trong `glTF_not_exported` có collection `hide_render=true/hide_viewport=true`, vẫn là datablock linked scene; **không phải mesh model thứ hai** hoặc geometry render. Không xóa helper để giấu số liệu.
- `ST79 IMPORTED MODEL - DRAFT` tách khỏi `ST79 REVIEW CAMERAS - DRAFT`. Chỉ bổ sung cameras/background và display unit METRIC/meters/scale1. Không apply rest pose, repair mesh, đổi material shader hoặc chỉnh curve để ép parity. Fingerprints geometry/armature-rest/material/action trước/sau setup và sau fresh reopen khớp.
- Dùng importer settings rõ trong `import-report.json`, gồm `merge_vertices=false`, `bone_heuristic=BLENDER`, `guess_original_bind_pose=true` (importer heuristics, không xác minh bind pose nghệ thuật). Toàn bộ6832matching POSITION ordinals được so với mapping `(x,y,z)→(x,-z,y)`; max component difference **1.5422701835632324e−6m**, không exact geometry. Bound10µm được chọn **sau khi đo**, chỉ sanity diagnostic, không predeclared art/contract acceptance. Quy ước source +Y up/+Z body-forward trở thành Blender +Z up/−Y forward; local bone axes/socket aim chưa được chứng minh tương đương.

## 11 clip được giữ và cách xem

Mỗi imported action có130component Fcurves, không gọi đó là39GLTFchannels giữ lossless. Tên source được map sang tên action importer; tất cả có fake user và NLA track riêng. Raw animation `extras` được giữ nguyên trong inventory và custom string property `cv_source_animation_extras_json` của action. Ví dụ Shoot cue/aim/flash và Land plantTime chỉ là metadata nguồn; **không tự dispatch event**. Một số extras là lịch sử (Fall có `landStillMissing=true`), không phải kết luận inventory hiện tại: packet thực sự có clip Land.

| Source clip | Blender action | Seconds | End frame @24fps | Raw interpolation |
| --- | --- | ---: | ---: | --- |
| `Pose_Check` | `Pose_Check_Unit-K Rig` | 1.5 | 36.0 | CUBICSPLINE,LINEAR,STEP |
| `Run` | `Run_Unit-K Rig` | 0.6000000238418579 | 14.40000057220459 | LINEAR,STEP |
| `Jump` | `Jump_Unit-K Rig` | 0.23333333432674408 | 5.599999904632568 | CUBICSPLINE,LINEAR,STEP |
| `Dash` | `Dash_Unit-K Rig` | 0.20000000298023224 | 4.800000190734863 | LINEAR,STEP |
| `DashToIdle` | `DashToIdle_Unit-K Rig` | 0.2666666805744171 | 6.40000057220459 | LINEAR,STEP |
| `Idle` | `Idle_Unit-K Rig` | 1.2000000476837158 | 28.80000114440918 | LINEAR,STEP |
| `DashToFall` | `DashToFall_Unit-K Rig` | 0.21666666865348816 | 5.199999809265137 | LINEAR,STEP |
| `AirLand` | `AirLand_Unit-K Rig` | 0.30000001192092896 | 7.200000286102295 | LINEAR,STEP |
| `Shoot` | `Shoot_Unit-K Rig` | 0.6000000238418579 | 14.40000057220459 | CUBICSPLINE,STEP |
| `Fall` | `Fall_Unit-K Rig` | 0.800000011920929 | 19.200000762939453 | CUBICSPLINE,STEP |
| `Land` | `Land_Unit-K Rig` | 0.6000000238418579 | 14.40000057220459 | CUBICSPLINE |

Mở `Unit-K-DCC-review-draft.blend` bằng Blender4.3.2. File mở ở imported armature **reference display**: frame0, không active action,11NLAtracks đều muted, mọi pose-bone `matrix_basis` identity. Đây không phải clip Idle và **không xác minh anatomical neutral/T-pose/bind pose**. Có guide text `ST79_README_DRAFT` và Scene custom properties ghim source/hash/action map. Nếu chỉnh sửa, Save As một bản làm việc mới; giữ packet này để đối chiếu.

Chọn `Unit-K Rig`, mở Dope Sheet → Action Editor và chọn một action đã map. Giữ toàn bộ NLA muted khi dùng active action để tránh stack. Direct-action frame=`seconds×24`, bắt đầu ở0; các stash NLA strip do importer đặt start1/actionStart0 nên không đánh đồng frame strip với thời gian source. Ví dụ console xem Run tại0,3s:

```python
import bpy
rig = bpy.data.objects['Unit-K Rig']
for track in rig.animation_data.nla_tracks:
    track.mute = True
rig.animation_data.action = bpy.data.actions['Run_Unit-K Rig']
bpy.context.scene.frame_set(7, subframe=0.2)
```

Để trở về saved reference display mà không lưu file:

```python
from mathutils import Matrix
rig.animation_data.action = None
for track in rig.animation_data.nla_tracks:
    track.mute = True
for bone in rig.pose.bones:
    bone.matrix_basis = Matrix.Identity(4)
bpy.context.scene.frame_set(0, subframe=0)
```

GLTF LINEAR quaternion/STEP/CUBICSPLINE được importer dựng lại thành component Fcurves CONSTANT/LINEAR/BEZIER. **Full curve/event parity, C0/C1/contact/aim proofs của study GLB, PBR/material fidelity và export roundtrip chưa xác minh cho Blender.** Các chứng minh của source GLB không tự chuyển sang bản import này. Không có VFX được nhập/lắp trong DCC handoff.

## Ảnh thật và kiểm hữu hạn

Đã mở [front toàn thân](renders/reference-front-DRAFT.png) và [cận tay trái](renders/reference-left-hand-DRAFT.png), PNG1280×800 nguyên bản từ Blender Workbench/material diffuse viewport colors/paint.sl/Standard; không chỉnh ảnh, không PBR/game-light parity. Front thấy đủ đầu/chân, hình khối giáp/pháo; hand crop thấy cổ tay sáng, khối tay tối và các khối ngón nhưng còn bóng/che khuất. Không đếm ngón, gán lòng/mu tay, duyệt tỉ lệ/palette/anatomy/topology/art từ hai ảnh.

Actual Blender camera projection kiểm6832/6832model vertices trong front và624/624vertices của lower45%Z Forearm.L weight>0,5 band trong hand view; region toàn Forearm.L có842vertices. Band chỉ heuristic lấy khung, không phân đoạn giải phẫu; hand view cố ý cắt thân/cẳng trên, frustum không chứng minh không che khuất/mọi pose. Stills ở cùng imported reference display, không active animation.

`reopen-report.json` từ **fresh Blender process** kiểm saved snapshot,13bones/11actions/fake users/NLA/matrix_basis/Muzzle/model/helper/metadata/fingerprints và source/.blend read-only. `worker-checks.json` tách self-checks/visual/limits. Workbench có EGL_BAD_MATCH khi probe context trong lượt đã lưu, nhưng exit0 và hai render hợp lệ; không claim0render warnings/GPU/performance. Các bước này không là fresh reviewer hoặc human art approval.

## Tái lập

Ba script đặt cùng thư mục. Output build phải mới, ngoài repo, không qua symlink; normalize `..` trước khi kiểm containment. `inspect_dcc.py` chỉ đọc saved `.blend` và ghi một JSON mới bên ngoài repo. Dùng thư mục state/cache riêng để Blender không thử ghi user config/extension/Mesa cache vào home:

```sh
mkdir -p /tmp/cv-st79-blender/config /tmp/cv-st79-blender/extensions /tmp/cv-st79-blender/mesa
env BLENDER_USER_CONFIG=/tmp/cv-st79-blender/config BLENDER_USER_EXTENSIONS=/tmp/cv-st79-blender/extensions MESA_SHADER_CACHE_DIR=/tmp/cv-st79-blender/mesa blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python /absolute/PACKET/build_dcc.py -- /absolute/REPO /fresh/external/BUILD
env BLENDER_USER_CONFIG=/tmp/cv-st79-blender/config BLENDER_USER_EXTENSIONS=/tmp/cv-st79-blender/extensions MESA_SHADER_CACHE_DIR=/tmp/cv-st79-blender/mesa blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python /absolute/PACKET/inspect_dcc.py -- /absolute/REPO /absolute/PACKET /fresh/external/reopen.json
```

Builder tạo `.blend`,2PNG, source/tool pins, import inventory và ba script; inspector đọc frozen packet này hoặc fresh build đó. Có thể so byte `reopen-report.json` trong cùng môi trường khi inspector đọc cùng frozen `.blend`. Không đòi rebuilt `.blend` byte-identical (serialization/version/context có thể khác); không pixel guarantee xuyên GPU/Blender. Không tạo lại README/worker receipt/manifest tự động: đây là văn bản bàn giao frozen.

[DELIVERABLES](DELIVERABLES.json) và [SHA256SUMS](SHA256SUMS) đóng gói nguồn. Tiếp theo: fresh Reviewer mở file/ảnh, kiểm action selection/reset hữu hạn; người review chốt art/neutral-pose requirement. Asset gate/hai phòng trước runtime, G1 và human acceptance vẫn mở. Không provider/login/balance/refill/generation hoặc mua gói trong task này.
