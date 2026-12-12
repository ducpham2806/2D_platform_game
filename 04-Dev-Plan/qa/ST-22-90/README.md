# ST-22-90 · Read-only Kai animation export preflight

Đã thêm công cụ dùng trước khi bàn giao GLB mới: kiểm dữ liệu hoạt ảnh, cảnh báo CUBICSPLINE rotation adjacent key dot âm và tùy chọn đủ tên clip Kai. **Không sửa GLB hoặc duyệt full Kai/art/runtime/G1.** [Plan8180464](plan.md) · [Story90](../../stories/ST-22-90-unit-k-animation-export-preflight.md) · [Cách dùng/policy](../../../05-Assets/prototype-3d/review/kai-unit-k/export-animation-policy/README.md).

## Công cụ và phạm vi

Trong `game/`: `npm run assets:animation-check -- FILE.glb [--require-kai-clips]`; chạy `npm run assets:animation-test` để kiểm fixtures. CLI [asset-animation-check.mjs](../../../game/scripts/asset-animation-check.mjs), [lib](../../../game/scripts/asset-animation-check-lib.mjs), [tests](../../../game/scripts/asset-animation-check.test.mjs). JSON lên stdout, exit0=PASS hẹp/1=NEEDS_WORK/2=NOT_VERIFIED; không --out, writes hoặc auto-fix. [Game README](../../../game/README.md) có hướng dẫn; không dependency/lockfile/engine/CI change.

Reuse protected asset-check-lib parser embedded/uncompressed GLB2/bounds/stride/finite/sparse-extension rejection. Kiểm clip names unique, refs/node/property target không trùng, time FLOAT SCALAR không normalized/không âm/tăng nghiêm ngặt, output FLOAT shape/count đúng translation/scale VEC3 hoặc rotation VEC4, CUBIC3×keys. Morph weights/unsupported paths chưa hỗ trợ và bị báo lỗi. Quaternion value key phải khác0; norm-squared deviation chỉ báo số, không tolerance/normalize hoặc unit-norm/Khronos acceptance.

CUBIC rotation chỉ lấy **middle value** trong triplet in/value/out; báo strict dot<0 giữa value keys, gồm clip/node/channel/sampler/keys/time/raw/normalized dot witness. Tangent signs/signed zero và LINEAR/STEP antipodal keys không bị coi là CUBIC sign finding. Đây là chính sách thận trọng yêu cầu review; glTF không cấm negative adjacent dots và không phải mọi trường hợp đều pose lỗi. Không flip/fit/resample/repair.

Optional `--require-kai-clips` đọc chỉ7tên từ manifest Kai hiện có, cho clip phụ. Missing names, policy findings, data errors và scanComplete tách riêng. `fullKaiRuntimeContract=NOT_VERIFIED` luôn rõ: không kiểm rig/socket/axis/material/deformation/controller/VFX, fullcurve/C1/pose/aim/contact/PBR/performance/art/human/G1. Existing5GLB gate vẫn riêng và không tự nối preflight này vào CI.

## Kết quả thật đã xác minh

| Case | Clip / rotation / CUBIC channels | Kết quả/exit |
| --- | --- | --- |
| [ST88 sign](cases/bad88-sign.json) |1/13/2 |NEEDS_WORK/1: Arm.R keys0/1 và6/7 |
| [ST89 sign](cases/fixed89-sign.json) |1/13/2 |PASS/0 hẹp |
| [ST89 Kai names](cases/fixed89-kai.json) |1/13/2 |NEEDS_WORK/1: thiếu Idle,Run,Jump,Fall,Land,Dash |
| [Original11 Kai names](cases/original11-kai.json) |11/143/29 |PASS/0 hẹp |
| [Shipped Kai](cases/shipped-kai.json) |7/77/0 |PASS/0 hẹp |

[Parent reproduction](parent-reproduction.json): hai fresh CLI passes/five real cases, sáu JSON (năm report+commands) byte-identical, input hashes không đổi. [Runner](run-cases.py) dùng repo path của môi trường này và nhận một output dir external mới; CLI chính hỗ trợ path/cwd khác và được test. Không import Blender/Three/WebGL/network/provider trong công cụ, không cần renderer/playtest cho thay đổi CLI này. Không ảnh hay model mới; historical actual89 images giữ nguyên.

15Node tests đạt: đúng key tuple/tangent/LINEAR/STEP/signedzero/singlekey/stride offsets; bad count/type/normalization/time/refs/duplicate targets/names/zero quaternion/nonfinite/sparse/unsupported path; required-name subset; real88/89 và actual manifest; CLI stdout/exit/cwd/no writes. Existing17asset tests và895game tests/78files đạt. format/docs0cảnhbáo/native OhMyGame project-preview-canvas cuối đều đạt.

## OWR, lỗi setup và bảo toàn

Root serial method→implementation→self-QA theo Game Studio router, không là reviewer độc lập. Workspace-agent credit chưa có bằng chứng phục hồi; [blocker](review-blocker.json) ghi **independent review89/90 NOT_VERIFIED**, không retry/thay agent/refill/purchase hoặc hồi tố duyệt frozen89. [Self-review](self-review.md) nêu giới hạn. Code policy không đổi sau real-case observations.

History giữ initial test launch sai cwd (test file chưa có ở đường dẫn đó) và initial canvas check trước khi QAREADME tồn tại. Sửa vị trí test file và hoàn tất README; final tests/native check phải đạt trước freeze. Không asset/source repair vì hai lỗi setup này. [Check commands](check-commands.json) phân biệt initial failure/final exit; không giấu chúng dưới “tất cả đã pass”.

3948othertrackedpaths gồm immutableplan90 được giữ; allowed old docs/canvas + npm scripts/gameREADME có diff hẹp. All old source/candidate/QA88/89/productionGLB/manifest/lock/runtime/VFX nguyên. Canvas append2file refs (QA/policy),3boards/128assets/209nodes, oldnodes/assets/jobs/index/edges/layout/viewport giữ. Nhật ký3mục/archive ST87 nguyên, start60lines/CONTEXT budget giữ. [Code pins](code-pins.json), [integration audit](integration-audit.json), [manifest](manifest.json) đóng băng evidence. Synthetic test fixtures chỉ ở memory/tmp và được dọn;0newprojectmodel/media/export/sourceSave/providergeneration.

OhMyGame native validators dùng pinned WhiteTowerAI/ohmygame beta.5.12/ae465347…; catalog/provider login/credit/jobs NOT_VERIFIED, không activation/generation/uncertain retry/refill/mua gói. Không CI/newgameplay/UI/visual playtest hoặc art/G1 approval. Model/art DRAFT,0human/art approvals/G1 OPEN.

Tiếp: review độc lập frozen89 và preflight khi có credit; predeclare full Kai bundle/export sign policy riêng, rồi full asset contract/hai phòng/art/G1 trước runtime.
