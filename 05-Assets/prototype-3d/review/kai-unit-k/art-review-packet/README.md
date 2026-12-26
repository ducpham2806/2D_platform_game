# ST-22-77 · Gói ghi nhận tạo hình Unit-K · DRAFT

Gói bằng chứng và câu hỏi dùng các góc ST-22-76 đã có để thực hiện bước review art đang chờ. **Không tạo viewer mới, sửa model/material/rig/clip/VFX hoặc đưa asset vào runtime.** Mọi nhận xét do AI Worker ghi, chưa phải phản hồi người duyệt hoặc nghiệm thu art/human/G1.

Bắt đầu ở [8 ghi nhận có nguồn](findings.md) hoặc [JSON cấu trúc](findings.json): 6 ghi nhận nháp và 2 phần chưa xác minh (bàn tay/tỉ lệ trong pose trung tính). Không có điểm số, winner, yêu cầu chỉnh mesh tự động hoặc phê duyệt. Model/motion/VFX và PR vẫn DRAFT, G1 còn mở.

## Bằng chứng nhìn thấy

[Concept chính đã chọn](../concept/Kai-Unit-K-concept-review.png) gồm hai toàn thân và hai ô cận mũ/pháo. [Trước](../ohmygame-inputs/views/Unit-K-front.png), [trái](../ohmygame-inputs/views/Unit-K-left.png), [sau](../ohmygame-inputs/views/Unit-K-back.png), [phải](../ohmygame-inputs/views/Unit-K-right.png) là ảnh sinh phụ trợ; không chứng minh một mesh có cấu trúc hoặc tỉ lệ bất biến. Target lấy từ tài liệu sản xuất tại nền `ff92f5219bb42062430d76031bb73011802044d6`: giáp sứ trắng/petrol, visor cyan, vai trái lớn, pháo tay phải, bàn tay trái và thân gọn.

| Capture thực                           | Tình huống                                                     |
| -------------------------------------- | -------------------------------------------------------------- |
| [Trước +Z](captures/front-z-plus.png)  | Toàn thân Run, cùng frame0                                     |
| [Sau −Z](captures/back-z-minus.png)    | Ánh sáng nguồn giữ nguyên nên mặt sau tối hơn                  |
| [Bên +X](captures/side-x-plus.png)     | Nhãn trục theo room, không đổi tên thành góc trái/phải concept |
| [Bên −X](captures/side-x-minus.png)    | Cùng camera/pose/zoom cho hai panel                            |
| [Cận mũ](captures/helmet-detail.png)   | Cắt thân có chủ đích, thấy visor/mảng mũ                       |
| [Cận pháo](captures/cannon-detail.png) | Từ ngoài/bên dưới, thấy vỏ/khe/miệng nòng                      |

Sáu ảnh gốc chụp Chromium, PC1280×800 CSS, deviceScaleFactor1, toàn trang. Zoom1, guide ẩn, manualfixture frame0; source Run phase0,12 s, **không phải neutral/T-pose**. FX chưa phát. Cả hai variant dùng cùng raw pose ở frame0 nên ảnh này không đánh giá bridge motion/aim hoặc chọn profile. Không ghép, crop, chỉnh màu hoặc vẽ lại ảnh. Không so silhouette IoU, tỉ lệ pixel hoặc palette hex giữa concept và ảnh có pose/ánh sáng/phối cảnh khác.

[Capture report](capture-report.json) ghi preset/target/camera/viewport, clock/action/resource, SHA pose/receipt và PNG; pose từng panel khớp exact snapshot76 frame0 đã ghim. Chỉ 4 live mixers/2 active rendered rigs; source/templates/renderers/guides giữ theo hợp đồng room76, không claim GPU/GC/performance hoặc tổng skeleton trong bộ nhớ. Normal URL không có debug API. Capturer không ghi port/time/output path ngẫu nhiên vào report.

## Inventory file, không là duyệt asset

[GLB inventory](glb-inventory.json) đọc JSON và Float32 time accessors từ binary GLB gốc, rồi nạp GLTFLoader hiện có để ghi đúng đơn vị: 1 raw glTF mesh / 6 primitives → 6 SkinnedMeshes, 6.832 position vertices theo primitives, 3.626 triangles; 13 skin joints. Có **11 clip tổng**, trong đó chứa đúng bảy tên runtime hiện yêu cầu: Idle/Run/Jump/Fall/Land/Dash/Shoot; bốn clip phụ không bị bỏ qua. Mỗi clip có39 channels. Membership không kiểm chất lượng hoạt ảnh, root drift, contact, skin hoặc asset gate.

`Muzzle` có raw parent `Forearm.R`, loader sanitize thành `ForearmR`; local+Y được dẫn từ observer71, không đổi quy tắc nhập runtime +Z/+Y. Inventory ghi 6 material records và 0 textures/images dưới dạng fact file; tên/material factors không thay bằng chứng palette/PBR. Số bone không xác minh số ngón hay articulation bàn tay.

## Tái lập bằng dependency đã có

```sh
node run-capture.mjs REPO FRESH_EXTERNAL_OUTPUT
node read-glb-inventory.mjs REPO FRESH_EXTERNAL_INVENTORY
```

Capturer kiểm [input pins](input-pins.json), build room76 đóng băng vào `_build/` của output mới ngoài repo, phục vụ local, chụp6ảnh rồi đóng browser/server. Dùng Three0.170.0/Vite/Playwright đã cài và Chromium `/usr/bin/chromium`; không cài thêm, gọi provider, gửi job hay mua gói. `_build/` và build log chỉ là trung gian, không đưa GLB/site trùng vào gói này. Hai script và30file repo cùng canonical production document tại Git base được ghim; mọi file nguồn được kiểm lại sau capture.

Các output `capture-report.json`, `glb-inventory.json` và6 PNG đã lưu nguyên byte. Report không có thời gian/port ngẫu nhiên; hash PNG có thể phụ thuộc raster/GPU khi đổi môi trường. Tái lập cùng môi trường có self-check riêng, không suy thành art approval.

## Việc tiếp theo

Người duyệt đọc câu hỏi mũ/visor/vai/pháo/bề mặt/lưng, bổ sung cận bàn tay hoặc pose trung tính nếu cần. Khi có ứng viên mới: giữ nguồn/taskID/hash, kiểm hướng/scale/weights/socket và bảy clip, qua asset gate/hai phòng theo hợp đồng hiện hành rồi mới xét thay runtime. Gói này không gửi phản hồi hoặc quyết định thay người dùng. Provider/login/credit/job mới chưa được gói này kiểm.

Trạng thái package khi bàn giao là self-checked/pending fresh independent review; kết luận kỹ thuật và việc challenge từng nhận xét thuộc [QA77](../../../../../04-Dev-Plan/qa/ST-22-77/README.md), không sửa lịch sử thành duyệt art.
