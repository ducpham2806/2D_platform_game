# ST-22-76 · Góc kiểm Unit-K · DRAFT

Nền `79582abda3b6587b998021101fed5fe0a5c09623`, nhánh `feat/ohmygame-studio-integration`, PR #18 DRAFT. Bản riêng mở rộng camera của ST75 để xem mũ/pháo rõ hơn; không thay model/clip/VFX/helper hoặc runtime. **18 nhóm fresh review PASS (17 kỹ thuật +1 quan sát ảnh),0 NEEDS WORK;2 scope ngoài NOT VERIFIED.** Worker/Parent checks và review kỹ thuật không thay nghiệm thu art/human/G1.

## Bản có thể xem

[Nguồn 9 file](../../../05-Assets/prototype-3d/review/kai-unit-k/bridge-inspection-room/README.md) · [ZIP static](build/unit-k-inspection-room-DRAFT.zip) · [PC mũ](media/pc-helmet.png) · [PC pháo](media/pc-cannon.png) · [Góc sau cảm ứng giả lập](media/touch-back.png).

Builder dùng Three.js0.170.0/Vite8.3.5 đã có, kiểm 10 input frozen và cả 8 file source75 trước output mới ngoài repo. Bản static9file có relative assets, provenance, view config và Three MIT. Giải nén rồi phục vụ HTTP; không tự mở hoặc publish. Chỉ mở preview cá nhân khi được yêu cầu.

- Bảy góc đồng bộ: góc75 nguyên, trước+Z/sau−Z/bên±X, chi tiết mũ/pháo. Không suy nhãn trục thành bên trái/phải nhân vật. Hai camera có cùng pose/target/FOV/up/near/far; không tự fit theo từng panel hoặc frame.
- Target cố định đo từ canonical control70 frame0, Runphase0,12/advance(0), actual deformed vertices của sáu skinned meshes; body bounds cao1,707377m, regions Helmet/ForearmR có tổng weight>0,5. VFX bị loại khỏi body bounds. Đây là nguồn framing, không kiểm contact, rig quality hoặc scale gameplay.
- Zoom0,75–1,50× bước0,05, camera distance chia cho zoom; giá trị lớn nhìn gần hơn. Đặt lại góc về camera75/zoom1, đổi preset giữ zoom. Cận cảnh cố ý cắt thân, tư thế khác có thể ra khỏi crop; zoom lớn có thể cắt cả góc toàn thân. Frustum không chứng minh không bị che khuất.
- Đổi view chỉ đổi camera, giữ pose/receipt/clocks/observer/guide world endpoints và transport đang phát. Timeline30fps/79khung/11scenario, pause/reset/dispose/source cues giữ từ75. Guide2m không là range/target/miss/hit.
- [Ghi nhận ví dụ](media/draft-observation.json) tải cục bộ, có preset/zoom/anchor policy/target và camera từng panel cùng source hashes/frame/scenario; text thuần, `DRAFT_OBSERVATION_NOT_APPROVAL`. Không gửi, lưu tự động, chọn winner hoặc ghi phê duyệt.
- Tài nguyên là **2 active/rendered owned character rigs +2FX mounts =4 mixer live**, không là tổng skeleton trong bộ nhớ. Source GLTF, 4 template panel có skeleton/material riêng, 2 renderer và 12 guide primitives giữ trong trang; không GPU/GC/full-page shutdown/performance claim.

## OWR và bằng chứng

`nama-studio-router` định tuyến `inspection_worker76` và fresh `inspection_reviewer76`; root Orchestrator build/capture/integrate. Hai agent viết scratch riêng, repo chỉ đọc. [Handoff](handoff.json) ghi scope. WhiteTowerAI/ohmygame beta.5.12 ghim `ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b`; append source/build/QA và3ảnh vào canvas, giữ mọi mục cũ.

| Bằng chứng | Kết quả / giới hạn |
| --- | --- |
| [Worker report](worker/selfcheck/final1/selfcheck-report.json), [pins](worker/selfcheck/HANDOFF.json) | 13 nhóm self-check cùng tác giả; 158 dòng manual khớp frozen74, defaultcamera exact75,21 tổ hợp view/zoom camera-only; 4 góc orthogonal×frames0/13/23×2 panel giữ6832bodyvertices trong frustum ởzoom1. 5 guard rejects, PC/touch/export metadata và0errors; không coi là independent acceptance. |
| [Đo nguồn](worker/selfcheck/final1/measurement/framing-measurements.json), [script](worker/selfcheck/measure-frame0.mjs) | Phép đo gốc tái lập trên GLB thật, source/config/helper pins và mesh/region bounds; không là art/contact approval. |
| [Parent captures](media/capture-report.json), [quan sát ảnh](parent-visual-review.json), [runner](capture-room.mjs) | 3 lần mở mới,0console/pageerrors;3PNG toàn trang đã mở. PC1280×800 và Pixel7 ngang giả lập915×412CSS có cuộn; không máy thật. |
| [Fresh review](reviewer/README.md) | 17 nhóm kỹ thuật +1 quan sát ảnh PASS,39 input pins/21file bundle. Tái dựng GLB/rawboneTRS độc lập:6.832body/1.012Helmet/180ForearmRvertices, anchor residual≤5,56e−16m;30 phép chiếu chọn mẫu khớp exact.158manualrows,21view/zoom camera-only,25lượt đổi/seek,6guards;PC/touch/export/fixed-target/liveplay/0errors đạt. |
| [Bảo toàn](protected-files.json), [audit](audit-integration.py) | 440 file cũ/6 cây Git, gồm toàn bộ source/QA/story75 và game build config; model/clip/FX/helper/cue/runtime giữ nguyên. |
| [Game checks](game-checks.json), [docs](docs-check.txt), [OhMyGame](studio-check.txt) | 895 test/78 file, lint/format/build/assets-check, docs0cảnhbáo và native project/preview/canvas đạt; kiểm game hiện có, không suy art/G1. |

Ảnh mũ frame0 cho thấy mũ/visor và thân cắt đúng nhãn; ảnh pháo frame0 thấy vỏ và miệng nòng từ ngoài/bên dưới. Ảnh góc sau frame13 giữ ánh sáng nguồn nên mặt sau tối hơn. Đây là quan sát hiển thị, không duyệt mesh/màu/art hoặc naturalness. Hai panel vẫn dùng cùng GLB và hai cấu hình bridge DRAFT từ74.

Tái lập bằng dependency đã cài, không mở trình duyệt người dùng:

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/bridge-inspection-room/build-review-room.mjs REPO FRESH_EXTERNAL_BUILD
node 04-Dev-Plan/qa/ST-22-76/capture-room.mjs REPO FRESH_EXTERNAL_BUILD/site FRESH_EXTERNAL_CAPTURE
node 04-Dev-Plan/qa/ST-22-76/worker/selfcheck/run-selfcheck.mjs REPO SOURCE_PACKAGE FRESH_EXTERNAL_CHECK
node 04-Dev-Plan/qa/ST-22-76/worker/selfcheck/measure-frame0.mjs REPO FRESH_EXTERNAL_MEASUREMENT
node 04-Dev-Plan/qa/ST-22-76/reviewer/review-inspection.mjs REPO SOURCE_PACKAGE FRESH_EXTERNAL_REVIEW
python3 04-Dev-Plan/qa/ST-22-76/audit-integration.py REPO
```

Reviewer tái dùng boilerplate75 với provenance rõ; phép đo/framing mới được tính độc lập từ GLB gốc + raw bone TRS của frozen74, không dùng Worker runner hay số `framing()` của sản phẩm làm oracle duy nhất. Frustum30case là5góc toàn thân×3frames(0/13/23)×2panel trên viewportPC,zoom1; không all-frame/zoom/occlusion guarantee. [Sửa kỳ vọng harness](reviewer/test-corrections.json) worldMatrix/matrixWorld không là lỗi sản phẩm.

[Parent tái lập](parent-reproduction.json) runner đã lưu repo một lần:4output report/pins/measurement/projection khớp nguyên byte; không tính Parent là Reviewer thứ hai. Ảnh/build log không yêu cầu byte-identical.

Source inventory giữ nhãn pending lịch sử lúc bàn giao; trạng thái cuối thuộc QA76. Worker handoff source path là tên gốc trong scratch; các evidence/script đưa vào `worker/selfcheck/` được giữ nguyên byte.

[Whitespace review](whitespace-review.json) giữ nguyên dấu cách cuối dòng do Vite xuất tại log build:27; code/docs còn lại đạt diff check, không chuẩn hóa byte evidence.

## Chặn và tiếp theo

[Catalog](provider-status.json) tại127.0.0.1:43110 từ chối kết nối, curl7/HTTP000. Tripo login/credit/job mới NOT VERIFIED; không activation retry, tạo job, kiểm balance, refill hoặc mua gói. Native OhMyGame validation không chứng minh provider hoạt động.

Dùng các góc mới để thu nhận xét art/motion/aim trước profile decision. Model/motion/VFX/công cụ và PR vẫn DRAFT; chưa art/naturalness/contact/target/C1/C2, controller/policy/runtime/performance, điện thoại thật/human/G1. Không promote runtime hoặc merge PR.
