# Nhật ký phiên làm việc

Quy tắc bắt buộc (xem `CLAUDE.md`): cuối mỗi phiên thêm một mục mới lên **đầu** danh sách bên dưới.

Để giảm token đầu phiên:

- File này chỉ giữ **tối đa 3 mục mới nhất**. Khi thêm mục mới mà vượt 3, chuyển mục cũ nhất lên đầu `04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md` (không sửa nội dung).
- Mỗi mục ngắn gọn, khoảng 15 dòng: chi tiết kỹ thuật thuộc về commit và `game/CONTEXT.md`, không chép lại ở đây.
- Mục "Tiếp theo" của mục mới nhất là nơi phiên sau bắt đầu.

Mẫu:

```
## YYYY-MM-DD: <tiêu đề ngắn>
- Nhánh / commit:
- Mục tiêu:
- Đã làm:
- File chính:
- Quyết định:
- Lỗi tìm thấy / đã sửa:
- Kiểm tra: test, lint, format, build, chạy thử
- Còn dở / chưa làm:
- Tiếp theo:
```

---

## 2026-12-11: Lượt giờ · ST-22-79 bàn giao DCC Unit-K

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `56b204c`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không agent/công việc cũ chạy chồng.
- **Mục tiêu:** source GLB11clip thiếu bản Blender tương ứng để tiếp tục chỉnh; tạo imported editable DRAFT, không khôi phục authoring history/control rig gốc.
- **OWR:** `dcc_worker79` dựng scratch; fresh studio_qa sau freeze; root tích hợp/tái lập/canvas/docs/check; write sets tách.
- **Đã làm:** gói13file/2,85MB với .blend editable,3script/inventory/sourcepins/2PNG/manifest; chưa xuất GLB production hoặc thay asset/runtime.
- **Import:** Blender4.3.2/importer4.3.47; source1mesh/6primitives→1modelmesh6832vertices/3626triangles,13bones/6materials; custom-shape Icosphere tách khỏi model count.
- **Action:**11clip map tên action/NLA rõ,130Fcurves/action khác39GLTFchannels; CUBICSPLINE/linear quaternion qua importer không được gọi lossless.
- **Display:** reference/rest display không active action và NLA muted; không rest-apply/repair, không tự neutral/Tpose/bind pose hoặc art approval.
- **Ảnh / reopen:** root mở2PNG nguồn+freshfallback,6832/6832front và624/624handband trong khung; inspector khớp1report nguyên byte; DCC render không thay nghiệm thu trong game/asset gate.
- **Reviewer:** fresh agent hết workspace credit sau partial18automatedgroups; independent review NOT VERIFIED. Parent serial fallback18PASS,4stableJSON exact; không OWR/human approval.
- **Bảo toàn:**642oldfiles/6roots ghim; model/source78/helper/clip/VFX/runtime/build config nguyên, canvas chỉ append; không job/provider generation mới.
- **Kiểm tra:**895tests/78files,lint/format/build/assets đạt;docs0 cảnh báo/native project-preview-canvas đạt;0human/art approvals,G1 mở.
- **File chính:** `dcc-review-handoff/`, QA/ST-22-79, Story79/start/plan/CONTEXT/canvas; chuyển mục ST76 sang lưu trữ nguyên nội dung.
- **Chặn:**agent credit hết (không refill), catalog local curl7/HTTP000; Tripo login/credit/job mới NOT VERIFIED, không activation retry/balance/refill/purchase. Model/motion/VFX/PR vẫn DRAFT.
- **Tiếp theo:** ưu tiên fresh independent review frozen79 khi credit sẵn, rồi họa sĩ chốt tay/tỉ lệ; nếu xuất ứng viên mới vẫn cần taskID/hash/hợp đồng asset/hai phòng trước runtime; full curve parity/art/contact/profile/performance/human/G1 chưa duyệt.

## 2026-12-11: Lượt giờ · ST-22-78 Idle@0 và cận tay trái

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `bad781e`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không công việc cũ chạy chồng.
- **Mục tiêu:** bổ sung ảnh cho ART77-06/07; Idle tại 0 s không tự là neutral/T-pose/bind pose hoặc duyệt art.
- **OWR:** `idle_hand_worker78` triển khai scratch; fresh `idle_hand_reviewer78` kiểm sau freeze; root tích hợp/tái lập/canvas/docs/check, write sets tách.
- **Đã làm:** gói 17 file/6 PNG gốc: 4 góc toàn thân và 2 góc cận cẳng/bàn tay trái; 2 follow-up mới chờ người review, findings77 giữ nguyên.
- **Capture:** clone từ GLB gốc, một owned rig/mixer/action native Idle@0, weight1; không wall-time advance/overlay/FX hoặc sửa/export model/material/clip.
- **Framing:** 6.832 vertices toàn thân; Forearm.L weight>0,5 có842 vertices, dải thấp45%Y có624 vertices; heuristic lấy khung, không phân đoạn ngón/occlusion proof.
- **Worker / parent:**7 nhóm self/guard/manifest; parent tái chạy9 outputs byte-identical cùng môi trường,0errors/externals; đã mở cả6ảnh.
- **Reviewer:** 9 kỹ thuật PASS/0 product defects trong phạm vi; 3 nhóm quan sát DRAFT/12ảnh mở; parent khớp6JSON+3PNG, không human approval.
- **Quan sát:** cổ tay sáng/khối tay tối/các khối ngón rõ hơn nhưng còn bóng/che khuất; tỉ lệ, cấu tạo tay, palette và art acceptance chưa xác minh.
- **Bảo toàn:**582 file cũ/6 roots được ghim; source77/76/model/helper/clip/VFX/runtime/build config giữ; canvas chỉ thêm3media+3file,3boards/125assets/187nodes.
- **Kiểm tra:**895 tests/78 files,lint/format/build/assets đạt; docs0 cảnh báo/native project-preview-canvas đạt. Không có human/art approvals, G1 mở.
- **File chính:** `idle-hand-review/`, QA/ST-22-78, Story78/start/plan/CONTEXT/canvas; chuyển mục ST75 sang lưu trữ nguyên nội dung.
- **Chặn:**agent credit hết (không refill), catalog local curl7/HTTP000; Tripo login/credit/job mới NOT VERIFIED; không activation retry/job/balance/purchase. Model/motion/VFX/packet/PR DRAFT.
- **Tiếp theo:** người review dùng concept và ảnh mới chốt tạo hình; nếu cần pose trung tính phải định nghĩa/xác minh riêng, rồi assetgate và hai phòng trước runtime; chưa art/profile/performance/human/G1 acceptance.

## 2026-12-11: Lượt giờ · ST-22-77 gói ghi nhận tạo hình

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `ff92f52`, PR #18 DRAFT; Git sạch/fetch0:0, không công việc/agent cũ chạy chồng.
- **Mục tiêu:** dùng góc76 để thu ghi nhận tạo hình theo concept, chưa sửa/tạo model hoặc tự duyệt art/profile.
- **OWR:** `art_packet_worker77` capture/inventory/findings; fresh `art_packet_reviewer77` thách thức từng ID; root tích hợp/tái lập/canvas/check/nhật ký, scratch writes tách.
- **Đã làm:** gói16file/6PNG nguyên bản,8ghi nhận AI có ref/hash/vùng/quan sát/câu hỏi/giới hạn/action;6DRAFT+2NOTVERIFIED(hand/neutralproportions),0human/art approvals.
- **Capture:** source76 giữ nguyên,PC1280×800/frame0/Runphase0,12/zoom1/guideẩn/FXchưaphát; hai variant cùng pose, không là neutralpose hoặc so bridge motion/aim.
- **Inventory:**1rawmesh/6primitives→6SkinnedMeshes,6.832vertices/3.626triangles,13joints;11clips chứa7runtime names,6materials/0textures-images; rawForearm.R→loadedForearmR, không assetgate/art proof.
- **Worker:**6self-checkgroups/4guards,2freshcaptures khớp8outputs; Parent chạy vendoredcapturer khớp8report/inventory/PNG bytes,0errors/externals.
- **Reviewer:** 9evidencePASS(8kỹ thuật+1visual/challenge8ID),0NEEDS WORK sauS3linkfix/2scope ngoàiNOTVERIFIED;47filepins+1Gitblob,3freshPNG/pose/clock/observer76 khớp; Parent tái lập4technicaloutputs byte-identical,0art approvals.
- **Ảnh:** root mở5conceptrefs/6PNG và đọc8mục; mũ/visor/vai/pháo/màu/lưng là quan sát, bàn tay/tỉ lệ trung tính chưa đủ chứng cứ; mọi artAcceptance NOT VERIFIED.
- **Lỗi sửa:** root handoff đếm thiếu cấp link QA77; Reviewer bắtS3, Worker sửa4→5 ../ và README/DELIV/SHA; findings/ảnh/scripts không đổi, giữ backup/fixhistory.
- **Kiểm tra:**895test/78file,lint/format/build/assets đạt;docs0cảnhbáo/nativeproject-preview-canvas đạt;519oldfiles/6roots ghim, nguồn/model/clip/VFX/runtime nguyên.
- **File chính:** `art-review-packet/`, QA/ST-22-77, Story77/start/plan/CONTEXT/canvas; chuyển mục ST74 sang lưu trữ nguyên byte.
- **Chặn:**catalogcụcbộcurl7;Tripo login/credit/job mới NOTVERIFIED; không activationretry/job/balance/purchase. Model/motion/VFX/packet/PR DRAFT,G1 mở.
- **Tiếp theo:** người review chốt câu hỏi tạo hình, bổ sung cận tay/pose trung tính khi cần; giữ assetgate/hai phòng trước runtime và chưa human/performance/G1 acceptance.
