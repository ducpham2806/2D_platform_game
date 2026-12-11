# ST-22-71 · Hướng nòng native và cue · diagnostic

**SELF-VERIFIED; fresh independent OWR review NOT VERIFIED.** Nền `a44d32761d9882db6fe2ebac1f940058d30bd157`, nhánh `feat/ohmygame-studio-integration`, PR #18 giữ DRAFT. Phần việc chốt: observer chỉ đọc, CLI/raw tái lập và hai biểu đồ trên frozen67/70. Không thay source motion, GLB, runtime hoặc cổng G1.

## Kết quả

[Gói source/raw](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study/README.md) đối chiếu **actual Muzzle +Y** với native masked incoming tại cùng thời điểm. Native FK dùng copied current TRS, chỉ thay hai quaternion ArmR/ForearmR bằng native cache, gồm external parent transform. Observer không cập nhật scene hoặc thêm rig/mixer. Helper vẫn một character rig/mixer +một FX mixer. CLI dùng một session66 riêng làm comparator kiểm số, không là observer hoặc hai nhân vật render cùng cảnh.

10 unpaused profiles ×2 variants +manual pause/FX fixture riêng; grid240Hz và biên±1/1920s; **7.688 trace rows,322 cue ledger rows**. Không tolerance-collapse các double gần nhau hoặc gộp before/after command.

| Profile | Pose67 góc cực đại | Velocity70 góc cực đại | Pose67 gap đầu guide2m | Velocity70 gap đầu guide2m |
| --- | ---: | ---: | ---: | ---: |
| default | 76,178648° | 76,178651° | 3,158786m | 3,158786m |
| rapid | 17,621945° | 30,194023° | 0,808799m | 1,371627m |
| recursive | 56,334035° | 62,169034° | 2,438661m | 2,660616m |
| manual pause/FX | 59,215693° | 66,619257° | 2,549071m | 2,825816m |

Đây là maximum riêng mỗi metric trên mẫu lưu, không continuous bound/threshold. Velocity70 giảm finite cut-velocity gap ở70 nhưng có góc khác native lớn hơn pose67 trong nhiều mẫu sớm/recursive. Không kết luận chất lượng ngắm mục tiêu hoặc chọn profile chỉ từ góc này. Guide2m không là tầm bắn, enemy target, miss distance hoặc bằng chứng hit; tip gap gồm cả dịch chuyển socket và hướng.

Sau bridge,3.218live rows mỗi variant có angle/tip gap0. Source aim→fire260rows và flash-age777rows mỗi variant cũng gap0; đây là annotation theo tuổi clip, không FX dispatch. Actual manualFX167rows mỗi variant có thể trùng carry còn khác hướng lớn. Native FK vs session66 matrix residual0; normalized direction residual≤3,34e−16; fittedFX axis residual≤2,89e−15.

## Cue và timeline

Source preview: aim [.13,.38), fire .18, flash [.18,.38), nominal duration .6s. Actual Shoot GLB .6000000238418579s; actual fittedFX .20000000298023224s. Runtime flash .09s chỉ đọc/hash, không dùng để điều khiển study.

Ledger có188reachable annotations,132superseded,2near-equal ties, tất cả `dispatched=false`. Ví dụ `.17+.13` và `.30` gần nhau trong1e−12s; không coi là gameplay order đã chốt. `exact_scheduled_cues` khớp stored wall double, không chứng minh current clip age đúng cue; có age/delta riêng. Unpaused profiles không hề Burst nên actualFX luôn false.

Manual commands: Shoot.30/.34/.38, Burst.40, pause.42→.70, Shoot.75, Burst.76, pause.78→.90, Burst1.08, reset1.80/dispose2.40/end2.60. Pause giữ authored character/carry, FX tiếp tục. Early Burst do fixture gọi rõ, chưa phải source fire hoặc production cadence.

## Hình và khả năng chạy lại

[Angle/cue overview](plots/angle-and-cue.png) · [SVG](plots/angle-and-cue.svg) · [Hai guide witnesses](plots/guide-witnesses.png) · [SVG](plots/guide-witnesses.svg). Parent đã mở cả hai PNG: chữ/trục/legend đọc được, pause/FX/cue tách biệt, witness rapid wall.395833333 và manual.7625. Witness so hai actual variants **cùng thời điểm**, khác với hai maximum riêng trong bảng. Đây là đồ thị hình học từ raw, chưa render model hoặc preview 3D có guide chuyển động.

[Plot script](plot-aim-cue.py) không thêm animation samples; [manifest](plots/plot-manifest.json) lưu hash raw/script/PNG/SVG và12series lineage, row IDs, fields/aggregation. Thanh timeline giữ giá trị mẫu trước đến mẫu kế tiếp (tối đa1/240s), không là thời điểm expiry liên tục. [Plot reproduction](plot-reproduction.json) khớp cả hai PNG/SVG và manifest byte-for-byte. Trục3D hiển thị world X/Z nằm ngang, world Y thẳng đứng; hai đoạn native trùng nhau đã kiểm numeric. SVG exporter giữ nguyên bytes.

[Verification script](verify-study.mjs) / [receipt](parent-verification.json):10same-author core groups mỗi lượt,5reproduction/guard/protection groups. Hai lần chạy lại khớp cả3output byte-for-byte và khớp raw vendored. Guard từ chối repo/root/ancestor, symlink ancestry/target, hardlink target, changed localrecipe/observer trước import/output. [Protection](protected-files.json):142frozen files và6runtime/data/package/script roots giữ nguyên so nền.

Core kiểm pure affine/direction fixtures; read purity/copied arrays; transformed/nonuniform external parent; staleTRS reject; native66 comparator từng live row; hướng chuẩn hóa/outsidecarry; source cue reachability; same-time command order; pause/reset/dispose; sourceTRS/geometryattributes/tracks/inputbytes. Parent sửa freshness check: r170 có thể để `matrixWorldNeedsUpdate=true` sau cập nhật hợp lệ; dùng numeric TRS/local/world coherence thay cờ. Đây là self-review finding đã sửa trước raw cuối, không là review độc lập.

[Game checks](game-checks.json), [logs](checks/):895tests/78files, lint/format/build/assets đạt trên cùng source/runtime nền, logs phục hồi được sau reconnect. Docs-check chạy sau cập nhật nhật ký. Native OhMyGame check sau append canvas được lưu ở `studio-check.txt`; không chứng minh provider hoạt động.

## Điểm chặn và phần còn lại

[Review status](review-status.json): Worker báo **workspace out of credits**. Chỉ recipe nháp và Reviewer scaffold được phục hồi; không có completed review report. Sau reconnect chỉ parent còn hoạt động. Theo router fallback, parent triển khai/test/self-review tuần tự. **Không retry agent, refill/mua credit, hoặc ghi independent PASS.**

[Provider status](provider-status.json): catalog không kết nối; Tripo login/credit/jobs mới NOT VERIFIED. Không activation retry sau publicMCP app-start error trước đó; không gửi generation, đọc balance hoặc mua gói. Native canvas/validator dùng WhiteTowerAI/ohmygame đã ghim beta.5.12; tách khỏi publicMCP/provider.

Tiếp theo: fresh independent audit source/raw/cue và biểu đồ71 khi agent khả dụng; sau đó mới preview native guide chuyển động và đánh giá arc/aim trade-off trước chọn profile. C1/C2/whole-domainC0/target aim/contact/art/runtime/performance/máy thật/G1 chưa nghiệm thu. Không promote runtime hoặc merge PR.

```sh
node 04-Dev-Plan/qa/ST-22-71/verify-study.mjs /path/to/repo /external/fresh-verification
python3 04-Dev-Plan/qa/ST-22-71/plot-aim-cue.py /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study /external/fresh-plots
```

[Story](../../stories/ST-22-71-unit-k-single-rig-aim-cue.md) · [Self-review](self-review.md) · [Stamp](stamp.txt) · [Checksums](SHA256SUMS).
