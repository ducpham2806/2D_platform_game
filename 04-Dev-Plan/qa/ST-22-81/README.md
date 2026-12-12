# ST-22-81 · Finite import deformation diagnostic · DRAFT

**Đã đo 209/209 mẫu vertex và 209/209 mẫu Muzzle origin hợp lệ** theo kế hoạch cố định 11 clip × 19 phase. [Gói diagnostic](../../../05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/README.md) giữ sampler, raw metrics, witness, coverage và heatmap. Max sampled vertex distance **40,15767560807953 mm** tại `Shoot::mid-02`, phase **5/34**, primitive 1/local 1776/global 3934; max Muzzle-origin distance **38,00882415060692 mm**.

Đây là chênh lệch tổng hợp import/backend/FP/clock trong tập mẫu hữu hạn, chưa cô lập nguyên nhân hoặc kết luận source defect. Không có numeric quality threshold hay full-curve/art/runtime acceptance. Nguồn model/GLB/blend/clip/VFX/runtime nguyên; **0 human/art approvals, G1 mở**.

## Kế hoạch và provenance

Nền đầu phiên `02d4b9e`; [plan](measurement-plan.json), [plan review](plan-review.json) và [predeclaration](predeclaration.md) được commit tại **a488c2565917f2602ba4b883c03de1b38e469a32 trước implementation/measurement** và giữ nguyên. Plan reviewer đã làm rõ bảy nhóm vấn đề trước đo; kết luận plan-only ready with mandatory preflight không là runtime approval. `NOT_RUN` trong các file pre-execution là lịch sử khi ghim, kết quả hiện tại ở packet/QA này.

[Environment episode](environment-episode.json): exec transport mất kết nối, recovery timeout 45 s, trong khi control plane báo running/connected. Exec đã phục hồi và Git được đọc lại sạch tại `02d4b9e` trước local writes. Trong outage chỉ đọc GitHub và làm plan độc lập; không remote API write hoặc local write. Không phát sinh dependency install/provider job.

OWR: root điều phối; `sampling_plan_reviewer81` review kế hoạch; `import_diagnostic_worker81` triển khai trong scratch riêng; `import_diagnostic_reviewer81` review runtime sau freeze. Root tích hợp và tái lập, không tính là reviewer độc lập thứ hai. Công cụ thực: Node 24.22.3/Three 0.170.0/Blender 4.3.2/importer 4.3.47/NumPy 2.3.5/Matplotlib 3.10.8.

## Phương pháp và giới hạn

- Grid gồm endpoints 0 và 1, cùng 17 midpoint `(2k+1)/34`, theo đúng thứ tự 11 source clips. Native dùng GLTFLoader thật, owned clone/mixer/action mới mỗi row, weight 1, LoopOnce/clamp và cập nhật world/skeleton trước `getVertexPosition`. Bpy dùng mapped action trực tiếp, influence 1/REPLACE, mọi NLA muted, reset basis/frame trước mỗi row, depsgraph evaluated mesh và `to_mesh_clear` trong finally. Không save/export/dispatch game events.
- Bpy frame yêu cầu = `t×24`, không offset NLA +1; giữ requested/actual clocks từng row. Max Bpy clock residual **4,6748741100444136e−8 s**. Native endpoint clamp, không wrap. Không retime hoặc best fit để ép cùng hình.
- Current installed importer `mesh.py` SHA **809519d2…**, cùng 117 Python source hashes. Thuật toán primitive order → `np.unique(indices, return_inverse=True)` → concatenate tạo mapping `global=offset+local` với offsets 0/2158/3958/5716/6360/6640. Nguồn này dùng đủ local ordinals, không merge. Toàn bộ weights/POSITION/JOINTS/indices và **triangle multisets 3626 phần tử** theo material/primitive corroborate saved mesh. Coincident vertices giữ ordinal riêng, không nearest-neighbor. Historical ST79 importer-source hash không có; không gọi đây là original authoring history hoặc bảo đảm generic importer.
- Global `C(x,y,z)=(x,−z,y)`, đơn vị mét; static world/unit transforms đã kiểm. Raw POSITION so saved mesh có max component residual 1,542 µm, chỉ là diagnostic. Helper Icosphere 42/80 tách khỏi model. Muzzle raw node/Forearm.R được map riêng sang Empty parent-bone; metric **chỉ origin**, chưa kiểm aim/axis/target/range/hit.
- Max Euclidean distance, RMS và max absolute component dùng Kahan binary64 theo ordinal tăng dần; exact tie chọn ordinal thấp nhất. Witness giữ cả hai điểm/delta/primitive/local/global ordinal. Summary tách max row RMS và pooled RMS, valid vertex/socket counts riêng. Missing/nonfinite/invalid phải có status/null, không zero/drop; lượt này cả hai metric đều 209 valid.

## Coverage, plot và sửa lỗi V2

Packet V2 có **37 file/7.898.259 byte**, 36 SHA rows gồm manifest; SHA-list **818c865037ebfc8f71fb76e83e69605800c04098f16754a795464b930fd777ba**. Sáu subprocess exit 0; **475 mandatory preflight checks là Worker self-checks**, không phải 475 independent groups. Initial harness đoán sai track names bị preflight chặn; đã sửa bằng parser associations trước animated measurement, giữ nguyên grid/source/threshold.

Có **31/209 mẫu** trùng ít nhất một exact decoded Float32 key, không time epsilon. Coverage liệt kê **282 STEP boundaries/145 exact adjacent key-vector changes**; tất cả 145 ở sampler endpoint và không có right authored interval. Tiny float changes vẫn được đếm. Đây chưa là continuous/full-curve/C1/contact proof hoặc kiểm hai phía mọi boundary. `coverage-summary.json` là derived handoff receipt, không tự sinh bởi CLI, được reviewer kiểm riêng với actual coverage.

[Heatmap PNG](../../../05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/results/max-distance-heatmap.png)/SVG dùng mm tuyến tính, 11 hàng × 19 cột phase phân loại, giữ raw IDs/209 giá trị. Root thực mở PNG: axes/labels/colorbar đủ, Shoot 5/34 sáng nhất 40,158 mm. Annotation làm tròn 0,001 mm nên `0.000` có thể là số dương nhỏ. Missing được mask gray/N/M; lượt này đủ dữ liệu. Đây là scientific diagnostic reference, không art asset.

Fresh review tìm **LOW-01, navigation only**: bốn line locators ghi lệch. V2 sửa thành **161/193/196/318**, generator tìm exact unique statement trong source đã hash thay hardcode; các locators 285/305/502 giữ. [Fix provenance](../../../05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/provenance-fix.json) giữ old/new fields/hashes và V1 anchors; V1 đầy đủ lưu ngoài repo. Fresh Worker rerun: bốn core reports và PNG nguyên byte; report chỉ đổi trường locators. Không sửa sampling/grid/metrics.

## Kết luận independent review

[Fresh reviewer](reviewer/README.md) kết luận **PASS_FINITE_MEASUREMENT_CORRECTNESS**, 0 blocker/0 open findings; **LOW-01 CLOSED** sau kiểm V2. Reviewer viết raw GLB decoder, reducer/coverage audit và native/Bpy probes riêng, không import Worker modules. Đã recompute toàn bộ 209 metric/clock/socket rows; kiểm full weights/triangle multisets/mapping, pooled RMS và exact tie rule (3934/3935/3936 cùng max, chọn 3934); coverage đọc trực tiếp GLB. Năm backend rows/49 selected vertex pairs cùng clocks/world/socket matrices khớp exact.

Reviewer thực mở PNG và đối chiếu đủ 209 cells; có 92 positive maxima hiển thị `0.000` do làm tròn. Một visual receipt DRAFT xác nhận tính hợp lệ biểu đồ, không duyệt art. Hai giả định clock ban đầu của reviewer được sửa theo API thật (Blender combined frame float32 và Three endpoint cached effectiveTimeScale); không phải Worker/source defects, không đổi grid hoặc dữ liệu.

Bundle **23 file/233.116 byte**, SHA-list **382ef15df1139c6923ac2ec7347b550f012618c89cd8ebd41a6c77b6b2aaaa21**, có code, 10 stable audit JSON, source review, actual visual receipt và final stamp. Reviewer repeat khớp 10 JSON; [root chạy vendored audit](parent-reviewer-reproduction.json) trên fresh V2 streams cũng khớp đủ **10 JSON nguyên byte**. Root không chạy lại wrapper chỉ gọi Worker entry point đã tái lập; không cộng parent thành reviewer độc lập thứ hai. Một fresh runtime reviewer hoàn tất, 475 Worker self-checks ghi riêng, không cộng tổng nhóm giả.

## Tái lập và kiểm repo

[Parent reproduction](parent-reproduction.json) chạy frozen **V2** entry point, sáu subprocess exit 0; `metrics.jsonl`, `summary.json`, `coverage.json`, `heatmap-table.json` **khớp nguyên byte trong cùng môi trường**, locator metadata khớp V2. Manual visual/history/coverage receipts không phải output tự động hay human approval. Raw coordinate arrays 34.269.312 byte/backend chỉ ở external scratch; không commit duplicate arrays/GLB/blend. [Root visual receipt](parent-visual-review.json).

Tái lập bằng `PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO FRESH_RESULTS FRESH_TRANSIENT`; cả hai output dirs phải mới, ngoài repo, không symlink. State/cache nằm trong owned transient dir, không HOME. Xem source README cho phiên bản/method/limits.

[Game checks](game-checks.json): **895 tests/78 files**, lint/format/build/assets PASS. Docs/native logs ở QA81. [Integration audit](integration-audit.json) kiểm **756 old files/6 Git roots**, gồm ba predeclared files immutable; giữ source79/QA80/model/helper/clip/VFX/runtime/build config. Canvas chỉ append một plot reference + hai file nodes: **3 boards/128 assets/196 motion nodes**; giữ old nodes/assets/layout/viewport/edges/index/jobs. Asset gate năm runtime GLB vẫn tách khỏi diagnostic này; CI chưa khẳng định.

## Chặn và bước tiếp

[Provider status](provider-status.json): local catalog curl7/HTTP000; Tripo login/credit/jobs **NOT VERIFIED**. Không activation, generation, balance/refill hoặc purchase. Exec đã phục hồi trước implementation; provider là điểm chặn còn lại cho generation.

Tiếp theo cô lập nguyên nhân tại witness **Shoot 5/34** trước sửa curve hoặc xuất ứng viên. Art/tay/tỉ lệ, neutral/full curve/events/C1/aim/contact/PBR/roundtrip/performance/runtime/human/G1 còn chờ. Mọi asset candidate vẫn cần hợp đồng asset và hai phòng trước runtime.
