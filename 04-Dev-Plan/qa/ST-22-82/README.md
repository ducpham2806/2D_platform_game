# ST-22-82 · Một mẫu native clock substitution · DRAFT

Đã kiểm riêng **Shoot 5/34** của ST81: thay timestamp native bằng actual frame/fps của Blender không loại bỏ chênh lệch ở mẫu này. Max native response **7,145318 nm**; phần còn lại **40,157682750 mm**. Đây chưa là nguyên nhân của import/curve/FP/backend hoặc kết luận tổng quát về clock. Nguồn model/GLB/blend/animation/VFX/runtime giữ nguyên; diagnostic/art **DRAFT, G1 mở, 0 human approvals**.

## Kế hoạch và phương pháp

[Plan](plan.md) commit `2c1e477` trước implementation/measurement, immutable; nền `ca801ef`. Case duy nhất `Shoot::mid-02`, phase 5/34; không thêm grid hoặc quality threshold. Worker tái dùng các ST81 reviewer probes đã pin qua repo path, không copy source/probe vào packet. Đây là shared code, không bằng chứng độc lập mới. [Packet Worker](worker/README.md) có 9 file/30.584 byte, SHA-list `2738273b7ca33bd74263133a14aec5415315016864f4d371bdc5e6e5ac145d70`.

Fresh Bpy mở saved import, direct action influence1/REPLACE, NLA muted/reset basis/frame, depsgraph evaluated mesh và cleanup. Fresh native r170 dùng một owned rig/mixer/action mỗi clock, LoopOnce/clamp/weight1/world+skeleton updates/getVertexPosition. Phép đổi hệ cố định C(x,y,z)=(x,−z,y); đủ 6.832 ordinal vertices và Muzzle origin. Shared preflight kiểm source weights/triangle multisets/topology/action/source pins. Không save/reimport/export, dispatch game events, dependency install hoặc provider job.

Requested time **0,08823529762380264 s**; Bpy actual combined frame **2,117647171020508** ở 24fps, tức **0,08823529879252116 s**. Khoảng lệch timestamp **1,1687185247355458 ns**, không phải đo latency/performance game. Baseline coordinate digests và Muzzle origins mới khớp ST81 chính xác. Native được lấy mẫu mới tại cả requested và actual Bpy time; clocks/action states giữ trong report.

## Kết quả một case

Đặt Nᵣ=native(requested), Nₐ=native(actual Bpy time), B=Blender tại actual frame. Với mỗi vertex: D=B−Nᵣ, C=Nₐ−Nᵣ, R=B−Nₐ; **D=C+R theo vector**, không cộng norm/max hoặc gán phần trăm nguyên nhân.

| So sánh | Max vertex distance (mm) | RMS (mm) | Witness global ordinal |
| --- | ---: | ---: | ---: |
| Baseline B−Nᵣ | 40,15767560807953 | 5,198419222669988 | 3934 |
| Native clock response Nₐ−Nᵣ | 0,000007145318444848351 | 0,0000009254517112835858 | 3934 |
| Remaining B−Nₐ | 40,15768275001159 | 5,198420147710051 | 3934 |

Cả ba maximum có exact ties ở 3934/3935/3936, chọn ordinal thấp nhất: primitive1/local1776/global3934. [Summary](worker/results/summary.json) giữ witness/delta/cả ba điểm, Kahan sums, max component và từng state/digest. Measured reconstruction residual bằng 0 m trong lượt này cho toàn bộ vertices và socket; không floor/zero dữ liệu. Norm Muzzle origin baseline/response/remaining lần lượt **38,00882415060692 / 0,000006758693799295357 / 38,00883090601666 mm**; chưa kiểm axis/aim/range/hit.

Chênh lệch còn lại hơi tăng sau substitution. Chỉ kết luận phép thay timestamp này không loại bỏ sai khác ở case đã chọn; chưa loại mọi ảnh hưởng thời gian/keyframe quantization hoặc chẩn đoán curve conversion, importer/skin/FP/backend. Chưa general clock bound/full curve/C1/contact/aim/PBR/neutral/roundtrip/runtime/human/G1 acceptance. Không chọn tolerance, repair hoặc asset candidate.

## Review và tái lập

[Fresh independent reviewer](reviewer/README.md) kết luận **PASS_ONE_CASE_NATIVE_CLOCK_SUBSTITUTION_CORRECTNESS**, 0 open findings/blockers. Own math.dist/math.fsum reducer kiểm đủ 6.832 vertices × 3 comparisons, RMS/max/witness/ties/decomposition và Muzzle; khác biệt scalar metrics quan sát **0 ULP**. Numerical allowance 8 ULP là roundoff check, không asset quality threshold. Mã native viết riêng dùng mixer.update (shared probe dùng setTime), đối chiếu 5 ordinals × 2 clocks = **10 điểm**, cùng Muzzle/clocks/state, đều exact.

Bpy evaluator/static mapping/weights/topology vẫn là shared ST81 evidence đã pin, không gọi là independent Blender evaluator mới. Reviewer bảo toàn 94 critical source paths và frozen Worker packet; guard toàn repo thuộc root. Bundle reviewer **9 file/25.646 byte**, SHA-list `33ef7b654b860e3fca69db1d6c6e528dc67605a5e9b2fb762255186ea879f3df`. Reviewer frozen repeat và [root chạy vendored audit](parent-reviewer-reproduction.json) đều tái tạo **audit.json nguyên byte**. Không cộng shared reproduction/parent thành nhóm hoặc reviewer độc lập mới; chưa human/art/G1 approval.

[Parent reproduction](parent-reproduction.json): chạy vendored Worker entry point, hai subprocess exit0; **summary.json/pins.json/preservation.json nguyên byte** trong cùng môi trường. commands.json có actual paths nên không dùng làm stable report. Parent không là reviewer độc lập thứ hai. Lỗi đầu tiên lookup sai tên field ST81 được Worker ghi lịch sử; sửa lookup rồi fresh run2, không đổi sampling/reducer/source.

Tái lập: `PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_EXTERNAL_RESULTS NEW_EXTERNAL_TRANSIENT`. Hai output dirs mới, ngoài repo, không symlink; cache/state trong transient, không HOME. Full-coordinate JSON chỉ ở external scratch; packet/QA không có full arrays/GLB/blend/probe copies.

## Bảo toàn, kiểm tra và chặn

Root [audit](integration-audit.json) kiểm 3.413 other tracked files, gồm plan82; tám docs/canvas paths được phép cập nhật, canonical doc append-only, journal ba mục/ST79 archive nguyên. Worker guard 3.412 file vì còn loại canvas/assets.json khỏi guard riêng; root kiểm nguyên byte file này. Canvas chỉ append một QA file: 3 boards/128 assets/197 motion nodes, old assets/nodes/edges/layout/index/jobs giữ.

[Game checks](game-checks.json): 895 tests/78 files, lint/format/build/assets đạt; final docs/native logs ở QA82. Đây là regression checks, không human/G1 approval hay CI claim. Không gameplay/UI hoặc asset runtime đổi để cần lượt playtest mới.

[Provider](provider-status.json): local catalog curl7/HTTP000; Tripo login/credit/jobs chưa xác minh. Không activation/generation/refill/purchase hoặc gửi lại uncertain jobs. Tiếp theo đối chiếu local TRS theo joint/channel tại timestamp này trước sửa curve hoặc export ứng viên; mọi candidate vẫn qua hợp đồng asset/hai phòng trước runtime.
