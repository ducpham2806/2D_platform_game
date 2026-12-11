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

## 2026-12-11: Lượt giờ · ST-22-76 góc kiểm Unit-K

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `79582ab`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không agent/công việc cũ chạy chồng.
- **Mục tiêu:** camera toàn thân75 khó xem chi tiết; thêm góc kiểm mũ/pháo trong bản riêng, không chỉnh asset hoặc chọn profile.
- **OWR:** `inspection_worker76` triển khai scratch; fresh `inspection_reviewer76` kiểm độc lập; root build/capture/integrate/canvas/check, write sets tách.
- **Đã làm:** gói9file, staticZIP9file;7preset và zoom0,75–1,50× đồng bộ, resetview; JSON nháp gắn góc/zoom/anchor/camera với frame/scenario/source hashes.
- **Framing:** fixed source control70 frame0/Runphase0,12,6skinnedmeshes/6.832vertices; Helmet/ForearmRweight>0,5; không auto-follow, detail crop/zoom crop khai báo.
- **Bảo toàn:** nguồn75/helper/model/clip/VFX/cue/game/buildconfig giữ;2activeownedrigs/4mixers, source/templates/renderers/guides vẫn giữ, không GPU/GC/performance claim.
- **Worker:**13 nhóm self-check;158manualrows exactfrozen74,21view×zoom camera-only,4góc mới×3frames×2panel fullbodyfrustum ởzoom1;3ảnh mở/0errors.
- **Reviewer:** 18PASS(17kỹ thuật+1quan sát ảnh)/0NEEDS WORK/2scope ngoài NOTVERIFIED;39pins/21filebundle. Tái dựng GLB/projection độc lập residual≤5,56e−16m,30cases exact; Parent tái lập runner:4report/pins/measurement/projection outputs khớp nguyên byte.
- **Ảnh:** root mở bản tích hợp PCmũ/pháo frame0 và Pixel7ngang giả lập góc sau frame13; thấy visor/vỏ/miệngnòng, có nhãn crop; không duyệt art.
- **Kiểm tra:**895test/78file,lint/format/build/assets đạt;docs0cảnhbáo,OhMyGame native project/preview/canvas đạt;440oldfiles/6roots được ghim.
- **Lỗi / quyết định:** không đổi defaultcamera75; giữ ánh sáng nguồn nên góc sau tối hơn. Frustum chỉ hữu hạn, không occlusion/contact/C1 proof.
- **File chính:** `bridge-inspection-room/`, QA/ST-22-76, Story76/start/plan/CONTEXT/canvas; chuyển mục ST73 sang lưu trữ nguyên byte.
- **Chặn:**catalogcurl7;Tripo login/credit/job mới NOT VERIFIED; khôngactivationretry/job/balance/purchase. Model/motion/VFX/công cụ/PR DRAFT,G1 mở.
- **Tiếp theo:** dùng góc mới thu nhận xét art/motion/aim của người review trước profile decision; chưa runtime/performance/máythật/human/G1 acceptance.

## 2026-12-11: Lượt giờ · ST-22-75 phòng đối chiếu Unit-K

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `32bfe1c`, PR #18 DRAFT; đầu phiên Git sạch, không công việc cũ chạy chồng.
- **Mục tiêu:** công cụ review riêng để người xem so art/motion/aim của bridge 0,12 / 0,08 s, chưa chọn profile hoặc đổi game.
- **OWR:** `review_room_worker75` triển khai scratch; fresh `review_room_reviewer75` kiểm độc lập; root build/capture/tích hợp/canvas, write sets tách.
- **Đã làm:** gói 8 file, build static/ZIP riêng; hai panel live cùng camera/timeline 30fps, 11 kịch bản, step/seek/restart/guide và JSON nháp cục bộ gắn nguồn/frame.
- **Nguồn:** cùng frozen helper70/observer71/model/VFX; builder kiểm 10 input pins, Three MIT; không fork helper hoặc tạo asset/job/provider.
- **Tài nguyên:** 2 active character rigs + 2 FX mixers = 4 mixer live; template/material tách panel, source/templates/renderer/guide giữ lại, không GPU/GC/performance claim.
- **Worker:** 19 nhóm self-check; 79 khung × 2 variant khớp frozen74; giữ phân biệt cùng tác giả và review độc lập.
- **Reviewer:** 13 nhóm PASS (12 kỹ thuật + 1 quan sát ảnh)/0 NEEDS WORK/2 scope ngoài NOT VERIFIED; 158 dòng exact, 25 lượt đổi/seek, 5 guard rejects, PC/touch/export và source isolation đạt hữu hạn. Parent tái lập runner: 2 report/pins khớp nguyên byte.
- **Ảnh:** root mở 3 ảnh toàn trang PC/cảm ứng giả lập; fresh Reviewer mở ảnh riêng; concept đúng là toàn thân + chi tiết, không phải bốn full-body views.
- **Lỗi sửa:** parent tìm HTTP404 tài nguyên phụ; thêm favicon inline, build/ảnh/ZIP lại; 0 console/page errors. Worker runner cũ chỉ thu pageerror, final2 bổ sung consoleerror.
- **Kiểm tra:** 895 test/78 file, lint/format/build/assets đạt; docs 0 cảnh báo, OhMyGame native project/preview/canvas đạt; 369 file cũ/6 runtime roots được ghim.
- **File chính:** `bridge-review-room/`, QA/ST-22-75, Story75, plan/CONTEXT/start, canvas thêm 3 ảnh + source/build/QA; chuyển mục ST72 sang lưu trữ nguyên byte.
- **Chặn / còn dở:** catalog curl7; login/credit/job Tripo mới NOT VERIFIED, không retry/generation/balance/purchase. Model/motion/VFX và PR còn DRAFT, G1 mở.
- **Tiếp theo:** dùng room thu ghi nhận art/motion/aim của người review trước profile decision; chưa art/contact/target/C1/runtime/performance/máy thật/human/G1 acceptance.
