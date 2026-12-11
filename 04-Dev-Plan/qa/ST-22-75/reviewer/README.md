# ST-22-75 · Fresh studio_qa review

**PASS trong phạm vi kỹ thuật/layout hữu hạn:** 12 nhóm build/runtime + 1 nhóm quan sát ảnh; 0 NEEDS WORK, 2 phạm vi NOT VERIFIED. Xem `review-summary.json`, `report.json` và `visual-review.json`.

Reviewer độc lập dựng bản static từ source package đã đóng băng, không chạy script self-check của Worker làm tiêu chí nghiệm thu. `input-pins.json` ghim 26 input (8 file sản phẩm, 10 nguồn frozen, 6 dependency/tool files, 2 receipt frozen74). Repo sản phẩm chỉ đọc; không cài thêm hoặc gọi provider.

## Tái lập

```sh
node review-room.mjs /path/to/2D_platform_game /path/to/bridge-review-room /fresh/external/reviewer-output
```

Dùng Node/Three/Vite/Playwright đã có trong `game/node_modules` và Chromium `/usr/bin/chromium`. Output phải mới, ngoài repo, không qua symlink. Runner tự build, kiểm 5 guard lỗi, phục vụ static dưới `/room/`, chạy Chromium PC 1280×800 và Pixel 7 landscape giả lập 915×412 rồi đóng browser/server. Không mở trình duyệt người dùng.

`report.json` và `input-pins.json` chỉ chứa dữ liệu quyết định ổn định, không có port/output path/timing ngẫu nhiên; parent có thể so byte sau một lần tái lập. Build log chứa đường dẫn output, ảnh phụ thuộc raster/GPU; không yêu cầu byte-identical hai loại đó. `manual-selected-snapshots.json` lưu 9 khung đại diện; runner so exact toàn bộ 79×2 receipt, 14 raw bone/socket nodes, matrices và observer với frozen74.

## Phạm vi đã kiểm

- Inventory/hash/10 frozen inputs, nguyên byte model/FX/concept và giấy phép Three MIT; builder chặn output cũ, trong repo, root, symlink và helper sai hash trước khi tạo output.
- Hai session đồng thời cùng camera; timeline 30 fps, 11 scenario; thao tác thật play/pause/restart/±1/range/keyboard, selector và tap cảm ứng. Pause xem giữ timeline; pause fixture giữ nhân vật nhưng FX chạy/expire; reset/dispose theo helper.
- 25 lượt selector/backseek qua 10 profile: tối đa **2 active rendered owned rigs +4 mixer tổng**, hai receipt vừa dispose có0 resource; FX không tự phát theo cue. Đây không là tổng số skeleton/rig trong bộ nhớ: source GLTF và4 template panel vẫn giữ lại, cùng2 renderer/12 guide primitive. Không kiểm GPU/GC/fullpage shutdown/performance.
- Toggle guide không đổi receipt/raw/observer, buffer Float32 đúng endpoints; snapshot/provenance là bản sao. ManualFX panel trái tiến riêng không đổi panel phải; source/material isolation giữ.
- Download JSON thật PC và touch: note Unicode/HTML giữ plain text, không execute HTML, đúng frame/scenario/source hashes và DRAFT_OBSERVATION_NOT_APPROVAL. Note không tự lưu qua reload. Không chọn winner/duyệt/gửi mạng; mọi request quan sát là local GET, console/page errors0.
- Ảnh PC và touch đã mở: hai model/VFX và guide trong panel, chữ/điều khiển/nhãn DRAFT rõ; touch cuộn để đến notes, không horizontal overflow, button/select/summary ≥44 CSSpx. Concept thật là front/back toàn thân + chi tiết mũ/pháo, không phải bốn full-body views.

`test-corrections.json` ghi hai sửa kỳ vọng của harness và bản sửa favicon do parent phát hiện; cả hai lỗi harness không là lỗi sản phẩm. Bản cuối không lọc favicon khỏi console errors.

## Chưa xác minh

Art, cảm giác/độ tự nhiên chuyển động, contact/target, C1, profile/policy/runtime/performance, người chơi thật/G1; điện thoại thật và độ phủ trình duyệt. Camera toàn thân cố định không là duyệt chi tiết mesh. Provider/login/credit/job chưa kiểm; không tạo job hoặc mua gói. Model/motion/VFX và cấu hình vẫn DRAFT.
