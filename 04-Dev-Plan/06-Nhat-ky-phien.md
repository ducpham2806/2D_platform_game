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

## 2026-12-11: Lượt giờ · Shorter bridge0,08 · candidate

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `20c163e`, PR #18 DRAFT; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** một candidatepredeclaredT.08 vscontrol70.12, exactconfigclone chỉđổiT; cùnghelper92/GLB/envelope/observer, khônghelperfork/profile/runtime decision.
- **OWR:** `short_bridge_worker74` triển khai/raw; fresh `short_bridge_reviewer74` audit; root Orchestrator render/plot/reproduce/integration; scratchwrites riêng/repo-readonly.
- **Raw:**10profiles×2/23receipts/19seams;76primary+4holdoutstencils mỗi variant,960poses/960metrics;7.784trace/322cues/3.841trajectories/5.346fixed-gridrates.
- **Gain:** rapid samplednativeangle30,194023→23,637725°;tip2mgap1,371627→1,080564m, khôngtarget/range/miss/hit.
- **Cost:** defaultsocket-rateproxy6,889352→10,704197m/s, shifted/recursive cũng tăng;ratefixed1/240không instantaneous/game speed/smoothnessbound.
- **Finite:** rapid.34gap h1/15360 2,0437e−5→2,3627e−5m/s;default/recursivefinest cũng tăng,finerholdoutnonmonotonic;khôngC1/winnerclaim.
- **Bảo toàn:** sampledcutjump0;pairedPelvis/feet/clocks exact;277oldfiles/6runtime roots nguyên,source/model/preview DRAFT.
- **Worker:**11files/cfg088…/CLI/raw/report/schema/SHA,50selfexecutions/8guards; parent2numericoutputs byte-identical.
- **Media:**81rows/74live mỗi variant PC/touch,11PNG/3MP4;control exactfrozen70candidate,body/native/FX/clocks pair exact,4owncuts0,12encodedchecks đạt.
- **Plot:**4panel/10series/680raw-IDrefs từretainedraw đã mở;parentretainedgzip/media/plot rerun khớp bytes; maxpairedsocketpathdeviation165,131mm(default).
- **Review:**28PASS(27reviewerassertions/visual+1sharedCLI),0NEEDS WORK;2scope ngoài reviewNOTVERIFIED;54pins/5portable runners, parent5reports byte-identical.
- **Giới hạn:** nativeGLBtinyweightresidual8,667e−8 giữwitness;guide6primitivesdisposechỉẩn/giữbuffers;sourceAGE khôngdispatchFX,khôngGPU/GC/art/contact/target/G1acceptance.
- **Kiểm tra:**895tests/78files,lint/format/build/assets;docs/native saucậpnhật;canvas113assets/163motionnodes append. [QA74](qa/ST-22-74/README.md).
- **Chặn / tiếp:** catalogcurl7/Tripo login-credit-jobs chưa xácminh,khôngactivationretry/generation/purchase. GiữcảhaiDRAFT,đánhgiáart/motion/aim trướcprofiledecision,khôngpromoteruntime/mergePR.
