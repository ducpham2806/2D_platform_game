# ST-22-57 · Shoot liên tiếp: restart hay queue

**DRAFT / REVIEW ONLY.** [Gói planner/adapter](../../../05-Assets/prototype-3d/review/kai-unit-k/retrigger-study/README.md) tiếp tục [Shoot tay phải ST-22-56](../ST-22-56/README.md) trên base retimed Fall → Land. Hai policy được giữ để so sánh; chưa chọn nhịp bắn của game hoặc giải quyết hủy toàn state. Không tạo/sửa GLB hay runtime.

## Hành vi được thử

Planner nhận danh sách hữu hạn, đã sắp theo thời gian, tối đa8 request trong recipe. ID/time trùng chính xác được gộp; cùng ID khác time bị từ chối. Khác ID cùng timestamp giữ thứ tự đầu vào. Ở `restart`, request mới thay shot cũ **trước khi xét fire tại cùng timestamp**; do đó shot bị thay đúng lúc fire có event `suppressed` trong ledger. Đây là policy thử, chưa là lỗi gameplay hoặc luật mới trong GDD/QB.

| Request A@0,24 / B@0,44 s | Restart | Queue |
| --- | --- | --- |
| B bắt đầu | 0,44 s | 0,840000024 s |
| B trễ so request | 0 | 0,400000024 s |
| A flash thực tế | [0,42;0,44) s, bị cắt | [0,42;0,62) s đầy đủ |
| B fire | 0,62 s | 1,020000024 s |
| Điểm nối | Có thể nhảy pose tay | Clip trước về beta0 rồi clip sau bắt đầu beta0 |

`eventsBetween(a,b)` thuần theo khoảng **(a,b]**. `.sample(t)` dùng global time và ledger mô tả, không dispatch damage/projectile/audio/game event; seek không thay cursor `.advance`. Các partition advance được đối chiếu một lần mỗi event đủ điều kiện. Phiên bản này dựng một rig base và một rig cho mỗi request bằng `SkeletonUtils.clone` từ source chưa sample; chỉ rig được chọn hiện. Đây là adapter review có giới hạn, không đề xuất cách cấp phát rig trong runtime.

Mọi rig tái dùng nguyên helper overlay/clock đóng băng ST-22-56/55; không sao chép curve/mask hay rebase Land clock. 37 track giữ base; chỉ hai quaternion ArmR/ForearmR nhận Shoot. Helper được tạo trước khi gắn FX để default restore không chạm effect subtree.

## Kiểm độc lập

[Core review](independent/review.md): **88 kiểm /16 profile**, grid phase0/0,6 × base fade0,12/0,36 × cặp request[0,24;0,44]/[0,54;0,72] × hai policy. Reviewer tự lập planner và raw GLB/FK/weighted skinning, không dùng planner Worker làm oracle.

- 6.648 pose riêng;11 protected joint và600 đỉnh chân actual-vs-base drift0 trong mẫu. 6.216 protected skin vertices kiểm ở16 cut cũng drift0; setup/end về base.
- Queue handoff skin gap0 tại cùng timestamp. Restart worst toàn-skin gap590,110 mm /Muzzle559,159 mm giữa continuation giả định của shot cũ và shot mới beta0. Đây là **diagnostic tại cut**, không phép đo tốc độ liên tục hoặc tổng displacement vật lý.
- Raw independent core max bone gap≈29,760 nm /joint matrix component≈1,185e−7, foot Y≈1,79e−15 m; source quaternions/float endpoints được ghi riêng, không gọi bit-exact raw solver. Actual protected-base comparison0 là phép so khác với raw precision.
- Toàn bộ **7.064 dòng Worker và32 event rows** được [đối chiếu riêng](independent/worker-data-verification.json): max Muzzle gap≈0,441 nm /foot Y≈1,624e−15 m, clock≈2,22e−16 s. Dense/event coverage khác core; giữ đúng số từng báo cáo.

Worker có52 kiểm /6.664 advance samples; coordinator advance vẫn dùng absolute sampling các helper đã đóng băng, chưa là native incremental runtime mixer. [Parent reproduction](parent-reproduction.json) cho audit/gzip/events byte-exact; [12 kiểm reproduction/guard](parent-verification.json) bảo vệ source và output trước ghi. Gzip deterministic có raw/gzip SHA, source track/default TRS và năm runtime GLB giữ hash.

## Preview và VFX

[Video hai panel](media/shoot-retrigger-vfx.mp4): restart trái /queue phải, H.264 1280×720 /60fps, **692 frame /11,533333 s**; ba phần tư/ngang ở1×/0,5×, mỗi đoạn giữ cuối15frame. Base phase0,6/fade0,36/quintic, root/display offset0, không gravity/controller.

![Exact replacement: restart bỏ pose/flash cũ, queue giữ A](media/frames/replacement.png)
![Queue nhận B sau khi A kết thúc](media/frames/queue-second-burst.png)

VFX MuzzleBurst nguồn được gắn riêng dưới **Muzzle của rig hiện tại**; wrapper giữ +Z effect→+Y socket, local offset2mm. Mỗi sample reset/hide mọi mount rồi chỉ hiện mount của active rig trong effective flash window; không ghost từ rig bị thay/ẩn. [Render report](media/retrigger-render-report.json) giữ actor visibility, current socket/axis, clip/FX clocks, ledger/window và pose cho mọi frame/still.

[Media review](media-review/README.md) kiểm độc lập **1.422 panel pose** (692frame+19still) và4.266 actor state records; encodedPTS/frame mapping và mẫu decoded/visual. Raw math đối chiếu analytic schedule trước, rồi dùng per-binding double weights đã xác minh để reconstruct actual solver: max bone≈1,166e−15 m /foot≈1,624e−15 m. Analytic weight difference≤2,554e−15 có sampled bone gap≈0,118nm; không đánh đồng precision hai đường kiểm. Có12 pose actual-Three calibration. Reviewer mở sheets và các frame đủ kích thước; Orchestrator đã xem replacement và queued second burst. Chỉ xác nhận các mẫu; không nghiệm thu mỹ thuật/contact/aim liên tục, gameVFX hoặc G1.

## Tái lập và bàn giao

```sh
node /path/to/retrigger-study/run-retrigger-study.mjs /path/to/repo /path/to/external-output
node /path/to/retrigger-study/verify-study.mjs /path/to/repo /path/to/fresh-external-scratch
node render-retrigger.mjs /path/to/repo /path/to/retrigger-study /path/to/external-media
```

[Evidence stamp](stamp.txt) chốt source/render recipe; [scope](review-scope.json) và [checksums](SHA256SUMS) phân biệt technical PASS và art policy còn nháp. [Game checks](game-checks.json):890test/77file, lint/format/build/docs/assets đạt; còn cảnh báo Vite config-loader/bundle đã tồn tại. OWR theo Game Studio Agent Hub: Worker adapter/CLI, Reviewer planner/raw core/CSV, Reviewer media, Orchestrator reproduction/render/canvas/docs/integration. OhMyGame upstream beta.5.12 `ae465347` giữ nguyên; [native](studio-check.txt) và [publicMCP](mcp-check.json) kiểm project/preview/canvas ba board/65media.

[Provider status](provider-status.json): catalog3D rỗng, cloud model yêu cầu đăng nhập. Không generation, balance/credit hoặc mua gói; model/rig Tripo mới đúng concept chưa có. Tiếp theo thử nối từ pose tay hiện tại khi request mới đến để giảm jump, vẫn giữ body/base/VFX/event identity; full-state cancellation, nhịp/aim/contact/mỹ thuật và G1 còn chờ.
