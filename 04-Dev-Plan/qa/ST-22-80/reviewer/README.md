# ST-22-80 · Fresh independent studio_qa review

**PASS_FINITE_SAVED_IMPORTED_DRAFT_HANDOFF.** Reviewer80 độc lập đã kiểm gói ST79 đóng băng, chạy lại runner hữu hạn, kiểm trực tiếp saved `.blend` bằng script bpy tự viết và thực mở ba ảnh. Không tìm thấy product defect hoặc blocker trong phạm vi kiểm. Đây là kết luận kỹ thuật/bằng chứng cho **editable imported DRAFT**; art, neutral pose, full motion, nguồn authoring gốc và runtime approval chưa được xác minh. **0 human/art/model/profile/G1 approvals; G1 mở.**

Repo được đọc tại `66b2a9c10b817dd831707f5e306aeaeb11fa3e95`; base authoring ghi trong gói là `56b204cc151545d2e1f489631a60903d85529e4e`. Gói nguồn `05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff` có13file/2.852.698byte. [Pins](source-tool-runner-pins.json) ghi inventory/hash chính xác; QA80/root integration documents còn mutable và không được ghim.

- Source GLB `05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/Unit-K-Land-Plant-draft.glb`: `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`.
- Source `SHA256SUMS`: `0a06ca023fa235d95da63b8262387987d80caf98827d7caf04b0107475014d47`.
- Source `.blend`: `92ab5db7f2b6e3acb04c45dc83274bf0059fb60d9bc6ccabb701cb442c582aad`.
- Portable runner giữ nguyên byte từ `04-Dev-Plan/qa/ST-22-79/reviewer-partial/run_review.py`: `f33eb4a042e15d7facdba3e7a99b2dc36124d3a1d5cf00b36d6b0d7688403a85`.
- Blender4.3.2, bundled glTF importer4.3.47, Three0.170.0 từ package-lock. Không cài mới hoặc chạy network/provider/purchase/refill.

## Bằng chứng và cách đếm

[Kết luận cuối](final-conclusion.json) và [stamp](stamp.txt) là kết quả của lượt review này. Nhãn blocked/pending lịch sử ở source79 và toàn QA79 được giữ nguyên.

- **18 CLI automated groups PASS**,0 needs-work: [technical report](run/technical-report.json), [action smoke](run/action-smoke.json), [coordinate measurement](run/coordinate-measurement.json), [Worker inspector](run/worker-reopen.json), [log](logs/run-review.log). Run midpoint/Dash endpoint làm rig/geometry thay đổi hữu hạn; clear/reset/frame0 trả reference digest nguyên. Inspector fresh process tái lập frozen reopen-report nguyên byte.
- **1 fresh bpy corroboration execution**, không cộng thêm pass groups vì assertions trùng inventory/provenance của runner: [script độc lập](corroborate_saved.py), [report](corroboration.json), [log](logs/corroboration.log). Script không import Worker/runner helpers, không reset/evaluate/render/save; chọn model theo armature modifier và đọc mesh/helper/actions/NLA/opening/source properties trực tiếp.
- **1 own code/method audit assessment**, không cộng vào18CLI: [audit](audit.json). Giới hạn của T02, primitive ordinals, exact residual, T16 Worker reuse, hai mẫu action và camera frustum được ghi rõ.
- **1 visual receipt DRAFT**, thực mở **3 PNG** bằng `view_image`: hai ảnh frozen front/left-hand và [ảnh fresh](run/fresh-saved-reference-DRAFT.png). [Receipt](visual-receipt.json) mô tả đầu/chân, cuff/khối tay, bóng/che khuất và crop; không đếm ngón hoặc gán lòng/mu tay/anatomy/neutral pose/art quality.

Không cộng các mục trên thành tổng pass mới. Không claim full-curve/event/C0/C1/aim/contact/PBR/export-roundtrip/runtime parity. 10µm là bound sanity sau đo; residual thực `1.5422701835632324e-6m`, không ngưỡng duyệt art được đặt trước. Linked Icosphere42vertices/80triangles là custom-shape helper13bones trong hidden collection, tách khỏi1modelmesh6832vertices/3626triangles/6materials. Saved opening frame0/action null/11NLA muted/basis identity là imported reference display.

Workbench actual render log có **2 EGL_BAD_MATCH context-probe lines**, vẫn exit0 và PNG hợp lệ; nested inspector ghi0 dòng đó. Không claim overall0warnings/GPU/performance. [PNG comparison](png-comparison.json) cho cặp frozen/fresh front trong cùng môi trường: PNG bytes khác, decoded RGBA giống nhau; Date/RenderTime metadata khác. Không bảo đảm byte PNG hoặc pixel xuyên renderer/GPU.

[Preservation](preservation.json) kiểm63file gồm13file source packet, GLB nguồn và toàn QA79: inventory/size/SHA giữ nguyên, không `__pycache__`, không `.blend` được lưu trong write set. Parent sở hữu kiểm bảo toàn705file/6Git roots, journal/canvas/checks/integration/commit/PR; reviewer không ghi repo hoặc thực hiện các bước đó.

## Tái lập portable

Tạo state/cache ngoài repo trước. `RUN` phải là thư mục mới chưa tồn tại, `fresh-corroboration.json` phải chưa tồn tại và parent directory đã có. Không dùng thư mục bundle frozen làm output tái chạy. Thay các absolute placeholders bằng đường dẫn thực; không đổi `HOME`.

```sh
mkdir -p /external/STATE/config /external/STATE/extensions /external/STATE/mesa
env BLENDER_USER_CONFIG=/external/STATE/config BLENDER_USER_EXTENSIONS=/external/STATE/extensions MESA_SHADER_CACHE_DIR=/external/STATE/mesa PYTHONDONTWRITEBYTECODE=1 blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python /absolute/REVIEW_BUNDLE/run_review.py -- /absolute/REPO /absolute/PACKET /fresh/external/RUN
env BLENDER_USER_CONFIG=/external/STATE/config BLENDER_USER_EXTENSIONS=/external/STATE/extensions MESA_SHADER_CACHE_DIR=/external/STATE/mesa PYTHONDONTWRITEBYTECODE=1 blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python /absolute/REVIEW_BUNDLE/corroborate_saved.py -- /absolute/REPO /absolute/PACKET /fresh/external/fresh-corroboration.json
```

Lượt reviewer này dùng `REPO=/workspace/work/2D_platform_game`, `PACKET=REPO/05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff`, state `/workspace/work/unit-k-dcc80-reviewer/state/{config,extensions,mesa}`, runner output `/workspace/work/unit-k-dcc80-reviewer/bundle/run` và corroboration output `bundle/corroboration.json`. Cả hai command exit0. Không xuất GLB, sửa/sinh model/study hoặc lưu `.blend`.

`SHA256SUMS` đóng toàn bundle trừ chính file sums. Các JSON ST79 giữ schema/tên gốc từ runner nguyên byte; kết luận và receipt hiện tại nằm trong các file ST80 của reviewer.
