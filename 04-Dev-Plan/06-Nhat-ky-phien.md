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

## 2026-12-11: Lượt giờ · ST-22-86 persisted Shoot candidate

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `b80c65a`; Git sạch/fetch0:0, root-only trước phân công; PR18 DRAFT.
- **Mục tiêu:** Save As một .blend DRAFT riêng bằng policy84/85, fresh reopen/fixed-grid parity trước export.
- **OWR:** root; candidate_worker86 external-only; candidate_method86 method-only; fresh reviewer sau freeze, write sets tách.
- **Predeclare:** plan commit `57f8705`/method-only READY_WITH_REQUIREMENTS trước build; source GLB/blend và QA85/grid giữ nguyên.
- **Candidate:** original11actions nguyên + một action `Unit-K.Shoot.ZeroTangent.DRAFT` fakeuser, không assignment/NLAref; saved reference frame0/noactiveaction/NLAmuted.
- **Policy:** giữ nguyên8curves/64handles FREE, co/122others/metadata nguyên; không fitting/retime/normalize/GLBexport/runtime promotion.
- **Kết quả:** onecandidate SaveAs3.942.552bytes/SHA8dc90067…, freshreadonly135Bpy/45native states exact85/45rows/44clocks;12actions/source-minus-new inventory/fakeuser/metadata/45rollback exact; chưa export/art/G1.
- **Review/tái lập:** freshcandidate_reviewer86 PASS boundedsource-minus-new/7ownbackendprobes/180rawstreams;744numeric/5767exactchecks,17oneULP(max6,94e−18)reductions; parent5Worker+5ReviewerJSONbyteexact; finalfullcreateCLI vẫnNOT_VERIFIED; root không là independent reviewer thứhai.
- **Bảo toàn:** 3657othertrackedfiles gồm immutableplan; source/model/runtime cũ không đổi; candidate là bản sao DRAFT riêng.
- **Canvas:** chỉ append2file references(candidate+QA), không sửa oldnodes/assets/jobs/index/edges/layout/viewport.
- **Kiểm tra:**895tests/78files,lint/build/assets đạt; format/docs0warnings/nativeOhMyGameproject-preview-canvas đạt; không CI/art/human/G1 hoặc gameplay/UI playtest mới.
- **File chính:**QA86/Story86/candidatefolder/start/plan/CONTEXT/canonicaldoc/sourceindex/canvas/nhật ký; ST83archive nguyên nội dung.
- **Chặn:**catalogcurl7/HTTP000,Tripo login/credit/jobs NOT_VERIFIED; không activation/generation/uncertainjobretry/refill/purchase.
- **Tiếp:** Tiếp theo chốt clip mapping và export GLB nháp riêng, kiểm roundtrip/asset contract/hai phòng trước runtime.; candidate/model/art DRAFT,0human/artapprovals,G1 mở; export/hai phòng/assetcontract trước runtime.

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
