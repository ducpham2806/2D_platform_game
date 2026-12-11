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

## 2026-12-11: Lượt giờ · ST-22-82 native clock substitution

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `ca801ef`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** kiểm riêng clock substitution tại witness Shoot 5/34 của ST81 trước sửa curve/export; không mở rộng grid hay đặt quality threshold.
- **Predeclare:** [plan82](qa/ST-22-82/plan.md) commit `2c1e477` trước implementation/measurement; giữ nguyên byte.
- **OWR:** root điều phối; `clock_worker82` đo scratch riêng; fresh reviewer sau freeze, không tính parent là reviewer độc lập thứ hai.
- **Đã làm/kết quả:** packet9file/30.584byte; requested/actual lệch1,169ns, native response max7,145nm, remaining40,157683mm; baseline mới khớp ST81, chưa cô lập nguyên nhân.
- **Bằng chứng:** fresh Bpy actual frame/fps, native hai clock, đủ 6832 ordinal vertices và Muzzle origin; baseline digests phải khớp ST81.
- **Phạm vi:** một native-clock counterfactual; chưa phân rã importer/curve/FP/backend hoặc tổng quát hóa full curve/clock error bound.
- **Reviewer:** fresh reviewer PASS, 6832×3 reductions/0ULP + own native10points/two clocks; 0 open findings; parent vendored audit.json nguyên byte.
- **Parent:** hai subprocess exit0; summary/pins/preservation nguyên byte trong cùng môi trường.
- **Bảo toàn:** 3413 old tracked files được ghim, gồm plan82; tám đường dẫn docs/canvas được phép cập nhật; nguồn model/GLB/blend/animation/VFX/runtime nguyên.
- **Canvas:** chỉ thêm một QA file node, 3 boards/128 assets/197 motion nodes; old nodes/edges/layout/index/jobs giữ.
- **Kiểm tra:** 895 tests/78 files, lint/format/build/assets đạt; docs0cảnh báo/native OhMyGame đạt. Không gameplay/UI thay đổi cần playtest mới, không khẳng định CI.
- **File chính:** QA82/Story82/start/plan/CONTEXT/canonicaldoc/source index/canvas/nhật ký; ST79 chuyển archive nguyên nội dung.
- **Chặn:** catalog local curl7/HTTP000; Tripo login/credit/jobs chưa xác minh. Không activation/generation/refill/purchase hoặc gửi lại uncertain jobs.
- **Tiếp:** đối chiếu local TRS theo joint/channel tại cùng timestamp trước sửa curve/export; diagnostic/model/art vẫn DRAFT, human/G1 chưa duyệt; candidate qua hợp đồng asset/hai phòng trước runtime.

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
