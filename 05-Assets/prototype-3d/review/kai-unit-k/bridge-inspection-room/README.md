# ST-22-76 · Góc kiểm Unit-K · DRAFT

Bản fork riêng của phòng ST-22-75, giữ nguyên source75, helper70, observer71, model/clip/VFX và hai cấu hình bridge 0,12 / 0,08 s. Thêm **bảy góc xem dùng chung cho hai panel** và zoom khoảng cách. Đây là công cụ xem/ghi nhận nháp, chưa duyệt tạo hình, chuyển động, profile, runtime hay G1.

## Build và xem

```sh
node build-review-room.mjs REPO FRESH_EXTERNAL_OUTPUT
node serve-review-room.mjs FRESH_EXTERNAL_OUTPUT/site 4176
```

Dùng Three.js 0.170.0, Vite/Node đã có trong `game/node_modules`, không cài thêm. Builder kiểm 10 input frozen và cả 8 file source75 bằng SHA-256 trước tạo output. Output phải mới, ngoài repo và không qua symlink. `site/` là static có relative assets, `provenance.json`, `inspection-views.json` và Three MIT; `.stage/` chỉ là trung gian. Không tự mở trình duyệt hoặc publish. Bản ordinary URL không có debug API.

## Góc xem và ghi nhận

- **Toàn thân · góc ST75** giữ đúng vị trí `(3.8,2.3,5.8)`, target `(-0.2,0.25,0.5)`, FOV40 và up+Y ở zoom1. Bốn góc Trước+Z, Sau−Z, Bên+X, Bên−X dùng chung tâm bounding box đo từ model; nhãn trục không suy ra bên trái/phải nhân vật.
- **Chi tiết mũ** dùng tâm các vertex có weight Helmet >0,5; **Chi tiết pháo tay** dùng tâm các vertex có weight ForearmR >0,5. Góc pháo nhìn từ ngoài/bên dưới để thấy vỏ và miệng nòng ở frame0. Camera target cố định theo source canonical control70 frame0, không bám riêng từng panel hoặc từng khung. Tư thế khác có thể ra khỏi crop; cận cảnh cố ý cắt thân.
- `inspection-views.json` lưu nguồn phép đo, bounds/region/node world positions và các authored camera position/target. Đo actual deformed vertices của 6 skinned meshes ở canonical Run phase0,12, `advance(0)`; loại VFX mesh khỏi body bounds. Đây không là phép đo contact hoặc duyệt mesh. Script/report đo được bàn giao riêng cùng evidence.
- Zoom **0,75–1,50×**, bước0,05: camera distance được chia cho zoom, vì vậy giá trị lớn đưa camera gần hơn. Target, FOV và up giữ. Zoom lớn có thể cắt hình ngay cả ở góc toàn thân. Đặt lại góc trở về camera75 và zoom1; đổi preset giữ zoom hiện tại.
- Đổi góc/zoom chỉ vẽ lại camera: không gọi session reset/advance, không pause/play timeline, không đổi pose hoặc guide world endpoints. Hai panel dùng đúng cùng camera, thay vì tự fit theo mỗi pose khác nhau. Không có orbit hoặc camera auto-follow.
- Tải JSON là ghi nhận nháp cục bộ `DRAFT_OBSERVATION_NOT_APPROVAL`. Snapshot ghi preset/zoom/anchor policy, fixed target/authored position, camera pose/target/up/FOV/near/far mỗi panel và hash config/code/nguồn. Text note giữ plain text, không gửi mạng, lưu tự động, chọn winner hay ghi phê duyệt.

Timeline30fps/79khung/11kịch bản, guide bật/tắt và mọi semantics từ75 được giữ. Pause xem giữ timeline; pause fixture giữ character nhưng FX chạy; source cue không tự dispatch FX. Guide2m là +Y thực cyan liền/native hổ phách đứt, không range/target/miss/hit.

## Tài nguyên và QA

Hai active/rendered owned character rigs + hai FX mounts = 4 live mixer tổng; đây không là tổng skeleton trong bộ nhớ. Source GLTFs, 4 panel templates có skeleton/material riêng, geometry/texture/clip chia sẻ chỉ đọc, 2 renderer và 12 guide primitive vẫn giữ. Đổi view không tạo phiên hoặc mixer mới; seek/đổi scenario giữ cơ chế dispose cũ. Không claim GPU/GC/full-page shutdown/performance.

URL `?debug=1` bổ sung `reviewRoom.view()`, `chooseView(id)`, `setZoom(value)`, `resetView()`, `framing()` vào API75. Chúng không trả Object3D/mixer sống; `framing()` đọc deformed body/Helmet/ForearmR vertices, trả min/max NDC và số vertex trong frustum để hỗ trợ kiểm hữu hạn. Projection trong frustum không chứng minh mesh không bị che khuất. Source inventory giữ trạng thái pending lúc bàn giao; kết quả self-check/fresh independent review thuộc QA phiên.

Cần người xem art/motion/aim trước quyết định profile. Chưa naturalness, C1/C2, contact/target, gameplay/runtime, performance, điện thoại thật/human/G1. Không gọi provider, tạo asset/job, kiểm balance hoặc mua gói.
