# ST-22-81 · Fresh independent finite review · PASS

**PASS cho tính đúng của phép đo hữu hạn.** Reviewer `import_diagnostic_reviewer81` kiểm độc lập gói Worker revision 2: **37 files / 7,898,259 bytes**, SHA-list `818c865037ebfc8f71fb76e83e69605800c04098f16754a795464b930fd777ba`, manifest `a3a8c4dae7e686ce6bc82a88a7bace0266f7bef189a4529ba97fed7d7b86f5a9`. Không có blocker hoặc finding mở. LOW-01 về bốn số dòng tham chiếu importer đã được sửa và reviewer kiểm lại; dữ liệu đo không đổi. Model, animation, diagnostic và art vẫn **DRAFT**, 0 human/artist/G1 approvals.

Reviewer đã tái lập Worker CLI; cả sáu subprocess exit 0. **475 checks là self checks của Worker**, không phải 475 nhóm review độc lập. Phần độc lập dùng GLB decoder, reducer, coverage audit và native/Bpy probe do reviewer viết, không import module Worker. Không cộng các check thành một tổng nhóm giả.

Đã kiểm toàn bộ 209 rows, 6,832 vertices mỗi row: Euclidean maximum, RMS, Kahan sum, max component, witness và exact tie chọn ordinal nhỏ nhất; pooled RMS mỗi clip tách riêng maximum row RMS. Cả vertex và Muzzle-origin đều 19 valid rows mỗi clip. Mapping offset+local được kiểm bằng installed importer source, source/native attribute/index digests, toàn bộ saved skin weights và 3,626 material-tagged triangle MULTISETS giữ multiplicity. Không remap theo khoảng cách. Historical ST79 importer source hash không tồn tại; bằng chứng mapping chỉ áp dụng asset này.

Năm row cũ được chạy qua probe r170/Bpy độc lập: `Shoot::mid-02`, `Run::mid-08`, `Land::mid-08`, `Dash::end`, `Pose_Check::start`. Cả 49 vertex pairs được chọn, clocks, model world matrices và Muzzle origins/matrices đều khớp exact. Đây là audit row đã đóng băng, không đổi grid. Clock audit giữ đúng state native LoopOnce/clamp và lượng tử float32 của Blender; max residual `4.6748741100444136e-8 s`.

Max vertex **40.15767560807953 mm** tại `Shoot::mid-02`, phase `5/34`, primitive 1 / local 1776 / global 3934. Maxima bằng nhau tại ordinals 3934, 3935, 3936; chọn 3934 đúng luật. Max Muzzle origin **38.00882415060692 mm**. Đây là chênh lệch tổng hợp import/backend/FP/clock tại sample, chưa cô lập nguyên nhân curve hoặc source defect; không có ngưỡng parity/art.

Coverage đọc trực tiếp GLB: 31 rows có ít nhất một exact authored-key coincidence, 282 STEP boundaries và 145 adjacent key-vector changes theo exact inequality, không epsilon. Mọi changing boundary là endpoint, không có right authored interval. Reviewer đã mở PNG thật và kiểm toàn bộ 209 table cells; 11 × 19 phase categories, linear mm và masked missing path đúng. Có 92 số dương hiển thị `0.000` vì làm tròn. Plot receipt là DRAFT về tính hợp lệ biểu đồ, không art approval.

## Tái lập và audit

Dùng dependency sẵn có: Node 24.22.3, Three 0.170.0, Blender 4.3.2/importer 4.3.47, NumPy 2.3.5, Matplotlib 3.10.8. Không install, network hoặc provider. Hai lệnh riêng biệt giúp phân biệt Worker reproduction với independent oracle. Mọi output/transient phải là directory mới, ngoài game repo và không qua symlink. Chạy từ shell với các đường dẫn tuyệt đối đã thay placeholder:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 /REVIEW/reproduce.py /REPO /WORKER_PACKAGE /NEW_WORKER_RESULTS /NEW_WORKER_TRANSIENT
PYTHONDONTWRITEBYTECODE=1 python3 /REVIEW/audit.py /REPO /WORKER_PACKAGE /NEW_WORKER_RESULTS /NEW_WORKER_TRANSIENT /NEW_REVIEW_RESULTS /NEW_REVIEW_TRANSIENT
```

`reproduce.py` chỉ gọi portable `run.py` của Worker. `audit.py` chạy probe riêng và ghi **10 stable JSON reports**; so byte trực tiếp với `results/` trong bundle này. Mỗi directory đã dùng không được dùng lại. Native/Bpy probe logs và raw probe output ở REVIEW_TRANSIENT; Worker binary streams ở WORKER_TRANSIENT, không ở bundle. Runner đặt Blender config/extensions/Mesa/Matplotlib state trong scratch, bật `--disable-autoexec --python-exit-code 1`, không save blend/reimport/export. `coverage-summary.json` và visual receipts là handoff receipts, không phải output tự sinh của Worker CLI.

`review-execution.json` ghi lệnh thực và exit states. `source-review.md` mô tả source/API/clock/reducer review và hai giả định clock ban đầu của reviewer đã được sửa theo API thật trước khi kết luận. `revision-comparison.json` ghi actual V1/V2 source diff và closed inventories; `results/findings.json` xác nhận LOW-01 CLOSED. `plot-visual-receipt.json` là một receipt thực mở PNG; không tự tái tạo visual judgment bằng CLI. `final-stamp.json` là kết luận cuối ghim đúng V2. Manifest/SHA đóng toàn bộ reviewer bundle, trừ SHA list tự thân.

Repo/product chỉ đọc. Reviewer kiểm 132 protected source/QA79/QA80/plan files và closed Worker package trước/sau; root giữ trách nhiệm bảo toàn 756 old files / 6 roots, docs/canvas/journal và game checks rộng hơn. Không đưa source copies, `.f64`, `.blend`, `.pyc` hoặc cache vào bundle. Không sửa product hoặc nguồn, không gửi dữ liệu ra dịch vụ và không duyệt repair/export/runtime.

Chưa kiểm continuous/full-curve, source event dispatch, C1, aim/contact, PBR, anatomical neutral/bind acceptance, roundtrip hoặc game runtime. G1 vẫn **OPEN_NOT_ACCEPTED**.
