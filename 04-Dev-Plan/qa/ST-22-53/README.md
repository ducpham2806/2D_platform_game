# ST-22-53 · Unit-K Land: pha giữ target chân

**DRAFT / REVIEW ONLY.** [Gói asset](../../../05-Assets/prototype-3d/review/kai-unit-k/land-plant-study/README.md) thay riêng Land trên bản sao [Land recovery cũ](../ST-22-52/README.md). Vẫn 11 tên clip / 13 joints / 3.626 tam giác. Mười raw animation JSON/data khác, 536 accessor, toàn bộ source BIN prefix 569.596 byte và mesh/material/skin/bind/hierarchy giữ nguyên. Dữ liệu Land cũ trong BIN còn được giữ nhưng không được clip mới tham chiếu. Source GLB, Kai runtime và physics không đổi.

## Phần đã sửa và đánh đổi

Land mới dài 0,6 s, packed 0,6000000238418579 s. Mốc giữ chân là **0,30000001192092896 s**, đúng knot 64/129; metadata/settings đều dùng thời gian packed này. Trước mốc, quintic phase recenter ankle XZ/world foot quaternion về Idle0, với clearance arch 35 mm. Sau mốc, ankle XYZ/world quaternion target giữ cố định ở Idle0 trong lúc pelvis hồi từ nhún 25 mm. Scene/object root và display offset giữ identity/zero; chưa có trọng lực hoặc contact controller.

Đây là constraint trên asset. Start Fall0 vẫn bất đối xứng/trên không; target-lock chưa là nghiệm thu va chạm, support, planted feet hoặc landing trong game. Tổng ankle XZ từ đầu đến cuối vẫn **94,671 / 212,881 mm** vì stance nguồn khác Idle. Chỉ chuyển recenter về trước mốc, không giả định tổng dịch chuyển đã biến mất.

Đánh đổi: Shin.L đạt khoảng **403,906°/s**, so khoảng 329,696°/s trong Land cũ; thu chân trên không nhanh hơn. Không có kết luận tốc độ toàn clip tốt hơn hoặc nhịp mỹ thuật đã đạt. Arm.L quaternion cuối đổi dấu tương đương Idle0; source Idle giữ nguyên. Default builder chỉ pack frozen controls, không chạy IK/provider.

## Review core độc lập

[Reviewer](independent/review.md) đạt **1.047/1.047 kiểm kỹ thuật**; [JSON](independent/review-report.json), [dense CSV](independent/review-report.csv), [plant/baseline CSV](independent/review-report-plant.csv), [fade CSV](independent/review-report-fades.csv).

| Phép đo độc lập | Kết quả |
| --- | ---: |
| Pose dense 1.920 Hz cộng key/midpoint/plant probes | 1.390 |
| Pose sau mốc / số đỉnh chân mỗi pose | 641 / 600 |
| Max rigid-foot vertex XYZ drift, L / R | 1,218842 / 1,370681 µm |
| Max ankle XYZ drift, L / R | 0,597754 / 0,707726 µm |
| Max foot world orientation drift | 0,000137526° |
| Min foot Y sau 1.396 đánh giá tinh chỉnh, L / R | −0,218145 / −0,218461 µm |
| Max segment-length delta / root drift | 0,323032 µm / 0 |
| Start skin gap so Fall0 / end so Idle0 | 0,031248 µm / 0 |

Bound sau mốc 0,1 mm / 0,1° và floor ≥−0,1 mm là phép kiểm asset hữu hạn, không là tiêu chí mỹ thuật/contact mới. Sampler/FK/inverse-bind skinning độc lập được hiệu chuẩn với Three r170 trên nguồn và 269 pose source/candidate. Shared derivatives và positive Bezier projection (norm bound ≥0,999863625234) xác lập C1 local của normalized curves; không chứng minh world foot hoàn toàn đứng yên giữa mọi mẫu hoặc vận tốc của chuyển state.

Land cũ không có event plant. So sánh mô tả dùng nửa cuối normalized phase của từng clip: cũ 0,225→0,45 s có max vertex motion **81,857 / 138,748 mm**; mới 0,3→0,6 s có drift µm ở bảng. Đây là hai cửa sổ khác thời lượng, không phải hai va chạm vật lý tương đương.

Actual LoopOnce/clamp: 386 mẫu / một finished event, direct-phase và end-hold skin gap 0. Năm fade 0,12 s / 480 Hz / warp=false từ bốn pha Fall **paused** vào Land0 và Land END clamped vào Idle0 chạy: setup gap/root drift/post-fade target gap 0. Unblended source phase mismatch vẫn tới 31,488 mm; chưa kiểm moving-source velocity hoặc chính sách blend gameplay.

## Preview và review media

[Video](media/fall-land-plant-preview.mp4): H.264 / 960×540 / 60 fps, **680 frame / 11,333333 s**. Mỗi đoạn chơi Fall một chu kỳ → Land mới → giữ Idle0 0,3 s, thêm 15 frame end hold; góc 3/4/ngang ở 1×/0,5×. HUD phân biệt `air-recenter` và `target-lock`; không gọi target-lock là world contact.

![Mốc giữ chân](media/frames/plant-at.png)
![Đứng dậy trong pha giữ chân](media/frames/plant-recovery.png)

[Reviewer media](media-review/README.md) đối chiếu **toàn bộ 680 frame + 12 still** với raw sampler/FK/rigid-foot skinning: phase error 0, max bone error 8,88e−16 m / foot Y 9,54e−16 m. [Source math](media-review/render-math-verification.json) dùng đúng [report archive](media/plant-render-report.json), SHA `252f078d…1de3`; [manifest](media/archive-manifest.json) xác nhận compact chỉ đổi whitespace.

Encoded frame/timestamp đạt; recovery decoded/still SSIM 0,993587 / 0,994642 cao hơn mẫu approach khác pose. Reviewer đã xem sheet 12 still, chuỗi 16 frame half-speed và ảnh recovery đủ kích thước; không thấy khớp sập/cannon xuyên thân tại các mẫu. Frame nominal 0,300000 s có thể còn trước packed event vài ns; exact plant-at still được kiểm riêng. Orchestrator đã xem plant-at và recovery. Bốn ảnh Blender tại 0,3 s trong package là geometry bổ sung. Đây chưa là nghiệm thu liên tục thời gian thực, collision/self-intersection/contact hoặc mỹ thuật toàn clip.

## Tái lập và bàn giao

[Parent dựng lại](parent-reproduction.json) đúng SHA `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`; frozen controls SHA `17ef3669c31cc2ff1ded2356e4ae3925df76b410fd879892907a218df814c047`. Package có procedural provenance, builder solverless và tám case build/reject (repo/nested/root/directory/file/dangling symlink/changed controls). Node 24 / Three r170; default không cần DCC/Python/install/network.

```sh
node /path/to/land-plant-study/build-land.mjs /path/to/repo /path/to/scratch
node independent/review-plant.mjs /path/to/repo /path/to/candidate.glb /path/to/review.json
node render-plant.mjs /path/to/repo /path/to/candidate.glb /path/to/preview-settings.json /path/to/scratch-media
```

[Game checks](game-checks.json): 890 test / 77 file, lint/format/build/docs-check và hợp đồng năm GLB runtime đạt. Cảnh báo bundle/config-loader Vite đã tồn tại. OWR: Worker author/verify/DCC; Reviewer core; Reviewer media; Orchestrator dựng lại/render/canvas/tích hợp. [Native validator](studio-check.txt) và [public MCP](mcp-check.json) xác nhận project/preview/canvas hợp lệ sau khi thêm bốn media; tổng ba board / 49 media.

[Catalog](provider-status.json) vẫn 0 model 3D khả dụng trong OhMyGame, không generation/balance/mua gói. Tiếp theo duyệt nhịp trước/sau event và moving-source blend trong bối cảnh dùng; chưa thay runtime hoặc chốt G1. Model mới đúng concept vẫn chờ Tripo provider.
