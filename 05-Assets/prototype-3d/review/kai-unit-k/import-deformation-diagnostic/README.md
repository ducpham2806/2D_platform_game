# ST-22-81 finite import diagnostic · DRAFT

**MEASURED_DIAGNOSTIC_DRAFT.** Đã đo đúng 11 clip × 19 phase = **209/209 vertex rows và 209/209 Muzzle-origin rows**. Đây là chẩn đoán hữu hạn trước authoring/export, không có ngưỡng duyệt parity/art, 0 human approvals; G1 vẫn mở. Fresh runtime reviewer do root điều phối sau freeze.

Nguồn chỉ đọc: GLB `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`, blend `92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad`, 13-file source packet SHA-list `0a06ca023fa235d95da63b8262387987d80caf98827d7caf04b0107475014d47`. `results/predeclaration-proof.json` kiểm ba file kế hoạch nguyên byte ở commit `a488c2565917f2602ba4b883c03de1b38e469a32`; source baseline `02d4b9ee7cfe472818fff00e346d5f84d9d43e5d`. Bản `results/plan.json` giữ nguyên trạng thái lịch sử trước đo, kết quả hiện tại nằm ở các report riêng.

Revision **V2** sửa một lỗi navigation/provenance LOW: line locators trong importer report đổi từ164/197/200/319 sang **161/193/196/318** cho primitive loop/np.unique/concatenate/vertices.add. Generator nay tìm exact statement duy nhất trong installed source đã hash, không hardcode số dòng. `provenance-fix.json` giữ V1 anchors, old/new fields/SHA và fresh rerun6commands; metrics/summary/coverage/heatmap-table cùng PNG nguyên byte. Grid/sampling/measurement không đổi; frozenV1 giữ riêng ngoài packet.

## Tái lập

Dùng dependency đã có: Node **v24.22.3**, Three **0.170.0**, Blender **4.3.2**, bundled glTF importer **4.3.47**, Python3 với NumPy **2.3.5** và Matplotlib **3.10.8**. Không install/network/provider. `run.py` là entry point; hai thư mục output phải mới, ngoài game repo, không qua symlink. Không chạy vào frozen packet này.

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /absolute/PACKAGE/run.py /absolute/GAME_REPO /fresh/external/RESULTS /fresh/external/TRANSIENT
```

Lệnh thực đã chạy: `PYTHONDONTWRITEBYTECODE=1 python3 /workspace/work/unit-k-import81-worker/package/run.py /workspace/work/2D_platform_game /workspace/work/unit-k-import81-worker/package/results /workspace/work/unit-k-import81-worker/transient/run-4`. Sáu subprocess/exit codes/timings ở `results/commands.json`; tất cả exit0. Thời gian CLI chỉ phục vụ tái lập, không chứng nhận performance. Runner đặt Blender config/extensions/Mesa cache và Matplotlib state trong TRANSIENT, không dùng HOME; bật `--disable-autoexec --python-exit-code 1`. Không save blend, reimport, export hoặc dispatch game/cue/plant event. AnimationMixer có thể phát tín hiệu finished nội bộ khi clamp endpoint; không có listener hay runtime event handler.

Runner thực hiện native preflight, Blender preflight, rồi mandatory gate **475 checks** trước khi tạo hai animated coordinate streams. Native dùng GLTFLoader thật và SkeletonUtils.clone mới cho từng row, một AnimationMixer/action weight1, LoopOnce/clamp, cập nhật world matrices và skeleton trước `SkinnedMesh.getVertexPosition` (morph + skin CPU API) rồi world transform. Bpy chọn model qua armature modifier, direct mapped action influence1/REPLACE, mọi NLA muted, reset basis/frame trước từng row và đọc depsgraph evaluated mesh; luôn `to_mesh_clear()` trong finally. Saved opening state, constraints/drivers/modifiers/shape keys, toàn bộ target/channel/frame inventories có trong preflight. Chỉ source joint TRS có animation; không có morph/object/root/socket animation bị bỏ qua.

Frame yêu cầu = `t*(fps/fps_base)` với 24/1, không offset NLA +1. Imported keyframes đúng float32(`sourceSeconds*24`); evaluated Blender subframe cũng float32. Mỗi row giữ requested/actual frame, native action/mixer clock/effective weight, paused/clamp state, world matrices và state/coordinate digests. Max observed Blender clock residual **4.6748741100444136e-8 s**. Native endpoint action time giữ duration, paused=true; không wrap.

## Correspondence và không gian

Installed importer source `blender/imp/mesh.py` SHA256 **809519d2b00ccc17646f9747d4d8de8f518ecedd4d7c4e4ab498fc2f93b69978**; cả **117 Python source files** được hash trong `results/blender-preflight.json`. Thuật toán thực: duyệt primitive theo thứ tự; `np.unique(indices, return_inverse=True)` sắp distinct **source indices**, rồi nối `POSITION[unique_indices]`. Mỗi primitive của nguồn này dùng đủ mọi local ordinal, mode TRIANGLES, không Draco và không merge; `skin_into_bind_pose` biến đổi tọa độ mà không đổi index. Vì vậy mapping cho mọi ordinal là `BlenderOrdinal = sourceGlobalOrdinal = primitive.offset + localOrdinal`:

| Primitive | Offset | Vertices | Triangles |
| --- | ---: | ---: | ---: |
| 0 | 0 | 2158 | 1140 |
| 1 | 2158 | 1800 | 986 |
| 2 | 3958 | 1758 | 940 |
| 3 | 5716 | 644 | 314 |
| 4 | 6360 | 280 | 158 |
| 5 | 6640 | 192 | 88 |

Map được dựng đủ 6832 entries và giữ digest `892a03e7c240a1a35724f77a14a6daed5d81beee7f4c20fb56060e5917d9a21c`; không lưu table lặp vì công thức trên xác định đầy đủ. Corroboration gồm exact source/native POSITION/JOINTS/WEIGHTS/index binary64 digests, exact all-vertex saved skin weights, và **canonical triangle MULTISETS** theo material/primitive/global index, giữ đủ multiplicity (3626 triangles), primitive offsets/accessor provenance. Evaluated topology ở mọi row khớp. Coincident vertices vẫn là ordinal riêng theo source index; không nearest-neighbor hoặc best fit. Historical source-code hash của lượt ST79 không có; report nêu rõ giới hạn đó, ghim cùng importer version/frozen import recipe/source provenance và corroboration riêng cho saved mesh này. Không gọi đây là bảo đảm importer tổng quát.

Đổi hệ cố định `C(x,y,z)=(x,-z,y)`, mét. Model/rig/root world matrices phù hợp C, unit scale1; raw source node hierarchy và evaluated Muzzle world matrices được giữ. Raw POSITION sau C so với saved mesh.data có max component **1.5422701835632324e-6 m**; đây là static residual không phải ngưỡng identity/art. Native reference deformation so với saved reference được báo riêng. Helper Icosphere42vertices/80triangles/customshape13bones bị loại khỏi model và không bị xóa. Muzzle chứng minh riêng bằng raw node1 parent node2 Forearm.R ↔ Blender Empty parent-bone Forearm.R; metric chỉ origin evaluated matrix_world translation, không aim/axis.

## Kết quả và coverage

`results/metrics.jsonl` giữ 209 raw row IDs (`clip::phase.id`), clocks, coordinate/state/topology digests, metrics và witness. Delta=`BpyWorld-C(NativeWorld)`. Squared norms cộng theo ascending source global ordinal bằng Kahan binary64; max witness so squared norm, exact tie chọn ordinal thấp nhất. RMS chia6832; summary tách **maximum row RMS** khỏi **pooled RMS**, đồng thời tách valid socket/vertex rows19 mỗi clip. Row nonfinite/clock-invalid có status và null metric thay vì zero/drop; lượt này không có missing/invalid rows.

Max sampled vertex distance là **40.15767560807953 mm**, `Shoot::mid-02`, phase **5/34**, witness primitive1/local1776/global3934. Max Muzzle-origin distance **38.00882415060692 mm**. Đây là hiệu ứng tổng hợp import/backend/FP/clock tại samples; task này không cô lập nguyên nhân curve conversion hay kết luận source defect/cho phép repair. Chi tiết per-clip/max/RMS/witness ở `results/summary.json`.

Giữ nguyên grid endpoints +17 midpoints `(2k+1)/34`: **31/209 rows** có ít nhất một exact authored-key coincidence (so sánh exact decoded float32 times trong binary64, không tolerance). `results/coverage.json` liệt kê nearest-key distance cho mọi sampler/sample, từng STEP boundary và adjacent open intervals chưa được lấy hai phía; `coverage-summary.json` là receipt tổng hợp sau run. Có282STEP boundaries,145adjacent key-vector changes theo exact inequality; tất cả145 ở sampler endpoint, không có right authored interval. Tiny float changes vẫn được đếm; không epsilon. Actual source sampler ranges đồng nhất trong mỗi clip; không có unequal range bị bỏ qua. Không suy ra continuous/full-curve/C1/contact coverage từ endpoint hay frame-range inventory.

`max-distance-heatmap.png/.svg` dùng Matplotlib linear millimeters, 11×19 categorical phase columns, không giả thời gian vật lý đều giữa clips. Raw IDs/value table ở `heatmap-table.json`; receipt giữ software/digests và đối chiếu209cells chính xác với JSONL. Đã thực mở final PNG: axes/labels/color bar không cắt, Shoot5/34 là cell sáng nhất40.158mm. Annotation làm tròn0.001mm; `0.000` hiển thị có thể là số dương nhỏ, raw values không bị floor. Missing được mask gray/N/M trong script; lượt này có đủ dữ liệu. Plot không là art approval.

## Bằng chứng giữ nguồn và giới hạn

`results/preservation.json` giữ before/after closed inventories144files (source land-study,13-file source packet, QA79/80 và QA81 có trước run); mọi byte/path không đổi. Root quản lý kiểm repo/product/journal/canvas/commit rộng hơn. Worker chỉ ghi scratch riêng. `implementation-history.json` giữ lần preflight đầu bị chặn do harness đoán sai tên track Three; đã sửa bằng parser associations trước animated measurement, không đổi grid/threshold/data. Các lần hoàn thiện receipt được rerun thành final run4; chỉ final results trong package.

Hai binary streams little-endian float64 **34,269,312 bytes/backend** chỉ nằm ngoài package ở TRANSIENT (`native.f64` đã áp C, `blender.f64`); shape `[209,6832,3]`, thứ tự clip/phase khai báo, source global ordinal tăng dần. Có thể lấy selected vertex độc lập tại byte offset `((rowIndex*6832+vertexOrdinal)*3)*8`. Không commit arrays, sourceGLB/blend copies, viewer/movie/art asset mới. Giữ scripts/digests/witnesses để tái lập. Sau khi reviewer hoàn tất có thể xóa TRANSIENT.

Không claim continuous/fullcurve, C1, aim/contact, PBR, anatomical neutral/bind acceptance, roundtrip, runtime, art hoặc G1. Không human feedback/provider/billing/install/network jobs. `manifest.json` liệt kê payload; `SHA256SUMS` bao gồm manifest và tất cả payload files, trừ chính SHA list. Fresh run tái tạo measurement reports; `plot-receipt.json` được reviewer mở PNG rồi bổ sung visual receipt thủ công, không tự tái tạo con người/visual judgment. History và README là handoff, không output tự sinh.
