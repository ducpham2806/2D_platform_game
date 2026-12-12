# Kiểm trước khi xuất hoạt ảnh Kai · ST-22-90

Công cụ chỉ đọc GLB, dùng được trước khi bàn giao một export mới. Đây là quy tắc kiểm kỹ thuật để yêu cầu review, chưa duyệt bộ Kai hoàn chỉnh hoặc G1. Không sửa key, flip dấu, normalize, xuất Blender hay tạo asset/provider job.

Từ `game/`:

```sh
npm run assets:animation-check -- ../05-Assets/prototype-3d/review/kai-unit-k/shoot-sign-continuity-study/Unit-K-Shoot-SignContinuity-draft.glb
npm run assets:animation-check -- /path/to/new-full-kai.glb --require-kai-clips
npm run assets:animation-test
```

CLI chỉ ghi JSON lên stdout. Muốn lưu báo cáo, chuyển stdout sang một file báo cáo riêng; không chuyển vào đường dẫn GLB. Không có tùy chọn `--out`. Chạy trực tiếp `node scripts/asset-animation-check.mjs FILE.glb [--require-kai-clips]` để stdout không có banner npm. Exit0=PASS trong phạm vi hẹp;1=NEEDS_WORK (data/policy/names);2=NOT_VERIFIED (usage/read/manifest).

## Quy tắc và phạm vi

- Dùng parser GLB2 embedded/uncompressed có sẵn: bounds, alignment/stride, finite floats, không sparse/unsupported extensions/external buffers.
- Clip phải có tên không trùng, sampler/channel/node refs hợp lệ, time FLOAT SCALAR không normalized, không âm và tăng nghiêm ngặt. LINEAR/STEP/CUBICSPLINE được hỗ trợ.
- Output FLOAT không normalized: translation/scale VEC3, rotation VEC4; count đúng số key hoặc3×keys ở CUBIC. Không duplicate target node/property trong một clip. Morph weights chưa hỗ trợ và bị báo lỗi trong phạm vi này.
- Quaternion value key phải khác0. Norm-squared deviation được báo số, không đặt tolerance hoặc tự normalize; PASS không xác minh unit norm theo Khronos.
- Chỉ với CUBICSPLINE rotation, lấy **value ở giữa** mỗi triplet in/value/out và báo adjacent dot<0, không epsilon. Witness gồm clip/node/channel/sampler/keys/time/raw dot/normalized dot. Dấu tangent hoặc signed-zero không dùng làm bằng chứng đổi dấu key. LINEAR/STEP antipodal keys không bị báo theo quy tắc CUBIC này.
- Negative dot là chính sách thận trọng để yêu cầu review, không phải điều glTF cấm, không luôn là pose sai và không cho phép tự sửa. Đòn cố ý quay cung dài cần review riêng.

`--require-kai-clips` đọc **chỉ tên clip** từ `05-Assets/prototype-3d/manifest.json` hiện có: Idle,Run,Jump,Fall,Land,Dash,Shoot. Cho phép clip phụ. `missingRequiredClips`, `findings`, `errors`, `scanComplete` tách riêng; `fullKaiRuntimeContract=NOT_VERIFIED` luôn được ghi. Đủ tên không kiểm rig13bones của Unit-K, Muzzle/axis, material/weight/deformation, timing/controller/VFX hay art. Existing5GLB production gate vẫn giữ riêng; CI không tự chạy preflight này.

## Kết quả đã xác minh

| Nguồn | Chế độ | Kết quả |
| --- | --- | --- |
| ST88 b097c109… | sign | NEEDS_WORK: Arm.R keys0/1 và6/7 |
| ST89 6134a5ea… | sign | PASS hẹp, không đổi asset |
| ST89 6134a5ea… | Kai names | NEEDS_WORK: thiếu6clip ngoài Shoot |
| Original Unit-K c036e1cf…/11clips | Kai names + sign | PASS hẹp |
| Shipped Kai/7clips | Kai names + sign | PASS hẹp |

15Node tests kiểm data lỗi, tangent/value phân biệt, LINEAR/STEP, signed zero, accessor offsets/strides, required names và CLI cwd/exit/không ghi file. Hai lượt thật cho sáu JSON byte-identical, input hashes giữ nguyên. [QA90](../../../../../04-Dev-Plan/qa/ST-22-90/README.md) có receipts và code pins. Root authored/self-QA theo OWR serial; independent review NOT_VERIFIED do workspace-agent credit, không retry/thay agent/refill/purchase.

Không fullcurve/C1/pose/aim/contact/PBR/performance/Khronos/art/human/G1 acceptance hoặc review độc lập frozen89. Không ảnh/asset mới; dùng lịch sử actual89 giữ nguyên. Tiếp: review frozen89/preflight khi có credit và predeclare full Kai bundle/export sign policy riêng, rồi asset contract/hai phòng/art/G1 trước runtime. Model/art DRAFT,0human/art approvals,G1 OPEN.
