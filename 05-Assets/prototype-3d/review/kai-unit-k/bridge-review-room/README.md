# ST-22-75 · Phòng đối chiếu Unit-K (DRAFT)

Công cụ review độc lập dùng Three r170, hai panel cùng camera và timeline 30 fps. Cả hai dùng nguyên helper ST70 và observer ST71: control bridge **0,12 s**, candidate ST74 **0,08 s**. Không chọn profile hay thay game/runtime, asset, G1.

## Chạy bằng công cụ đã cài trong repo

```sh
node build-review-room.mjs /path/to/2D_platform_game /fresh/external/output
node serve-review-room.mjs /fresh/external/output/site 4175
```

Mở URL preview được môi trường cung cấp khi cần; server bind `0.0.0.0`, không tự mở trình duyệt. Không cài package. Builder dùng Vite/Three có sẵn trong `game/node_modules`, kiểm SHA-256 của 10 nguồn đóng băng trước khi tạo output. Output phải mới, nằm ngoài repo và không đi qua symlink. Thư mục `site/` là bản static có đường dẫn tương đối (có thể phục vụ dưới một thư mục URL). `.stage/` chỉ là trung gian của build. `site/provenance.json` và `build-manifest.json` ghi nguồn cùng hash mã công cụ; `site/THREE-LICENSE.txt` giữ giấy phép Three.js MIT.

## Cách xem

- Kịch bản mặc định `manual-pause-fx` giữ đúng cadence ST74: replay từng khung 1/30 s, chia bước tại command; Shoot, Burst thủ công, pause/resume, reset và dispose. Mười profile khác dùng đúng thời điểm Shoot ST69, **không tự phát FX** từ source cue.
- Phát / Dừng xem giữ cả timeline; ±1 khung, thanh kéo và Về đầu giúp xem lặp. Khi lùi hoặc đổi kịch bản, dispose cả hai phiên trước khi tạo lại. Equal-time giữ đúng thứ tự lệnh nguồn. Không nội suy bước lớn thay replay.
- Pause **trong fixture** giữ clock nhân vật, FX vẫn chạy. Reset helper giữ global mixer clocks nhưng reset pha Run cục bộ, đúng hợp đồng nguồn.
- Guide mặc định ẩn. Bật chỉ đổi lớp hiển thị: +Y thực màu cyan liền; +Y native cùng thời điểm màu hổ phách đứt. Đoạn 2 m **không là tầm bắn, mục tiêu, sai số trúng/trượt, hay hit test**. Native reference có thể đổi hướng tại command.
- Ghi chú là text thuần, giới hạn 8.000 ký tự. Nút tải JSON xuất `DRAFT_OBSERVATION_NOT_APPROVAL` với kịch bản/khung, snapshot và hash nguồn. Chỉ tải cục bộ: không gửi, không lưu tự động, không chứa quyết định chọn profile hay G1.
- Concept gập bên dưới là toàn thân và chi tiết, không phải bốn full-body views. Model/motion/VFX vẫn DRAFT; ảnh không xác minh mesh/rig.

## Tài nguyên và giới hạn

Hai renderer, hai camera có cùng pose/FOV; hai character rigs và hai FX mounts: **4 mixers tổng đang sống**, mỗi panel 3 character actions + 1 FX action. Observer thêm 0 rig/mixer. Mỗi panel có template character/FX riêng với material clone riêng; geometry/texture/clip nguồn được chia sẻ chỉ đọc. Các template, renderer, geometry/material guide và source GLTF giữ lại suốt trang, không tuyên bố GPU/GC/performance. Tạo lại phiên chỉ giữ tối đa hai receipt tài nguyên vừa dispose và bộ đếm, không giữ danh sách object cũ. Guide có 6 primitive/panel, 12 tổng.

Có debug API `?debug=1`: `window.reviewRoom.inspect()`, `seek(frame)`, `choose(id)`, `provenance()` trả dữ liệu sao chép; `probeIsolation()` chỉ dành QA, thử tiến FX panel trái riêng rồi dựng lại đúng khung cũ. Không trả rig/mixer/material object sống. Bản thường không có API này.

Xác minh UI/clock hữu hạn không là chứng nhận art, độ tự nhiên chuyển động, C1, contact, aim gameplay, hiệu năng, máy thật hoặc G1. Cần người xem art/motion/aim trước quyết định profile. Không gọi provider, tạo asset/job, kiểm credit hay mua gói.
