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

## 2026-12-11: Lượt giờ · ST-22-81 diagnostic GLB/Blender hữu hạn

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `02d4b9e`; Git sạch/fetch trước triển khai, PR #18 DRAFT, không chạy chồng công việc cũ.
- **Mục tiêu:** đo chênh lệch posed vertices GLB native/Blender import trước authoring/export; không tự duyệt full curve/art/runtime.
- **Môi trường:** exec transport mất kết nối/timeout 45 s đã phục hồi; đọc lại Git sạch trước local writes. Trong outage chỉ đọc GitHub/làm plan, không remote API writes.
- **Predeclare:** ba file plan/review/record commit `a488c25` trước triển khai/đo; 11 clip × 19 phase = 209 mẫu, bảy nhóm làm rõ đã tích hợp.
- **OWR:** root điều phối; `sampling_plan_reviewer81` review plan; `import_diagnostic_worker81` triển khai; fresh `import_diagnostic_reviewer81` review sau freeze, write sets riêng.
- **Đã làm:** packet V2 37 file với sampler, metrics/witness/coverage/heatmap; 209/209 mẫu vertex và Muzzle origin hợp lệ, không sửa model/clip/VFX/runtime.
- **Mapping/clock:** explicit importer ordinals, all weights/triangle multisets, native LoopOnce/clamp và Bpy direct action/reset/NLA muted/depsgraph; không best fit/nearest-neighbor.
- **Kết quả:** max vertex distance 40,157676 mm tại Shoot 5/34, primitive 1/local 1776/global 3934; max Muzzle-origin distance 38,008824 mm. Chưa cô lập nguyên nhân hoặc có quality threshold.
- **Coverage/ảnh:** 31 exact-key rows; 282 STEP boundaries/145 adjacent vector changes ở sampler endpoint, chưa kiểm hai phía đầy đủ. Heatmap thực mở, nhãn 0.000 có thể là số dương nhỏ.
- **Lỗi đã sửa:** LOW-01 số dòng chỉ dẫn importer; V2 tìm exact source statement, bốn core reports và PNG nguyên byte; reviewer kiểm đóng lỗi, không sửa sampling/metrics.
- **Review/tái lập:** fresh review PASS tính đúng phép đo hữu hạn, 209 rows + 5 backend rows/49 vertex pairs/actual PNG, 0 lỗi mở; vendored audit khớp 10 JSON; root tái lập V2 khớp bốn core reports, không tính root là reviewer thứ hai hay human approval.
- **Bảo toàn:** 756 old files/6 Git roots gồm ba predeclared files; source79/QA80 nguyên. Canvas chỉ append một plot + hai file nodes, 3 boards/128 assets/196 motion nodes.
- **Kiểm tra:** 895 tests/78 files, lint/format/build/assets/docs 0 cảnh báo/native OhMyGame đạt; nguồn/runtime/G1 giữ, không khẳng định CI.
- **File chính:** diagnostic packet/QA81/Story81/start/plan/CONTEXT/canvas/nhật ký; chuyển mục ST78 sang archive nguyên nội dung.
- **Chặn/tiếp:** catalog curl7/HTTP000, Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase. Cô lập nguyên nhân tại Shoot 5/34 trước sửa curve/export; art/tay/tỉ lệ/full curve/contact/PBR/roundtrip/runtime/human/G1 còn chờ, asset candidate qua hợp đồng/hai phòng.

## 2026-12-11: Lượt giờ · ST-22-80 review frozen DCC79

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `66b2a9c`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không agent/công việc cũ chạy chồng.
- **Mục tiêu:** hoàn tất independent review79 trước asset mới, không dùng partial18PASS/parentfallback làm OWR approval.
- **OWR:** giữ frozen Worker79; fresh `dcc79_fresh_reviewer80` review trong scratch riêng; root tích hợp/reproduce/docs/canvas/check/nhật ký.
- **Nguồn:**13file/2.852.698byte, SHA-list0a06…/blend92ab…/originalGLBc036…; nguyên cả source/QA79/story79 và nhãn blocked lịch sử.
- **Đã làm:** freshReviewer80 kết luận finite technical/evidence PASS:18CLIgroups/0needs-work, owncorroboration/audit0additivegroups, finalstamp/receipt/bundle20files; model/clip/VFX/runtime không đổi hoặc export/generate mới.
- **Phạm vi:** mesh/rig/helper/action/NLA/reference display/extras/clock/socket/sourcepins/guards/selected-action/reset và actual images, không fullcurve/neutral/art/PBR/roundtrip acceptance.
- **Số liệu giữ:**6832vertices/3626triangles/13bones/6materials/11actions130Fcurves; helperIcosphere42/80 không tính model;1,542µm coordinate residual là diagnostic,10µm bound chọn sau đo.
- **Ảnh:** Reviewer thực mở3PNG,1visualreceiptDRAFT; root mởfreshPNG; Workbench warnings/metadata variation được giữ, không GPU/pixel guarantee hoặc human acceptance.
- **Parent:** vendored2commands exit0,5stableJSON byte-identical; technicalreport chỉkhácPNGhash,RGBA khớp cặp; root không được tính reviewer độc lập thứ hai.
- **Bảo toàn:**705oldfiles/6Gitroots được ghim; canvas chỉ thêm QAfile, giữ127assets/oldnodes/layout/viewport/index/jobs; nguồn model/helper/clip/VFX/runtime nguyên.
- **Kiểm tra:** 895tests/78files,lint/format/build/assets/docs0cảnhbáo/nativeproject-preview-canvas đạt;0human/art approvals,G1 mở, không khẳng định CI.
- **File chính:** QA/ST-22-80, Story80/start/plan/CONTEXT/canonicaldoc/index/canvasQA; chuyển mục ST77 sang lưu trữ nguyên nội dung.
- **Chặn:**catalog localcurl7/HTTP000;Tripo login/credit/job mới NOT VERIFIED; không activation retry/generation/balance/refill/purchase. Priorcreditblocked79 là lịch sử, fresh80 đã hoàn tất finite review.
- **Tiếp theo:** họa sĩ chốt tay/tỉ lệ; fullcurve/event/PBR/neutral/roundtrip còn kiểm riêng; model/motion/VFX/PR DRAFT,assetgate/hai phòng trước mọi runtime candidate,art/human/G1 chưa duyệt.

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
