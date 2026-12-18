# ST-22-69 · Finite velocity diagnostic của frozen single-rig carry

**PASS trong phạm vi diagnostic/review hữu hạn · motion vẫn DRAFT / REVIEW ONLY.** Nền `e618fd45fad28d4b12114a1739991434fb410658`; nguyên helper/recipe67 đã có independent review68. Lượt này đo vận tốc, không sửa motion, GLB hoặc gameplay. Worker triển khai phép đo, Reviewer audit riêng, parent Orchestrator reproduce/plot/integration.

## Nguồn và phép đo

[Gói source + raw](../../../05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-audit/README.md) giữ10file có manifest/checksum: CLI, recipe, pure math/README, JSON audit,456pose +456metric CSV rows nén và verification. Pure math kế thừa nguyên byte từ diagnostic59; không dùng kết quả nhiều rig ST59–61 để suy kết quả adapter một rig.

10profile unpaused,23Shoot receipts,19seams (10cuts/9surviving bridge ends),76stencils ở h=1/240,1/960,1/3840,1/15360s. Mỗi stencil có sáu fresh-history slots và hai anchor riêng; không lấy posejump/h làm vận tốc. Equal-time internalcuts thiếu positive displayed interval và replaced bridge ends được ghi SKIPPED, không tạo derivative giả. Pause+active/expiring FX là execution fixture riêng.

World Muzzle/Pelvis/FootL/FootR: m/s; local ArmR/ForearmR: rad/s trong spatial-parent frame. Quaternion log dùng bản sao chuẩn hóa, đúng qslot×inverse(qanchor). Raw lưu đầy đủ branch vectors, units, row IDs, native Run comparator và source key/wrap/fade/trigger/bridge flags. Hai norm gap không bị trừ để gọi là isolated carry velocity.

## Kết quả hữu hạn

Tại h=1/15360s, sampled cut Muzzle positionjump0m:

| Mẫu | Actual velocity gap (m/s) | Native Run Muzzle gap (m/s) |
| --- | ---: | ---: |
| default cut .42 | 0,000032161510 | 1,2294e−11 |
| early cut .20 | 5,659780803 | 1,5466e−11 |
| late cut .72 | 2,886167487 | 1,3702e−11 |
| rapid cut .34 | 6,941105953 | 4,9411e−11 |
| rapid cut .38 | 3,582537413 | 2,971449041 |
| recursive cut .46 | 5,002395276 | 1,8534e−11 |

Default h-series giảm0,0750373→0,00795399→0,000511096→0,0000321615m/s; không được gọi riêng mẫu này là nonzero limiting mismatch hay C1 counterexample. Shoot age.25 gần stationary; cửa sổ h lớn còn đi qua source Run key. Rapid .34 giữ khoảng7,07235→6,95354→6,94188→6,94111m/s; local ArmR finest gap11,87329348rad/s. Early/recursive samples cho thấy pose không nhảy vẫn có thể lệch branch velocity đáng kể trong phép đo này.

Rapid .38 có native Run key cusp: protected Pelvis gap~2,942688m/s cũng có ở native Run. Recursive bridge-end actual Muzzle gap~0,248274m/s/native Run~0,378179m/s. Không quy toàn bộ các gap này cho carry. Protected marker positions khớp Run trong mẫu với max residual9,993e−16m; đây không phải full-skin velocity/contact/C1 proof. Không đưa số đo diagnostic thành ngưỡng gameplay.

## Biểu đồ và kiểm tra

- [Muzzle h-series](plots/muzzle-convergence.png) · [SVG](plots/muzzle-convergence.svg): actual solid/nativeRun dashed, bốn selectedcuts; trục symlog giữ0 và đọc cả giá trị nhỏ.
- [Local arm rate gaps](plots/arm-rate-gaps.png) · [SVG](plots/arm-rate-gaps.svg): finesth/default/early/late/recursive, đơn vị rad/s.
- [Raw Muzzle branch stencil](plots/raw-branch-stencil.png) · [SVG](plots/raw-branch-stencil.svg): sáu actual pose samples ở recursive.46, h1/240; các đường chỉ nối samples.

[Plot manifest](plots/plot-manifest.json) ghim raw hashes, row IDs và toàn bộ số vẽ; [script](plot-velocity.py) dùng matplotlib/numpy đã cài, không renderer/scene interpolation. Parent đã mở đủ3PNG, sửa khoảng trống trục/legend của biểu đồ đầu và xem bản cuối. Không recapture game vì source/motion/runtime giữ nguyên; media67 và review68 được bảo toàn.

[Parent reproduction](parent-reproduction.json): ba output từ CLI vendored khớp byte với Worker. Worker12execution +8guard/repro groups đạt; guard checks gồm output repo/root/symlink/hardlink và changed recipe/math/helper prewrite rejection. [Independent review](reviewer/review.md):17groups PASS, toàn bộ456pose/456metricrows và branch flags/ledger được đối chiếu.114finestslot actualGLB replays có residual0; tự tính lại toàn bộ metric có residual0. Raw source pose oracle max1,714e−7m, quaternion component7,21e−9; selected source-FK derivative residual max1,546e−5 (m/s hoặc rad/s tùy component). Reviewer mở3PNG cuối, đối chiếu arrays/row IDs và hashes3PNG+3SVG. Không tìm thấy defect diagnostic trong phạm vi này; observation về selected branch velocity là **NEEDS WORK**, khác diagnostic PASS. Parent chạy lại nguyên script review17groups, stats/status khớp Reviewer. Không coi là motion acceptance.

[Game checks](game-checks.json):895tests/78files, lint/format/build/docs/assets và native OhMyGame project/preview/canvas đạt;3board/101media. Vite native-config/bundle warnings là cảnh báo cũ. [Native log](studio-check.txt); native validation không chứng minh publicMCP/provider.

## Bảo toàn, chặn và bước sau

[Protection](protected-files.json) ghim58file source67/66/sourceGLB/QA67/QA68 và6runtime/data/scripts/package roots. Canvas chỉ append3diagnosticplots+1QAfile,3boards/101media; existing assets/nodes/layout giữ. Các biểu đồ là QA references, không thay concept/production assets hoặc generation job.

[Provider](provider-status.json): catalog curl7/connection refused; Tripo login/credit/job mới NOT VERIFIED. Không activationMCP retry sau app-start error cũ, không generation/balance/purchase. Native canvas check không xác minh publicMCP/provider.

Diagnostic execution có thể PASS trong khi motion vẫn DRAFT. Chưa velocity/C1/C2/wholeC0/natural motion/target aim/contact/art/controller/cadence/runtime/GPU/GC/performance/human/G1 acceptance. Tiếp theo cân nhắc source-preserving velocity carry trên một rig cho early/recursive witnesses, giữ native body/source-key baseline và so trade-off quỹ đạo; chưa chọn gamepolicy hay promote runtime.

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-velocity-audit/run-single-rig-velocity.mjs /path/to/repo /external/output
python3 04-Dev-Plan/qa/ST-22-69/plot-velocity.py /path/to/package /external/plots
```

[Story](../../stories/ST-22-69-unit-k-single-rig-velocity.md) · [Stamp](stamp.txt) · [Scope](review-scope.json) · [Checksums](SHA256SUMS).
