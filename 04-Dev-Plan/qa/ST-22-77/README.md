# ST-22-77 · Gói ghi nhận tạo hình Unit-K · DRAFT

Nền `ff92f5219bb42062430d76031bb73011802044d6`, nhánh `feat/ohmygame-studio-integration`, PR #18 DRAFT. Bước này dùng room76 để thu **ghi nhận AI nháp có nguồn**, chưa thu phản hồi hay phê duyệt của người dùng. Không tạo viewer mới hoặc đổi model/helper/rig/clip/VFX/runtime. **9 nhóm kiểm chứng độc lập PASS (8 kỹ thuật +1 đối chiếu ảnh/8 ghi nhận),0 NEEDS WORK sau sửa link;2 scope ngoài NOT VERIFIED.** Kiểm chứng bằng chứng không là duyệt chất lượng art/G1.

## Kết quả để review

[Gói 16 file](../../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/README.md) · [8 mục ghi nhận](../../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/findings.md) · [JSON cấu trúc](../../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/findings.json).

Có 6 quan sát DRAFT về mũ, visor, vai bất đối xứng, pháo, nhóm màu/bề mặt và lưng; 2 mục NOT VERIFIED về chi tiết bàn tay và tỉ lệ ở pose trung tính. Mỗi mục có ID, file/hash/vùng concept và capture, quan sát cụ thể, diễn giải/câu hỏi nháp, giới hạn và việc người review cần chốt. Mọi `artAcceptance` vẫn NOT VERIFIED, `humanFeedbackCollected`/`modelArtAccepted`/`profileWinnerSelected` đều false.

Sáu PNG nguyên bản từ room76: trước+Z, sau−Z, bên±X, mũ và pháo; PC1280×800 CSS/DPR1, toàn trang, manualfixture frame0/Runphase0,12, zoom1, guide ẩn, FX chưa phát. Đây là Run, không neutral/T-pose. Hai cấu hình bridge cùng pose ở khung0 là dự kiến, nên ảnh này không chọn profile hoặc đánh giá bridge motion/aim. Ánh sáng/phối cảnh khác concept; không đo tỉ lệ pixel/IoU/palette hex, không suy topology lỗi từ đường tối trên mũ. Bốn ảnh phụ là ảnh sinh tham chiếu, không chứng minh một mesh bất biến.

[Inventory GLB](../../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/glb-inventory.json) tách đúng đơn vị:1 raw mesh/6 primitives →6 loaded SkinnedMeshes,6.832 vertices/3.626 triangles,13 joints;11 clip tổng có đủ7 tên runtime như một tập con, mỗi clip39channels;6 material records,0 texture/images. Raw parent của Muzzle là Forearm.R, loader sanitize thành ForearmR. Đây là dữ kiện file, không chứng minh skin/contact/animation/PBR/art hoặc thay asset gate. Số joints không chứng minh số ngón.

## OWR và kiểm chứng

`nama-studio-router` định tuyến Worker `art_packet_worker77` và fresh Reviewer `art_packet_reviewer77`, write sets scratch riêng/repo readonly. Root Orchestrator ghép nguồn, kiểm/capture lại, docs/canvas/nhật ký/commit. [Handoff](handoff.json) ghi phạm vi. WhiteTowerAI/ohmygame beta.5.12 ghim `ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b`; nguồn/ref/QA được nối vào canvas, không động jobs.

| Bằng chứng | Kết quả / giới hạn |
| --- | --- |
| [Worker self-check](worker/selfcheck-report.json), [handoff pins](worker/HANDOFF.json) | 6 nhóm cùng tác giả,4 guard rejects; hai lượt capture mới khớp8 outputs. 0 console/page errors/requests ngoài. Không coi là independent art acceptance. |
| [Parent tái lập capture](parent-capture-reproduction.json), [quan sát ảnh](parent-visual-review.json) | Chạy vendored capturer một lần: capture report/inventory/6PNG khớp nguyên byte trong cùng môi trường. Root mở5refconcept+6PNG và đọc8ghi nhận; không quyết định art hoặc thay feedback người dùng. |
| [Fresh Reviewer](reviewer/README.md) | 9 nhóm evidence PASS;8 ID đều có căn cứ cho cách diễn đạt hiện tại:6DRAFT/2NOTVERIFIED,0human approvals. Own binary parser+fresh loader inventory khớp;3fresh capture(front/mũ/pháo) khớp PNG/pose/clock/observer76,0errors/requests ngoài.47filepins+1canonicalGitblob;1S3link đã đóng. Xem [từng ID](reviewer/finding-review.json). |
| [Bảo toàn](protected-files.json), [audit](audit-integration.py) | 519 file cũ/6 cây Git, gồm source/QA/story76 và build config game; source/helper/model/clip/VFX/config/runtime giữ. |
| [Game checks](game-checks.json), [docs](docs-check.txt), [native](studio-check.txt) | 895 test/78 file,lint/format/build/assets-check,docs0cảnhbáo và native project/preview/canvas đạt; kiểm hồi quy game hiện có, không art/G1 approval. |

Capturer và inventory reader dùng dependency đã cài. Không đưa bản site/GLB trùng vào gói; `_build/` chỉ nằm trong output trung gian bên ngoài repo. Input pins có cả canonical production document ở Git base, nên cập nhật phần báo cáo ST77 trong document hiện hành không viết lại concept gốc đã dùng.

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/run-capture.mjs REPO FRESH_EXTERNAL_CAPTURE
node 05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/read-glb-inventory.mjs REPO FRESH_EXTERNAL_INVENTORY
node 04-Dev-Plan/qa/ST-22-77/reviewer/review-art-packet.mjs REPO SOURCE_PACKET FRESH_EXTERNAL_REVIEW
python3 04-Dev-Plan/qa/ST-22-77/audit-integration.py REPO
```

[Parent tái lập runner Reviewer](parent-reviewer-reproduction.json) một lần sau khi lưu repo:4output report/pins/inventory/freshsnapshots khớp nguyên byte; không tính Parent là Reviewer thứ hai hoặc duyệt art.

Source package giữ nhãn self-checked/pending lịch sử lúc bàn giao; kết luận hiện tại ở QA77, không sửa thành duyệt art. Hash PNG có thể khác khi đổi raster/GPU/môi trường; khớp byte hiện tại không là chứng nhận hình ảnh tổng quát.

## Lỗi đã sửa

Reviewer phát hiện link QA77 trong README packet thiếu một cấp thư mục (S3). Root đã chỉ sai số cấp trong handoff; Worker sửa từ4lên5 `../` và cập nhật README/DELIVERABLES/SHA/HANDOFF. [Lịch sử sửa](fix-history/doclink-revision.json) và [README cũ dạng text](fix-history/README-before-link-fix.txt) giữ nguyên byte. Findings/scripts/inventory/6PNG không đổi; link đúng đã qua review cuối. [Sửa harness](reviewer/test-corrections.json) tăng git-show maxBuffer cho concept PNG>1MiB là sửa kiểm thử, không là lỗi packet.

[Whitespace review](whitespace-review.json) giữ dấu cách cuối dòng Vite reporter trong log build:27; phần code/docs còn lại đạt diff check.

## Chặn và tiếp theo

[Catalog cục bộ](provider-status.json) tại127.0.0.1:43110 từ chối kết nối, curl7/HTTP000. Tripo login/credit/job mới NOT VERIFIED; không activation retry, gửi job, kiểm balance, refill hay mua gói. Native validation chỉ kiểm project/preview/canvas.

Người review chốt các câu hỏi mũ/visor/vai/pháo/bề mặt/lưng và yêu cầu cận bàn tay/pose trung tính nếu cần. Khi có ứng viên mới, vẫn giữ taskID/hash và kiểm hướng/scale/weights/socket/bảy clip, asset gate/hai phòng trước thay runtime theo hợp đồng hiện hành. Model/motion/VFX/packet/PR DRAFT; art/naturalness/contact/target/C1/C2/profile/runtime/performance/máy thật/human/G1 chưa nghiệm thu. Không merge/promote runtime hoặc publish.
