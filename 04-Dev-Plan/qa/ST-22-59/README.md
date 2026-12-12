# ST-22-59 · Pose liền chưa có nghĩa vận tốc liền

**Bộ chẩn đoán đạt kiểm kỹ thuật; motion vẫn cần cải thiện.** [Audit](../../../05-Assets/prototype-3d/review/kai-unit-k/velocity-audit/README.md) đo trên nguyên [pose carry ST-22-58](../ST-22-58/README.md), không thêm motion hoặc thay runtime. Candidate giữ pose tại cut nhưng các trường hợp dưới còn mismatch vận tốc Muzzle rõ trong tập mẫu. **DRAFT / REVIEW ONLY, chưa nghiệm thu C1/mỹ thuật/G1.**

## Kết quả có thể đối chiếu

Giá trị ở bước nhỏ nhất `h=1/15360s`; đây là ước lượng hai phía bậc hai, không phải số đo vận tốc của controller trong game.

| Case carry0,12s | Thời điểm | Muzzle position jump | Muzzle velocity gap | ArmR /ForearmR angular gap |
| --- | ---: | ---: | ---: | ---: |
| Default A0,24/B0,44 | cut0,44s | 0m | 0,307300m/s | 0,235994 /0,393356rad/s |
| Rapid A0,24/B0,28/C0,32 | cut B0,28s | 0m | 8,289872m/s | 14,471488 /2,544854rad/s |
| Cùng rapid case | cut C0,32s | 0m | 1,735171m/s | 3,010613 /0,510021rad/s |
| Default bridge kết thúc | 0,56s | 0m | 5,139491e−7m/s | 5,938411e−7 /3,813506e−7rad/s |

Ba bước h nhỏ nhất cho default cut:0,306983→0,307236→0,307300m/s; rapid B:8,290524→8,290002→8,289872m/s. Đây là mismatch hữu hạn bền hơn sai số raw reconstruction được đo. Không kết luận mọi cut đều lỗi; các case source/phase khác vẫn lưu. Bridge-end default gap giảm theo h; không biến xu hướng đó thành chứng minh C1 toàn chuyển động.

![Default cut: position và vận tốc là hai phép đo](plots/default-seam-velocity.png)
![Rapid cut: giữ pose nhưng không giữ vận tốc](plots/rapid-seam-velocity.png)

## Phương pháp và biên

34profile gồm24grid cũ (8hard/16carry0,06 hoặc0,12s) và10 profile fixture: rapid/equal/gap/end-tie/fire-tie ×hard/carry. Có51 seam được đo:32cut và19 bridge-end còn hiện. First shot, khoảng trống, rig có interval0 và bridge bị thay trước khi kết thúc được ghi `skipped`, không bịa mẫu hoặc gọi gap là0.

Tại seam s, lấy anchor outgoing continuation `p_old(s)` và incoming `p_new(s)` riêng. Position jump là hiệu hai anchor. Vận tốc nhánh dùng `(3p0−4p−h+p−2h)/(2h)` bên trái và `(-3p0+4p+h−p+2h)/(2h)` bên phải. **Không lấy hard pose jump chia h rồi gọi là vận tốc vật lý.** Bảy bước từ1/240 tới1/15360s; stencil có thể cắt key, request, carry hoặc clock boundary. Dấu × đen trên biểu đồ chỉ potential crossing, gồm cả key của clip đang weight0. Không tự loại dữ liệu thô hoặc suy ra native curve khả vi.

Muzzle/Pelvis/FootL/FootR là world marker, đơn vịm/s. ArmR/ForearmR là angular velocity trong hệ tọa độ parent local, đơn vịrad/s: dùng bản sao quaternion đã normalize để lấy rotation-vector shortest-hemisphere của `q(t)*inverse(q_anchor)`. Pose gốc không bị normalize/sửa. Angular branch comparison ở hard cut chỉ là diagnostic vì pose/frame đã nhảy; không gọi là chuyển động liên tục trong world.

Hai trace có4.284pose rows và4.284metric rows, **mỗi trace gồm2.142 actual-adapter +2.142 base controls**; thêm72ledger rows. Scope `actual` có cả hidden outgoing continuation để dựng anchor, không chỉ rig đang hiển thị. Cột `flash_semantics` phân biệt selected-effective, continuation-nominal và base-no-shoot;196 hidden continuation rows có nominal flash không phải effect đang phát. Event ledger giữ nguyên frozen restart schedule. Mọi nearest-key/boundary field ghi **khoảng cách thời gian**, không timestamp key.

Ba marker được bảo vệ Pelvis/FootL/FootR giữ position/finite velocity đúng base trong mẫu. Đây không phải kiểm vận tốc toàn skin hay600 foot vertices; bằng chứng skin C0 trước đó ở ST-22-58 được giữ riêng. Source aim/fire marker pose identity và source/default TRS/clip arrays/năm runtime GLB bảo toàn.

## Review, biểu đồ và tái lập

[Reviewer độc lập](independent/review.md) đạt **91 kiểm**: fixture giải tích quadratic/constant angular/antipode, raw GLB/recursive carry/FK và đối chiếu toàn bộ pose/metric/ledger/boundary flags. [All-row verification](independent/worker-data-verification.json) có recorded-metric recomputation residual0; raw position≤1,761e−15m, world velocity≤3,628e−11m/s, angular velocity≤2,657e−11rad/s. Không đánh đồng residual kiểm toán với sai số xấp xỉ derivative theo h hoặc chất lượng chuyển động.

[Tổng hợp24grid](plots/grid-finest-velocity.png) và bản vector [default](plots/default-seam-velocity.svg), [rapid](plots/rapid-seam-velocity.svg), [grid](plots/grid-finest-velocity.svg) là plot chuẩn Matplotlib3.10.8. [Plot report](plots/plot-report.json) giữ input SHA và mọi điểm đã vẽ; [SVG normalization](svg-normalization.json) chỉ bỏ trailing whitespace khi export, XML geometry/text và PNG giữ nguyên; [fresh plot reproduction](plot-reproduction.json) khớp byte cả7file PNG/SVG/report; script kiểm cả4.284 JSON measures khớp CSV trước khi chọn series. [Review biểu đồ](plot-review/README.md) kiểm điểm/đơn vị/ảnh thực. Orchestrator và Reviewer đã mở PNG; đường nối chỉ giúp đọc các mẫu, không nội suy motion hoặc chứng minh C1.

[Motion reference](motion-reference.json) chốt SHA video/report/helper ST-22-58. [Video cũ](../ST-22-58/media/shoot-pose-carry-vfx.mp4) giữ nguyên, chỉ có default case; không xuất3D/render mới hoặc ngụ ý đã xem rapid movie trong lượt này. Story chỉ đổi audit/plot, không đổi hành vi/hình game.

```sh
node /path/to/velocity-audit/run-velocity-audit.mjs /path/to/repo /path/to/external-output
node /path/to/velocity-audit/verify-study.mjs /path/to/repo /path/to/fresh-external-scratch
python3 plot-velocity.py /path/to/repo /path/to/velocity-audit /path/to/external-plots
```

Worker42kiểm; [parent reproduction](parent-reproduction.json) cho JSON/hai gzip/ledger byte-exact; [12 kiểm reproduction/guard](parent-verification.json) bảo vệ source/output/recipe/math. [Stamp](stamp.txt), [scope](review-scope.json) và [checksum](SHA256SUMS) giữ provenance. [Game checks](game-checks.json):890test/77file, lint/format/build/docs/assets đạt; cảnh báo Vite config-loader/bundle cũ. [Native OhMyGame](studio-check.txt) và [public MCP](mcp-check.json) kiểm project/preview/canvas, ba board/72media. OWR: Worker diagnostic, Reviewer raw/formula/all rows và plot, Orchestrator reproduction/plots/canvas/docs/commit; frozen core và plot receipt tách phạm vi.

[Provider](provider-status.json): catalog3D rỗng/cloud cần đăng nhập; model/rig Tripo mới đúng concept chưa có. Không generation/balance/credit/mua gói. Tiếp theo thử cách nối mang cả pose và vận tốc outgoing, giữ body/base và aim/fire nguồn; full-state cancellation, mỹ thuật/contact, runtime/performance và G1 còn chờ.
