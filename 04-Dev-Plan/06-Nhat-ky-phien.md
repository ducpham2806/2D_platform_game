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

## 2026-12-12 · ST-22-92 · Đo giữa các khóa của Unit-K

- Bắt đầu từ nhánh sạch `feat/ohmygame-studio-integration` tại `8f39ecb`. Chốt [kế hoạch](qa/ST-22-92/plan.md) ở `4b0010f`.
- Đo 25 mẫu mới trong năm khoảng đổi dấu của Jump, Land và Pose_Check. Dùng hai GLB ST91 nguyên trạng, không xuất lại.
- [Kết quả](qa/ST-22-92/README.md) cho thấy sai số đỉnh lớn nhất trên tập mới giảm từ 1,735 m xuống 13,76 mm. Mức 0,581 µm chỉ đúng với tập cũ.
- Hai lượt Blender và Three r170 cho JSON giống từng byte. Cảnh báo enum hiển thị của Blender vẫn còn. Không đổi runtime hay VFX.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB hiện hành và OhMyGame project, preview, canvas.
- OWR tuần tự, tự kiểm tra. Review độc lập chờ xác nhận credit. Catalog cổng 43110 không kết nối được. Không gửi job hoặc mua gói.
- Hai GLB vẫn là bản nháp. Chưa duyệt art, hợp đồng runtime hay G1.
- Tiếp theo so góc quay cục bộ Thigh.R và khớp cha của Jump quanh khóa 11–12, ưu tiên thời điểm 95,75 ms.

## 2026-12-12: Lượt giờ · ST-22-91 full action bundle study

- Nhánh `feat/ohmygame-studio-integration` bắt đầu sạch tại `5121bd4`. Kế hoạch `f39dd86` được chốt trước khi xuất. PR #18 vẫn là bản nháp.
- Em kiểm tra bộ lọc trong bộ nhớ, giữ 11 bản sao và loại 12 action nguồn. Dữ liệu trở về trạng thái ban đầu sau khi dọn.
- Blender xuất một GLB đủ 11 clip, dùng Shoot ZeroTangent. Em tạo thêm một bản thử đổi dấu quaternion. Không lưu lại nguồn hoặc xuất lần hai.
- Hai bản giữ 6.995 đỉnh xuất tương ứng 6.832 ID nguồn, 3.626 tam giác, 13 khớp và 6 vật liệu. Bản thử đổi 2.520 bit dấu trên 210 khóa của 4 kênh.
- Trên 75 dòng ở 74 thời điểm phân theo clip, sai số đỉnh lớn nhất giảm từ 1,342 m xuống 0,581 µm. Sai số vị trí Muzzle lớn nhất của bản thử là 0,630 µm.
- Shoot có 45 dòng. Mỗi clip khác chỉ đo đầu, giữa và cuối. Năm khoảng đổi dấu trong Jump, Land và Pose_Check chưa được đo bên trong.
- Hai lượt chỉ đọc khớp 10 báo cáo. Ba ảnh Three r170 cho thấy tư thế Shoot, Run và Land. Cả hai GLB vẫn là bản nháp.
- Canvas thêm 2 tham chiếu, tổng cộng 211 nút trên 3 bảng và 128 asset. Giữ nguyên runtime, VFX, nguồn và 3.995 tệp được bảo vệ. Đã lưu trữ nguyên mục ST-22-88.
- Đạt 895 kiểm thử game, 15 kiểm thử animation, 17 kiểm thử asset, lint, format, build, kiểm tra 5 GLB hiện hành, tài liệu và bộ kiểm tra OhMyGame.
- OWR thực hiện tuần tự và tự kiểm tra. Review độc lập ST-22-89 đến 91 còn chờ xác nhận credit. Catalog cục bộ không kết nối được. Không gửi job hay mua gói.
- [Hồ sơ QA](qa/ST-22-91/README.md) và [hai GLB nháp](../05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study/README.md) lưu kết quả và giới hạn.
- Tiếp theo, chốt mẫu giữa và sát biên cho năm khoảng còn thiếu, rồi đo chỉ đọc. Còn phải kiểm rig, socket, controller, VFX, hai phòng, art và G1 trước khi tích hợp.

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
