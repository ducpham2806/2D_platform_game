# Unit-K · Shoot zero-tangent candidate · DRAFT

Đây là bản Save As riêng từ DCC handoff, phục vụ tiếp tục chỉnh animation trong Blender. Nguồn GLB, .blend gốc, mesh/rig/material/NLA và11 action gốc được giữ. Candidate thêm một action **`Unit-K.Shoot.ZeroTangent.DRAFT`** theo policy source-zero-tangent đã kiểm ở ST84/85. File này chưa được export thành GLB hoặc tích hợp vào game; model/art vẫn DRAFT,0human/art approvals,G1 mở.

## Mở và kiểm

Dùng Blender4.3.2 cho môi trường đã kiểm. File mở ở frame0, không active action,11NLAtracks muted và basis reference như nguồn; đây không phải chứng nhận neutral/T-pose/Idle/bind pose. Action mới có fake user để tồn tại sau save/reload, chưa được gắn vào object hoặc NLA strip.

Để xem clip trên bản làm việc, chọn `Unit-K Rig`, mở Dope Sheet → Action Editor và chọn `Unit-K.Shoot.ZeroTangent.DRAFT`. Giữ NLA muted, action influence1/REPLACE. Scene24fps: direct-action frame=source seconds×24, không dùng offset1 của các imported NLA strips. Giữ bản frozen này; Save As tên khác trước khi chỉnh tiếp.

Policy chỉ đổi handles của8scalar quaternion curves Arm.R/Forearm.R,64keys: FREE, saved-frame thirdsX/ownkeyY. Key co/BEZIER/122othercurves, custom extras và11action gốc giữ. Nguồn có32zero4D tangents; đây không phải quy tắc cho tangent khác0.

## Provenance và bằng chứng

- [Nguồn GLB](../land-plant-study/Unit-K-Land-Plant-draft.glb), [DCC source](../dcc-review-handoff/Unit-K-DCC-review-draft.blend) và guide/metadata lịch sử bên trong file vẫn giữ nguyên. Sidecar [provenance.json](provenance.json) chỉ nguồn/hash/task; [manifest.json](manifest.json)/SHA256SUMS xác định đúng artifact frozen.
- [QA86](../../../../../04-Dev-Plan/qa/ST-22-86/README.md) ghi build/fresh separate reopen, inventory có giới hạn, fixed-grid parity45logicalrows/44actualclocks, review độc lập và tái lập trên chính file frozen này. Xem QA để biết kết quả kiểm cụ thể; gói asset không tự là art/G1 approval.
- [Worker CLI](../../../../../04-Dev-Plan/qa/ST-22-86/worker/README.md) cung cấp readonly inspection. Rebuild .blend không được hứa trùng byte; kiểm reproduction dùng cùng SHA frozen. Full point arrays/canonical snapshots chỉ nằm ngoài repo.

Không fullcurve/C1/generalnonzero/isolatedchannel/historicalimporter cause, GLBroundtrip/contact/aim/PBR/neutral/performance/runtime/human acceptance. Chỉ Muzzle origin trong phép đo, không đủ để duyệt hướng ngắm hoặc VFX. Bước sau cần chốt clip mapping/export GLB nháp riêng và kiểm roundtrip/asset contract/hai phòng trước runtime.
