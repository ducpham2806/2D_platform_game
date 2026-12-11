# ST-22-75 · Phòng đối chiếu Unit-K · DRAFT

Nền `32bfe1c852cc42f5da10791691b3001a925258a3`, nhánh `feat/ohmygame-studio-integration`, PR #18 DRAFT. Đây là công cụ review tĩnh riêng; model/motion/VFX vẫn nháp, chưa quyết định profile hoặc nghiệm thu G1. **13 nhóm review độc lập PASS (12 kỹ thuật + 1 quan sát ảnh), 0 NEEDS WORK; 2 scope ngoài phạm vi NOT VERIFIED.** Kiểm của Worker/Parent được phân biệt theo tác giả.

## Kết quả có thể xem

[Nguồn 8 file và hướng dẫn build](../../../05-Assets/prototype-3d/review/kai-unit-k/bridge-review-room/README.md) dùng Three.js 0.170.0 và Vite 8.3.5 đã cài sẵn. [ZIP bản static](build/unit-k-review-room-DRAFT.zip) có 8 file, đường dẫn tương đối, provenance và Three MIT; giải nén rồi phục vụ qua HTTP. Không tự mở trình duyệt hoặc publish. Preview cá nhân chỉ mở khi được yêu cầu.

- Hai cấu hình **đang chạy đồng thời**: canonical70 bridge 0,12 s và candidate74 0,08 s, cùng helper70/observer71/model/FX đã ghim. Khác với video ST74 ghép từ hai capture riêng, room giữ cả hai session live trong trang.
- Timeline chung 30 fps, 79 khung từ 0 đến 2,6 s; play/pause xem, ±1 khung, scrub, restart và 11 kịch bản. Mười profile ST69 giữ thời điểm Shoot; không tự kích hoạt FX từ cue. Manual71 giữ Shoot/Burst/pause/resume/reset/dispose đúng cadence ST74.
- Hai active character rigs + hai FX mixers = **4 mixer live tổng**. Mỗi panel có character/FX template và material riêng; source GLTF, các template có skeleton, geometry/texture/clip, renderer và 12 guide primitive vẫn được giữ. Con số 2 rig chỉ nói phiên active/rendered, không phải tổng skeleton trong bộ nhớ. Không claim GPU/GC/performance hoặc teardown cả trang.
- Seek ngược/đổi kịch bản dispose phiên cũ trước khi tạo lại; chỉ giữ hai receipt vừa dispose và bộ đếm. Pause trong fixture giữ character clock nhưng FX chạy; pause xem giữ timeline. Reset giữ global mixer clocks, reset local Run phase theo helper.
- Guide mặc định ẩn; bật/tắt chỉ đổi lớp hiển thị. Cyan liền là +Y thực, hổ phách đứt là native cùng thời điểm. Guide 2 m không là range/target/miss/hit hoặc phép đo độ chính xác gameplay.
- [Ghi nhận ví dụ](media/draft-observation.json) tải cục bộ, text thuần, gắn frame/scenario/viewport/snapshot và input/source hashes, trạng thái `DRAFT_OBSERVATION_NOT_APPROVAL`. Không gửi mạng, lưu tự động, chọn winner hay ghi phê duyệt.

## OWR và bằng chứng

`nama-studio-router` tại Game Studio Agent Hub định tuyến Worker `review_room_worker75` và fresh Reviewer `review_room_reviewer75`; root làm Orchestrator/build/capture/tích hợp. Worker và Reviewer viết scratch riêng, repo chỉ đọc. [Handoff](handoff.json) ghi phạm vi; bản thân kỹ thuật review không duyệt art/G1. Upstream WhiteTowerAI/ohmygame ghim `ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b` (beta.5.12); room/source/build/QA được nối vào canvas.

| Bằng chứng | Đã kiểm / giới hạn |
| --- | --- |
| [Worker report](worker/selfcheck/final2/selfcheck-report.json), [runner](worker/selfcheck/run-selfcheck.mjs), [pins](worker/selfcheck/HANDOFF.json) | 19 nhóm self-check cùng tác giả; 79 khung × 2 variant khớp frozen74 receipt/aim/raw14nodes/matrix trong mẫu. UI, guide, export Unicode/HTML text, 22 lần đổi scenario, retired resources 0, isolation/source invariants. Không coi là review độc lập. |
| [Parent captures](media/capture-report.json), [visual review](parent-visual-review.json), [runner](capture-room.mjs) | 3 lần mở mới, 0 console/page errors sau sửa favicon; 3 PNG toàn trang đã mở bằng công cụ xem ảnh. PC 1280×800 và Pixel7 ngang giả lập 915×412 CSS có cuộn, không điện thoại thật. |
| [Fresh independent review](reviewer/README.md) | 12 nhóm kỹ thuật + 1 quan sát ảnh PASS: 158 dòng manual exact frozen74, UI PC/cảm ứng, pause/reset/dispose, 25 lượt đổi/seek, source/material isolation, guide/copied DTO, JSON download, 5 guard rejects và prefix/normal mode. 0 console/page errors/requests ngoài; 2 scope NOT VERIFIED. Ảnh fresh PC/touch đã được Reviewer mở. |
| [Bảo toàn](protected-files.json), [audit](audit-integration.py) | 369 file cũ gồm ST74 và build config; 6 cây Git runtime/public/scripts/package/data. Không đổi helper/GLB cũ, game entry, fire/cue policy hoặc default profile. |
| [Game checks](game-checks.json), [docs](docs-check.txt), [OhMyGame](studio-check.txt) | 895 test/78 file, lint, format, build, assets-check, docs 0 cảnh báo và native project/preview/canvas đạt; kiểm game hiện có, không suy ra art/human/G1. |

[PC không guide](media/pc-art.png) · [PC guide + ghi nhận](media/pc-guides.png) · [Cảm ứng giả lập toàn trang](media/touch-guides.png). Model/FX hiện được vẽ và ghép vào cùng pose nguồn; bố cục/nhãn đọc được trong các ảnh đã mở. Concept đã mở đúng là toàn thân trước/sau và chi tiết mũ/pháo, không phải bốn full-body views. Chưa đánh giá chất lượng tạo hình hay độ tự nhiên chuyển động.

Lệnh tái lập, không cài thêm dependency:

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/bridge-review-room/build-review-room.mjs REPO FRESH_EXTERNAL_BUILD
node 04-Dev-Plan/qa/ST-22-75/capture-room.mjs REPO FRESH_EXTERNAL_BUILD/site FRESH_EXTERNAL_CAPTURE
node 04-Dev-Plan/qa/ST-22-75/worker/selfcheck/run-selfcheck.mjs REPO SOURCE_PACKAGE FRESH_EXTERNAL_CHECK
node 04-Dev-Plan/qa/ST-22-75/reviewer/review-room.mjs REPO SOURCE_PACKAGE FRESH_EXTERNAL_REVIEW
python3 04-Dev-Plan/qa/ST-22-75/audit-integration.py REPO
```

[Parent tái lập](parent-reproduction.json) runner Reviewer sau khi đưa vào repo: `report.json` và `input-pins.json` khớp nguyên byte, không tính Parent là Reviewer thứ hai. Ảnh và build log không yêu cầu byte-identical. Reviewer sửa hai kỳ vọng harness (endpoint FX Float32 và chờ ảnh concept lazy-load), không là lỗi sản phẩm; xem [ghi chú](reviewer/test-corrections.json).

Source package `DELIVERABLES.json` giữ nhãn pending ở thời điểm bàn giao Worker; kết luận hiện tại thuộc QA75, không sửa trạng thái lịch sử để suy ra đã duyệt. Worker handoff dùng tên đường dẫn gốc trong scratch; các file `selfcheck/` được giữ nguyên byte khi đưa vào `worker/`.

## Lỗi sửa và phần còn chờ

[Parent tìm thấy](fix-history/favicon-fix.json) một HTTP404 tài nguyên phụ trong Chromium mới. Thêm favicon inline `data:,`, không đổi app/helper/motion; build/ZIP/ảnh cuối đã tạo lại, 0 console/page errors. Worker runner ban đầu chỉ thu page errors; final2 bổ sung console errors, kết quả 19 nhóm đạt. Hai log thất bại đầu giữ trong `fix-history/`, không gắn nhãn là kết quả cuối. [Whitespace review](whitespace-review.json) giữ nguyên một dấu cách cuối dòng do Vite xuất ở log build; code/docs còn lại đạt diff check.

[Provider](provider-status.json): catalog `127.0.0.1:43110` từ chối kết nối (curl7); Tripo login/credit/job mới NOT VERIFIED. Không activation retry, job tạo asset, kiểm balance, mua gói hoặc refill. Native OhMyGame validation chỉ kiểm project/preview/canvas, không chứng minh provider hoạt động.

Tiếp theo: dùng room thu ghi nhận art/motion/aim của người review trước quyết định profile. Chưa art/contact/target, C1/C2/continuous smoothness, độ tự nhiên, game controller/policy/runtime/performance, máy thật/human/G1; giữ hai cấu hình DRAFT và không merge/promote runtime.
