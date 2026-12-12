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

## 2026-12-12: Lượt giờ · ST-22-90 animation export preflight

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `4988f5b`; Git sạch/fetch0:0/root-only; plan `8180464` trước implementation, PR18 DRAFT.
- **Mục tiêu/OWR:** công cụ kiểm export chỉ đọc; serial root method/implementation/self-QA. Independent review89/90 NOT_VERIFIED do agent credit, không retry/thay agent/refill/purchase.
- **Đã làm:** CLI `assets:animation-check FILE [--require-kai-clips]`, lib/test và npm commands; stdout JSON/exit0/1/2, không --out hoặc sửa asset.
- **Data/policy:** reused protected GLB parser; shape/count/type/time/refs/duplicate bindings/nonzero keys. Chỉ CUBIC rotation middle values dot<0 được báo; không nhầm tangent/signed-zero/LINEAR/STEP, không auto-normalize/repair.
- **Tên clip:** optional đọc7Kai names từ manifest, cho clip phụ; norm deviation báo số/không tolerance. PASS hẹp không là full rig/socket/Khronos/quality contract.
- **Regression thật:** ST88→2Arm.R findings; ST89 sign PASS nhưng thiếu6clip khi yêu cầu Kai names; original11/shippedKai PASS hẹp, không hồi tố art/parity approval.
- **Tái lập:**2freshCLI passes/5realcases/6JSON byteexact, input hash nguyên;15Node tests mới và existing asset tests đạt. Root không là reviewer độc lập.
- **Lỗi setup:**lần tạo/launch test đầu sai cwd/testfile chưa có; initialcanvas check trước QAREADME tồn tại. Sửa đường dẫn/hoàn tất README, final15tests/nativecheck đạt; logs giữ, không product/source asset mutation.
- **Bảo toàn:**3948othertrackedpaths gồm immutableplan, oldQA89/candidate/source/productionGLB/manifest/lock/runtime/VFX giữ;0export/sourceSave/provider generation.
- **Canvas:**append2QA/policy refs,3boards/128assets/209motionnodes; oldnodes/assets/jobs/index/edges/layout giữ, ST87 archive nguyên nội dung.
- **Kiểm tra:**895tests/78files,15animation tests,existingasset tests,lint/build/5GLBgate đạt; format/docs0cảnhbáo/native OhMyGame project-preview-canvas cuối đều đạt; không CI/newgameplay/UI/visual playtest/G1 acceptance.
- **File chính:**3scripts/package/README/policy/QA90/Story90/start/plan/CONTEXT/canonical/sourceindex/canvas/nhật ký; không dependency hoặc engine upgrade.
- **Chặn:**agent credit; localmodelcatalog/provider login/credit/jobs NOT_VERIFIED, không activation/uncertain retry/refill/mua gói. Model/art DRAFT,0human approvals/G1 mở.
- **Tiếp:**review độc lập frozen89/preflight khi có credit; predeclare full Kai bundle/export sign policy riêng, rồi full asset contract/hai phòng/art/G1 trước runtime.

## 2026-12-12: Lượt giờ · ST-22-89 Shoot sign-only counterfactual

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `be2e7d9`; Git sạch/fetch0:0/root-only; plan `8d5d068` trước asset write, PR18 DRAFT.
- **OWR:** serial root method/implementation/self-QA theo router; independent review NOT_VERIFIED vì credit chưa có bằng chứng phục hồi. Không retry/thay agent/refill/purchase.
- **Đã làm:** một GLB copy6134a5ea…/446136bytes từ frozen88, chỉ72byte sign-bit XOR0x80 ở Arm.R CUBICSPLINE keys1..6/all in-value-out tuples; zero tangents giữ numerical0.
- **Bảo toàn byte:** JSON/header/length/keytimes/otherchannels/mesh/rig/material/skin/weights/ID dữ liệu nguyên; không normalize/resample/fitting/retime/export/SaveAs/overwrite nguồn.
- **Kiểm hữu hạn:**45logicalrows/44actualclocks,314775pairs/variant; source86B1 và baseline88 full numeric rows/summary exact, collision04/05 giữ.
- **Kết quả:**vertex max1,341719566m→0,357465604µm; max-rowRMS0,107250949µm (row22), pooledRMS0,091079628µm; Muzzle max1,261706748m→0,330754832µm.
- **Diễn giải:**controlled sign contribution ở r170/grid này; chưa exporter historical root mechanism/fullcurve/C1/target aim/contact/PBR/performance hoặc production quality proof.
- **Tái lập:**creator CLI thành công, hai readonly runs/10JSON byteexact,9exact creator/lifecycle khác đúng1write→0;0failedcalls/0export/sourceSaves,90freshnative rigs/run.
- **Ảnh:**hai actual r170/installed Chromium tại baseline worst row03 và explicit84clock; root technical observations DRAFT, chưa human/art approval hoặc worst counter row22 capture.
- **Nguồn/Git:**3881othertrackedpaths gồm immutableplan giữ; candidate/old QA88/assets/animation/VFX/runtime nguyên; asset mới Shoot-only/debugID DRAFT,0human/art approvals/G1 mở.
- **Canvas:**append2file refs/3boards/128assets/207motionnodes;oldnodes/assets/jobs/index/edges/layout giữ;ST86 archive nguyên nội dung.
- **Kiểm tra:**895tests/78files,lint/build/original5GLBgate đạt; format/docs0cảnhbáo/native OhMyGame project-preview-canvas đạt; không CI/gameplay playtest mới/G1 acceptance.
- **File chính:**QA89/Story89/sign-only GLB/provenance/start/plan/CONTEXT/canonical/sourceindex/canvas/nhật ký. Không sửa artifact88 hoặc ghi đè lịch sử NEEDS WORK.
- **Chặn/tiếp:**review độc lập do agent credit; provider login/credit/jobs NOT_VERIFIED, không generation/uncertain retry/mua gói. Review frozen89/chốt export sign policy/fullKai bundle riêng, asset contract/hai phòng/art/G1 trước runtime.

## 2026-12-12: Lượt giờ · ST-22-88 Shoot GLB diagnostic

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `35b4adb`; Git sạch/fetch0:0, root-only; plan `0ac0fab` trước export, PR18 DRAFT.
- **Mục tiêu/OWR:** một GLB Shoot-only chẩn đoán riêng; serial method/implementation/self-QA trong root. Independent review NOT_VERIFIED vì workspace-agent credit, không retry/thay agent/refill/purchase.
- **Đã làm:** probe memory-only vertex ID6832/triangles3626 và rollback; một actual export446136bytes/SHA b097c109…, không SaveAs/overwrite nguồn.
- **Cấu trúc đạt:**6995 exported corners phủ đủ6832 IDs,3626triangles/13joints/6materials/weights exact; 37STEP+2CUBICSPLINE, chỉ Shoot.
- **Parity NEEDS WORK:**45logicalrows/44actualclocks, vertex max1,341719566m (row03), max-row RMS0,182725874m (row40), pooledRMS0,047395418m/314775pairs; Muzzle max1,261706748m.
- **Bảo toàn:**45source Bpy rows/clocks/Muzzle exact86; full authoring/12actions/IDs/refs cleanup đạt;3793oldtrackedpaths giữ, nguồn/runtime không đổi.
- **Tái lập:**hai root readonly runs/5JSON trùng byte, creator metric report exact; tự kiểm không là review độc lập. Hai ảnh actual r170/Chromium chỉ technical visibility.
- **Lỗi harness:**hai readonly calls lỗi settings NameError sau cleanup; sửa report init và thêm selection readback assertion. Creator code/raw receipts giữ nguyên, không claim full creator rerun/selection assertion hồi tố.
- **Quan sát:**Arm.R raw quaternion adjacent dots âm ở segments0/6, tangents vẫn0; chưa cô lập nguyên nhân. Không flip/normalize/tune flags/re-export.
- **Artifact:**cách ly DRAFT NEEDS WORK trong shoot-glb-roundtrip-study; không fullKai/runtime/art acceptance,0human approvals/G1 mở.
- **Canvas:**chỉ append2file refs,3boards/128assets/205motionnodes; oldnodes/assets/jobs/index/edges/layout giữ; ST85 archive nguyên nội dung.
- **Kiểm tra:**895tests/78files,lint/build/original5GLBgate đạt; format/docs0cảnhbáo/native OhMyGame project-preview-canvas đạt. Không CI/gameplay playtest mới/human/art/G1 acceptance.
- **File chính:**QA88/Story88/GLB diagnostic/provenance/start/plan/CONTEXT/canonical/sourceindex/canvas/nhật ký.
- **Chặn/tiếp:**agent credit; provider login/credit/jobs NOT_VERIFIED, không generation/uncertain retry/mua gói. Predeclare sign-continuity counterfactual trên bản sao frozen b097c109…; review độc lập/full asset contract/hai phòng trước runtime.
