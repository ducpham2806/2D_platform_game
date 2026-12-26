# ST-22-76 · Fresh studio_qa review

**18 nhóm PASS: 17 kỹ thuật + 1 quan sát ảnh; 0 NEEDS WORK, 2 phạm vi NOT VERIFIED.** Phạm vi là công cụ camera riêng; model/motion/VFX, profile/runtime và G1 chưa nghiệm thu.

Reviewer dựng bản static độc lập từ 9 file source đã đóng băng, dùng Node/Three r170/Vite/Playwright/Chromium có sẵn. Không dùng Worker self-check làm tiêu chí. Boilerplate phục vụ build/browser và hồi quy được thích nghi từ Reviewer75 đã ghim; các phép dựng skin/projection và kiểm camera mới viết riêng. `input-pins.json` ghim 39 input: 9 sản phẩm, 10 nguồn frozen, 8 source75, 8 dependency/tool files và 4 tham chiếu.

## Tái lập

```sh
node review-inspection.mjs REPO SOURCE_PACKAGE FRESH_EXTERNAL_OUTPUT
```

Output phải mới, ngoài repo, không qua symlink. Runner tự build và phục vụ dưới `/room/`, chạy PC1280×800 và Pixel7 landscape giả lập915×412, đóng browser/server. Không cài thêm, gọi provider, gửi job hoặc mở trình duyệt người dùng. `report.json` và `input-pins.json` không chứa port/path/timing ngẫu nhiên; parent có thể so nguyên byte sau tái lập. Build log, ảnh, JSON download có thể phụ thuộc raster hoặc thời điểm thao tác, không yêu cầu byte-identical.

## Kết quả chính

- 9 source/inventory/SHA, 10 frozen inputs, 8 parent75 pins, nguyên byte GLB/FX/concept/Three MIT; 6 guard rejects gồm config camera nonfinite, output cũ/trong repo/root/symlink và helper sai hash.
- Dựng **6 skinned meshes / 6.832 vertex body** trực tiếp từ GLB gốc, áp local bone TRS của frozen74 frame0, không dùng Worker measurement runner hoặc product `framing()` làm oracle. Region Helmet có1.012 vertex, ForearmR180 vertex theo weight>0,5. Bounds/centers/node anchors khớp config trong5,56e−16m; bone world matrices exact trong phép dựng này. Xem `independent-measurement.json`.
- 79 khung ×2 panel =158 dòng receipt/raw14nodes/matrices/observer exact frozen74. Camera mặc định fov/position/quaternion exact bản capture75, giữ target/up/near/far. Không phải kiểm lại C1 hoặc chất lượng motion.
- 7 view ×3 zoom biên/giữa =21 trường hợp UI: pose/clock/observer/world-guide/resource snapshot giữ nguyên khi đang dừng xem; camera hai panel exact, vị trí đúng authored target+(position−target)/zoom, guide NDC đổi theo camera. Zoom keyboard, reset, 6 input debug không hợp lệ và copied DTO đạt. Target/camera giữ nguyên qua seek0/13/23/54/72, kể cả reset/dispose; không auto-follow.
- Tự nạp GLB, áp raw TRS và dựng camera riêng để project vertex: **30 trường hợp toàn thân** (5 view ×frame0/13/23×2 panel) giữ đủ6.832vertex trong frustum ởzoom1; min/max/inside khớp product debug bounds, residual0. Đây là kiểm frustum hữu hạn, không bảo đảm mọi frame/zoom hoặc không bị che khuất. `independent-projections.json` ghi đầy đủ.
- Đổi view/zoom bằng DOM khi đang phát vẫn giữ transport playing, frame không lùi, scenario và retired-session count giữ; thời gian tự nhiên đã trôi không được coi bất biến.
- Các kiểm PC/touch/keyboard/range/select/reset và download JSON thật đạt; export gắn đúng preset/zoom/target/anchor/camera/hash/frame, note Unicode/HTML giữ plain text, không execute/lưu tự động/phê duyệt/gửi mạng. Đổi scenario/backseek25lượt và isolation giữ4 mixer live/2 active rendered owned rigs; không có claim tổng skeleton trong bộ nhớ. Source/templates/renderers/guides vẫn giữ.
- Static prefix và URL thường không debug API, concept lazy-load đã chờ;0console/page errors và request ngoài quan sát. Ba ảnh cuối đã mở thật: PCmũ0, PCpháo0, touchsau23. Mũ/visor và vỏ/miệng nòng có thể xem cận, crop thân có nhãn rõ; touch toàn thân đủ trong khung, controls/nhãn đọc được, cuộn tới note, không horizontal overflow, button/select/range/summary≥44CSSpx.

`test-corrections.json` ghi một lỗi tên trường của harness: raw frozen dùng `worldMatrix`, không phải `matrixWorld`. Đã sửa alias trong oracle và chạy lại; không là lỗi sản phẩm. Bản final dùng runner đã format, có thêm kiểm target cố định qua seek. Bổ sung audit parent75 sau run chỉ đọc lại SHA, đã kiểm riêng trước đóng bundle; parent rerun chạy luôn bước này.

## Giới hạn

Art, độ tự nhiên, contact/target, C1/C2, profile/policy/runtime/performance, người chơi thật/G1 chưa xác minh. Cận cảnh cố ý crop; mũ/pháo có thể ra khỏi khung ở tư thế khác; zoom lớn có thể crop cả góc toàn thân. Frustum không chứng minh visibility/occlusion. Pixel7 là giả lập, không điện thoại thật hoặc độ phủ mọi browser. Provider/login/credit/job không kiểm; không có job/balance/purchase. Phép skin/project dùng cùng Three r170 nhưng dataflow và GLB scene riêng, không là oracle số học độc lập với engine.
