# ST-22-55 · Retiming Land khi fade dài

**DRAFT / REVIEW ONLY.** [Gói retiming](../../../05-Assets/prototype-3d/review/kai-unit-k/retimed-blend-study/README.md) xử lý các ca blend thử bị xuyên sàn ở [ST-22-54](../ST-22-54/README.md) bằng clock target riêng. Giữ requested fade/envelope, GLB `c036e1cf…f971`, source Fall đang chạy và năm GLB runtime. Không sửa state machine hoặc physics.

## Thay đổi và đánh đổi

Với requested fade F, giới hạn clock target tại fade end R=min(F;0,18 s), tỷ lệ r=R/F. Nếu r=1, clock=t chính xác để giữ các preset ngắn. Khi fade dài, Land clock=r×t tới F, rồi tốc độ target hồi từ r về1 bằng quintic trong C=0,12 s; clock tích phân liên tục của tốc độ này được dùng để seek/incremental. Đây là custom target retiming, chưa phải native `crossFadeTo(warp=false)` tương đương.

Ở F=0,36 s, Land chạy0,5× trong fade. Hết catch-up tại elapsed0,48 s thì asset clock mới0,27 s; plant asset **0,300000011921 s** đến ở elapsed **0,510000011921 s**. Land END asset0,600000023842 s đến ở elapsed **0,810000023842 s**. Requested fade vẫn0,36 s; **plant/recovery muộn thêm0,21 s**. Duyệt nhịp và world contact là việc còn chờ, không tự áp timing vào game.

Dip baseline nặng nhất không chỉ ở sau plant: core tìm thấy khoảng **−7,595254 mm tại elapsed0,267187506 s**, trước plant cũ0,300000012 s. Retiming trì hoãn cả đoạn asset tiến gần sàn trong khi source vẫn còn weight. Không ép floor, đổi root, bỏ ca lỗi hoặc thay geometry.

## Review core độc lập

[Reviewer](independent/review.md) đạt **97 kiểm implementation/đối chiếu**, không lỗi verifier. [Báo cáo](independent/review-report.json) phân biệt32 baseline và32 retimed; tám baseline fade dài vẫn **NEEDS WORK**, không sửa lịch sử thành đã đạt.

| Phép kiểm | Kết quả |
| --- | --- |
| 32 preset retimed trong grid bốn phase × bốn fade × hai envelope | Đạt floor/giữ chân hữu hạn |
| 24 preset ngắn | Pose giữ nguyên; 792 pose kiểm độc lập có skin gap0 |
| Min retimed foot Y trên mẫu core | Khoảng −0,218451 µm |
| Max post-plant foot vertex drift / root drift | 1,370681 µm / 0 |
| Max segment-length delta | 0,323032 µm |
| Seek/incremental, 13.152 mẫu | Foot gap khoảng1,876e−15 m |
| LoopOnce/clamp retimed | 486 mẫu / một finished event; direct/end-hold gap0 |

Sampler/weighted FK/inverse-bind skinning độc lập hiệu chuẩn448 pose với actual Three r170, không import Worker helper/audit. Reviewer đối chiếu **toàn bộ29.024 dòng CSV Worker đã sửa metadata**: max clock error2,22e−16 s, bone error1,94e−15 m, foot Y2,53e−15 m. Trace core42.944 dòng lưu [gzip lossless](independent/review-report.csv.gz), receipt hash trong JSON; Worker cũng lưu trace gzip deterministic với raw/gzip SHA và số byte. CLI và verifier nhận đúng gói archive, không cần cài thêm.

Bound floor ≥−0,1 mm / post-plant drift≤0,1 mm là phép kiểm asset hữu hạn. Không chứng minh cực trị liên tục, collision/self-intersection, planted feet trong world hoặc mỹ thuật. Net XZ nguồn→Idle vẫn khoảng94,671 /212,881 mm. Thay đổi là clock và latency; scalar speed ramp chưa là chứng minh world C1 hay policy cho mọi phase/fade.

Baseline helper cũ không có `intervalScaleUsed`; CSV cuối ghi1 khi t≥0, trống N/A ở pre-roll thay vì nhầm thành0. Getter target timeScale trong old one-shot seek có thể1 ngay khi clamp; helper mới gán lại instantaneous requested scale và trả effective0 khi paused. Receipt phân biệt interval scale, requested speed, effective scale và paused, không giả định mọi metadata của hai helper giống nhau.

## Preview có cả baseline lỗi

[Video](media/retimed-fall-land.mp4): H.264 /1280×720 /60 fps, **466 frame /7,766667 s**. Trái clock cũ, phải retimed; cùng phase0,6/fade0,36/linear, camera, model và weights. Bốn đoạn3/4/ngang ở1×/0,5×, thêm15frame end hold; root/display offset0, không gravity/contact controller.

![Witness trước plant cũ](media/frames/sampled-floor-witness.png)
![Plant retimed đến muộn](media/frames/retimed-plant.png)

Witness lấy từ **sampled side-frame** thấp nhất trong video, frame255 / elapsed0,266666667 s: foot phải baseline **−7,593749 mm**, retimed **+25,477202 mm**. Đây không phải continuous minimum hoặc đo độ sâu từ pixel. Sai khác với core−7,595254 mm đến từ coverage mẫu/key dày hơn. Cả hai đều cho thấy dip trước plant cũ.

[Media reviewer](media-review/README.md) kiểm **956 mixed-panel pose**=466frame×2+12still×2: phase error≤2,22e−16 s, clock error0, speed error≤6,66e−16, bone error≈1,17e−15 m /foot Y≈1,55e−15 m. [Math receipt](media-review/render-math-verification.json) dùng đúng [report archive](media/retime-render-report.json) SHA `6857d395…17f2`; [manifest](media/archive-manifest.json) xác nhận compact chỉ đổi whitespace.

Encoded frame/PTS đạt; witness decoded/still SSIM0,991475/0,991883 cao hơn mẫu fade-end khác pose. Reviewer đã xem sheet12still, chuỗi16frame half-speed và witness đủ kích thước; không thấy khớp sập/cannon xuyên thân tại mẫu. Orchestrator đã xem witness và plant retimed. Chưa có nghiệm thu liên tục thời gian thực hoặc nhịp/contact/G1.

## Tái lập và bàn giao

[Parent chạy lại](parent-reproduction.json) cho audit, gzip trace và events CSV byte-exact. Helper SHA `3adbaca3…1904`, recipe SHA `ba494273…8378` đóng băng. Chín case tái lập/guard bảo vệ source/output, symlink, changed helper/recipe. Default dùng Node24 /Three r170, không DCC/provider/network.

```sh
node /path/to/retimed-blend-study/run-retime-study.mjs /path/to/repo /path/to/external-output
node /path/to/retimed-blend-study/verify-study.mjs /path/to/repo /path/to/new-external-verification
node render-retime.mjs /path/to/repo /path/to/retimed-blend-study /path/to/external-media
```

[Game checks](game-checks.json):890test/77file, lint/format/build/docs-check và hợp đồng năm GLB runtime đạt; cảnh báo bundle/config-loader Vite đã tồn tại. OWR: Worker clock/diagnostics, Reviewer core/CSV, Reviewer media, Orchestrator reproduction/render/canvas/integration. [Native validator](studio-check.txt) và [public MCP](mcp-check.json) xác nhận project/preview/canvas hợp lệ; tổng ba board /57 media.

[Catalog](provider-status.json) được đọc sau khi môi trường sẵn sàng, vẫn0 model3D; không generation/balance/mua gói. Tiếp theo duyệt latency/nhịp và interrupted transitions trong context trước runtime; contact/mỹ thuật/gameplay/G1 còn chờ. Model Tripo mới đúng concept vẫn cần provider.
