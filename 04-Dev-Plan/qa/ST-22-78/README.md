# ST-22-78 · Native Idle@0 và cận tay trái · DRAFT

Nền `bad781e42cdb0638db3b184e72ce10e656d49937`; OWR qua `nama-studio-router`: Worker `idle_hand_worker78`, fresh Reviewer `idle_hand_reviewer78`, root tích hợp. Không công việc cũ chạy chồng; scratch ghi tách khỏi repo.

[Gói nguồn](../../../05-Assets/prototype-3d/review/kai-unit-k/idle-hand-review/README.md) có **17 file, 6 PNG**: bốn góc toàn thân và hai góc cận cẳng/bàn tay trái. [Hai follow-up](../../../05-Assets/prototype-3d/review/kai-unit-k/idle-hand-review/followup.md) bổ sung ART77-06/07 với trạng thái `NEW_EVIDENCE_CAPTURED_HUMAN_REVIEW_PENDING`; [findings77](../../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/findings.md) giữ nguyên NOT_VERIFIED. Đây là bằng chứng AI, **0 human/art approvals**, model/animation/VFX còn DRAFT, G1 mở.

## Bằng chứng và giới hạn

- Clone hierarchy GLB gốc Land-Plant `c036e1cf…`; một owned/rendered rig, một native AnimationMixer và một action **Idle tại 0 s**, weight1. Idle dài1,2000000476837158s, 39 channel trên13 joint; chỉ `update(0)`, không wall-time advance, overlay, pose override hoặc FX. Không tự gọi pose này là neutral/T-pose/bind pose.
- Ảnh PC1280×800/DPR1, caption96px và viewport1280×704; PNG nguyên bản, không crop/chỉnh hậu kỳ. Cùng pose/ánh sáng nguồn76, camera khác góc; không sửa/export model/material/clip. Source/template còn trong bộ nhớ, nên “một owned rig” không có nghĩa một rig toàn bộ memory hoặc GPU/GC/performance proof.
- Full-body có6.832 posed vertices trong frusta ở bốn view. Forearm.L weight>0,5 có842 vertices; dải thấp45% worldY có624 vertices dùng để lấy khung cận. Đây là heuristic, không phân đoạn bàn tay/ngón. Cận có cắt phần thân/cẳng trên; frustum không chứng minh không che khuất hoặc mọi pose.
- Hai góc cận cho thấy cổ tay sáng, khối tay tối và các khối ngón, nhưng còn bóng/che khuất. Không suy số ngón, lòng/mu bàn tay, topology, articulation, tỉ lệ hoặc chất lượng. Concept và ảnh có pose/camera/ánh sáng khác nhau, không dùng pixel ratio/IoU/hex màu để duyệt.
- Worker báo localTRS/world endpoint residual0; numerical tolerance1e−7 là ngưỡng kiểm số, không art tolerance. Source scene/clips/material semantic fingerprints bất biến qua draw/hold/dispose; owned actions/cache/root/materials/renderer được dọn. Không GPU/GC/performance hoặc full controller proof.

## Kiểm chứng

[Worker supplemental](worker/supplemental-guards.json) có7 nhóm: sáu guard từ chối output cũ/trong repo/root/symlink ancestor hoặc pin sai, và manifest16payload. [Repeat](worker/supplemental-repeat.json) cùng tác giả khớp9 outputs. [Root tái chạy capture](parent-capture-reproduction.json) cũng khớp nguyên byte ba report+sáu PNG; chỉ cùng môi trường, không pixel guarantee xuyên GPU/browser.

[Fresh Reviewer](reviewer/README.md): **9 nhóm kỹ thuật PASS**, 0 product defects trong phạm vi; **3 nhóm quan sát hình ảnh vẫn DRAFT**, 12 ảnh đã mở (3 concept refs +6 packet +3 fresh). Oracle tự đọc GLB JSON/BIN first keys, TRS/FK/LBS/camera, không dùng expectedRawEndpoint của Worker làm oracle. Local/world/skin bounds/derived camera residual0; independent NDC max1,3322676295501878e−15, raw quaternion unit-length residual3,487399813373315e−8 được giữ nguyên, không normalize/repair. Sáu live view giữ Idle@0; ba PNG mới khớp byte,0errors/externals. Pins gồm17 packet files +34 repo files và canonical Git blob; bundle15files nguyên SHA. [Parent tái lập Reviewer](parent-reviewer-reproduction.json) khớp6JSON+3PNG nguyên byte, không tính reviewer thứ hai/human approval. Hai chỉnh harness (enum DRAFT đầy đủ và signed-zero DTO qua JSON) không phải lỗi product; xem [review notes](reviewer/review-notes.md). Source handoff pending label giữ lịch sử lúc freeze; QA78 là kết luận kỹ thuật hiện tại.

[Root visual record](parent-visual-review.json) ghi cả sáu PNG cuối đã mở. Việc chạy lại kỹ thuật không tạo reviewer thứ hai hoặc human feedback.

[Game checks](game-checks.json):895 tests/78files, lint/format/build/assets PASS. [Native OhMyGame](studio-check.txt) tại `ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b` beta.5.12 kiểm project/preview/canvas đạt; Three0.170.0, Node24.22.3, Chromium156.0.8078.79, Playwright1.65.2. Vite8.3.5 được pin nhưng không dùng để build capture; capturer dùng HTTP tạm và installed Three modules/GLB chỉ đọc. [Integration audit](integration-audit.json) kiểm582 old files/6 Git roots, canvas prefix/layout/edges/index/jobs và giới hạn tài liệu;3boards/125assets/187motion nodes. Không thêm GLB archive/site/runtime; source77/76/helper/model/clip/VFX/build config nguyên.

## Tái lập

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/idle-hand-review/capture.mjs /absolute/REPO /fresh/external/OUTPUT
python3 04-Dev-Plan/qa/ST-22-78/audit-integration.py /absolute/REPO
```

Output capture phải mới, ngoài repo và không qua symlink ancestor. Script ghim nguồn/versions/script hashes/canonical doc tại Git `bad781e`; không pin phần append ST78 hiện tại. Nguồn không ghi; server/page/browser đóng trong finally. Source [SHA256SUMS](../../../05-Assets/prototype-3d/review/kai-unit-k/idle-hand-review/SHA256SUMS), reviewer bundle và QA manifest tách nhau để bảo toàn provenance.

[Provider status](provider-status.json): catalog `127.0.0.1:43110` curl7/HTTP000; Tripo login/credits/jobs **NOT VERIFIED**. Không activation retry, generation, balance/refill hoặc mua gói. Tiếp theo người review chốt tạo hình từ concept/ảnh; nếu cần pose trung tính thì định nghĩa và xác minh riêng. Art/contact/target/profile/runtime/human/performance/G1 vẫn chờ.
