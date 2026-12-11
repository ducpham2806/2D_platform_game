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

## 2026-12-11: Lượt giờ · ST-22-85 fixed finite Shoot sweep

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `6db35ef`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** kiểm nguyên policy84 trên fixed Shoot samples/keys/segments trước candidate; không source repair/export.
- **Predeclare:** plan+grid commit `ba52b37` trước poserun, immutable; method-only review riêng, không runtime approval.
- **OWR:** root điều phối; shoot_sweep_worker85; shoot_sweep_method85 plan-only; fresh runtime reviewer sau freeze, write sets tách.
- **Grid:**47aliases/45logicalrequested rows,19phase+8keys+7midsegments+12near-key+control84; dedupF64requested only,44actualgroups đã readback; collision04/05 giữ logicalweight.
- **Policy/controls:** onecopy patchonce,8curves/64co/122others/original11actions giữ; B0/B1/B2 mỗirow reset, Nativefreshperrow/endpointclampcache; B2allcoords/Muzzle exactB0 bắtbuộc.
- **Kết quả:** max baseline40,157683mm→residual0,355298µm; maxrowRMS0,114898µm(row25), pooledRMS0,108300µm;45rollbackexact/control84exact.
- **Coverage/summary:** actualclocks/collisions/12sides phải ghi; maxrowRMS táchpooledRMS307440logicalpairs/effect, không timeintegral/independentclock estimate/fullcurveproof.
- **Reviewer:** freshshoot_sweep_runtime85 PASS hữuhạn: ownrawdecoder/all180streams,744numeric/5700exactchecks;17oneULP(max6,94e−18)reductiondifferences, ties/digests/controls exact;7ownbackendprobes; parent5reviewreportsbyteexact.
- **Parent:** 5stableJSONbyteexact, cảhai backendexit0; không tính root là reviewer độc lập thứ hai.
- **Bảo toàn:**3577othertrackedfiles gồm plan+grid; tám docs/canvas paths được phép cập nhật, nguồn/model/animation/VFX/runtime nguyên.
- **Canvas:** chỉ append một QAfile,3boards/128assets/200motionnodes, oldnodes/assets/edges/layout/index/jobs nguyên.
- **Kiểm tra:**895tests/78files,lint/format/build/assets đạt; docs0cảnhbáo/native OhMyGameproject-preview-canvas đạt, không CI/art/human/G1 hoặc gameplay/UI playtest mới.
- **File chính:**QA85/Story85/start/plan/CONTEXT/canonicaldoc/sourceindex/canvas/nhật ký; ST82 archive nguyên nội dung.
- **Chặn/tiếp:**catalogcurl7/HTTP000,Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase/uncertainjobretry. Tiếp theo Save As một candidate .blend DRAFT riêng với policy đã giữ nguyên, rồi reopen và kiểm parity trên fixed grid trước export; nguồn gốc giữ nguyên, asset gate/hai phòng trước runtime.; diagnostic/art DRAFT,G1 mở,candidate qua assetgate/hai phòng.

## 2026-12-11: Lượt giờ · ST-22-84 zero-tangent handle counterfactual

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `3a28185`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** thử source-zero-tangent handle policy tại một matched timestamp Shoot5/34 sau83, không sửa source/export.
- **Predeclare:** [plan84](qa/ST-22-84/plan.md) commit `9db491f` trước poserun; method-only review/static preflight riêng, không runtime approval.
- **OWR:** root điều phối; tangent_worker84 triển khai scratch; tangent_method_reviewer84 plan-only; fresh runtime reviewer sau freeze, write sets tách.
- **Static:** 64keyvalues/64frames packedF32 exact, tám curves/mỗi8keys, signs toàn+1;32source4Dtangents đều0, không normalize derivative hoặc fit pose.
- **Can thiệp:** chỉ copied action trong bộ nhớ,8curves/64keys handles FREE theo saved-frame thirds/sourceΔt; co/122othercurves/originalaction nguyên, B0/B1/B2 cùngclock, cleanup/remove ownedcopy.
- **Kết quả:** max vertex40,157683mm→0,279963µm; RMS5,198420mm→0,107796µm; Muzzle residual0,214883µm, B2rollback exact, source-specific onecase chưafullcurve/repair.
- **Controls:** native/B0 fullcoordinate digests/Muzzle exact82, B2 rollback exactB0; source/model/weights/triangles/tool pins; actualF32handles/u_source/u_Bpy giữ.
- **Reviewer:** fresh bounded-runtime PASS, ownallmetrics/digests/selectedcoords/Muzzle/controls exact,177criticalfiles giữ; parent3coreJSON exact/preservation JSONequal(keyorderbyteskhác).
- **Parent:** hai subprocess exit0; report/native/bpy/pins/preservation nguyên byte; không tính parent là reviewer độc lập thứ hai.
- **Bảo toàn:** 3515 other tracked files gồm plan84; tám docs/canvas paths được phép cập nhật, source/model/animation/VFX/runtime nguyên.
- **Canvas:** chỉ append một QA file,3boards/128assets/199motionnodes; oldnodes/assets/edges/layout/index/jobs giữ.
- **Kiểm tra:**895tests/78files,lint/format/build/assets đạt; docs0cảnh báo/native OhMyGame đạt; không CI/art/human/G1 hoặc gameplay/UI playtest mới.
- **File chính:**QA84/Story84/start/plan/CONTEXT/canonicaldoc/sourceindex/canvas/nhật ký; ST81 archive nguyên nội dung.
- **Chặn/tiếp:**catalogcurl7/HTTP000,Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase/uncertainjobretry. fixed Shoot sample/key/segment validation trước Save As candidate; diagnostic/art DRAFT,G1 mở,candidate qua hợp đồng/hai phòng.

## 2026-12-11: Lượt giờ · ST-22-83 joint affine diagnostic

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `938ae68`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** khoanh vùng sai khác theo joint tại một matched timestamp Shoot5/34 sau clock82; chưa sửa curve/export.
- **Predeclare:** [plan83](qa/ST-22-83/plan.md) commit `d5a8477` trước posed measurement; static method review có trước chạy, không runtime approval.
- **OWR:** root điều phối; joint_worker83 triển khai scratch; joint_method_reviewer83 plan-only; fresh runtime reviewer sau freeze, write sets riêng.
- **Phương pháp:** default-reference-normalized AFFINE; fixedK từ native default/Bpy edit-rest, virtual parent cho Pelvis; raw TRS khác basis ghi riêng, không angle/TRS parity.
- **Reference:** default hierarchy không exact inverse-bind; K có scale/shear/translation. Static reconstruction bằng0 do công thức, không chứng minh parity.
- **Kết quả:** 13rows; local linear maxArm.R0,062873/kếForearm.R0,036964, world normalized-origin maxForearm.R10,934641mm; không mixedunit/angles/vertex/causeclaim.
- **Source clue:** current importer CUBICSPLINE bỏ tangent và tạo BEZIER/AUTO handles; pin/hash/call path, chỉ static behavior, chưa chứng minh nguyên nhân hoặc original79pipeline.
- **Reviewer:** fresh runtime PASS finite-with-limits, all13rows + own native/Bpy4joints/reference+pose exact; lower nearzero rank roundoff ghi rõ, không blocker; parent3reviewJSON exact.
- **Parent:** hai subprocess exit0; report/native/bpy/pins/preservation nguyên byte; không tính root là reviewer độc lập thứ hai.
- **Bảo toàn:** 3458 other tracked files gồm plan83; tám docs/canvas paths được phép cập nhật, nguồn/model/GLB/blend/animation/VFX/runtime nguyên.
- **Canvas:** chỉ thêm một QA file, 3 boards/128 assets/198 motion nodes; old nodes/assets/edges/layout/index/jobs giữ.
- **Kiểm tra:** 895 tests/78 files, lint/format/build/assets đạt; docs0cảnh báo/native OhMyGame đạt; không CI/human/G1 claim hoặc gameplay/UI playtest mới.
- **File chính:** QA83/Story83/start/plan/CONTEXT/canonicaldoc/source index/canvas/nhật ký; ST80 archive nguyên nội dung.
- **Chặn/tiếp:** catalog curl7/HTTP000, Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase hoặc gửi lại uncertain jobs. thử tangent-handling counterfactual cho hai CUBIC channels trên scratch trước source repair/export; diagnostic/art DRAFT, G1 mở, candidate qua hợp đồng/hai phòng trước runtime.
