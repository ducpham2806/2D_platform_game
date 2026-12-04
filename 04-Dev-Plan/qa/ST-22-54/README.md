# ST-22-54 · Moving Fall → Land: linear/quintic

**DRAFT / REVIEW ONLY.** [Gói helper và recipe](../../../05-Assets/prototype-3d/review/kai-unit-k/moving-blend-study/README.md) bổ sung bộ phát/kiểm transition và preview trên [GLB Land plant](../ST-22-53/README.md) có sẵn. Không tạo/sửa GLB, state machine, physics hoặc Kai runtime. Source SHA `c036e1cf…f971` và năm GLB runtime giữ nguyên.

## Đã kiểm gì

Fall **vẫn chạy**, LoopRepeat / timeScale1; Land chạy từ0 rồi LoopOnce/clamp. Helper gán effective weights `(1−alpha, alpha)` cho hai action thực của Three r170; không warp. Linear dùng `alpha=u`, quintic dùng `6u⁵−15u⁴+10u³` với u clamp[0,1]. Manual linear được đối chiếu riêng với native `crossFadeTo`, không giả định hai API có mọi metadata giống nhau sau fade.

Source helper tiếp tục chạy cả khi weight0; native Three có thể disable source sau fade. Target Land tự paused tại endpoint clamp. Với one-shot seek, getter effective timeScale có thể vẫn là1 ngay tick vừa clamp, khác incremental tick sau; pose/clocks/phạm vi so sánh được ghi riêng. Không gọi đây là nguồn bị pause trước transition.

Recipe có bốn pha Fall 0 / 0,2 / 0,4 / 0,6 s × bốn fade 0,06 / 0,12 / 0,18 / 0,36 s × hai envelope = **32 ca**. Ca mặc định phase0,4 / fade0,12 s, pre-roll0,1 s, post-Land hold0,2 s; đây là preset review, chưa là thời gian state game.

## Kết quả: implementation đạt, tám ca cần xử lý

[Core reviewer](independent/review.md) đạt **108 kiểm implementation/đối chiếu**, không có lỗi verifier. [Báo cáo](independent/review-report.json) tách kết quả của cấu hình; **không có kết luận 32 transition đều đạt**.

| Nhóm | Kết quả kỹ thuật hữu hạn |
| --- | --- |
| 24 ca fade 0,06 / 0,12 / 0,18 s | Floor ≥−0,1 mm, giữ chân sau plant trong bound0,1 mm; drift tối đa khoảng1,371 µm |
| 8 ca fade 0,36 s | **NEEDS WORK:** source còn weight qua plant và cả tám vi phạm floor bound |
| Worst floor trong nhóm dài, linear / quintic | khoảng −7,593749 / −4,019775 mm |
| Seek/incremental, 12.352 mẫu độc lập | Max foot gap khoảng1,876e−15 m |
| Native linear, 400 mẫu fade Float32 | Manual/raw visible foot gap khoảng11,2 nm; original-pose contribution được tính khi weight sum<1 |

Reviewer đối chiếu **toàn bộ 13.088 dòng CSV Worker** với raw sampler/weighted PropertyMixer/FK/skinning độc lập, không import helper/audit Worker: max bone error khoảng1,94e−15 m, foot Y khoảng2,53e−15 m. Xem script/biên nhận trong gói independent; [CSV core](independent/review-report.csv), [seam CSV](independent/review-report-seams.csv). Worker lưu đầy đủ dữ liệu trong package, gồm scalar CSV và chín case tái lập/guard.

Tám fade dài được giữ làm diagnostic và loại khỏi nhóm preset ngắn được kiểm. Đây là lỗi của phương án blend thử, không được ghi thành asset/runtime đã sửa. Không ép floor, khóa physics hoặc bỏ dữ liệu lỗi để đạt. Bound floor/foot hữu hạn chưa nghiệm thu support, collision liên tục, self-intersection hoặc world contact.

## Điểm nối và đánh đổi

Đo độ khác nhau giữa vận tốc secant trước/sau biên bằng `max ||(p(t+h)−p(t))/h − (p(t)−p(t−h))/h||`, h=1/120,1/480,1/1920 s. Đây là estimator phụ thuộc h, không chứng minh world C1 hoặc tiêu chí nhịp mỹ thuật.

Với phase0,4 / fade0,12 s, h=1/1920 s, đo độc lập trên foot/markers:

| Biên | Linear | Quintic |
| --- | ---: | ---: |
| Bắt đầu fade | 0,205123 m/s | 0,000438 m/s |
| Kết thúc fade | 0,679109 m/s | 0,007595 m/s |

Worker đo thêm **toàn bộ skinned mesh**: start0,263024→0,000561 m/s, end0,679109→0,009157 m/s; phạm vi này khác core foot/markers, không trộn hai kết quả. Envelope quintic lý tưởng có đạo hàm đầu/cuối0, nhưng peak giữa cửa sổ là1,875/fade so1/fade của linear. Một số ca có peak motion lớn hơn; giảm seam chưa chứng minh chậm hơn/tốt hơn toàn clip. Sai số quaternion/exporter/Float32, clip và mixer vẫn có trong phép đo.

## Preview và review media

[Video](media/moving-fall-land-blend.mp4): H.264 / 1280×720 / 60 fps, **392 frame / 6,533333 s**. Hai scene cùng source/camera, trái linear/phải quintic; góc3/4 và ngang ở1×/0,5×, mỗi đoạn thêm15frame end hold. Root/display offset0, không gravity/contact controller. [Report](media/blend-render-report.json) ghi weights, clocks, paused/enabled flags, bone/foot metrics của từng panel.

![Một phần tư fade nhìn ngang](media/frames/fade-quarter.png)
![Đến plant sau fade ngắn](media/frames/plant.png)

Đối chiếu media độc lập kiểm **808 mixed-panel pose** =392frame×2+12still×2: max phase error2,22e−16 s, weight error9,99e−16, bone error1,06e−15 m, foot Y1,39e−15 m. [Manifest archive](media/archive-manifest.json) xác nhận compact JSON chỉ đổi whitespace; report SHA `6c1f494b…4252b`. [Review media](media-review/README.md) xác nhận encoded frame/PTS và sampled visual. Quarter decoded/still SSIM 0,989479 / 0,991719, cao hơn mẫu late khác pose. Reviewer đã xem sheet 12 still, chuỗi 16 frame half-speed và quarter đủ kích thước; chưa thấy khớp sập/cannon xuyên thân tại mẫu, không tự nhận nhịp mượt đã duyệt. Video chỉ gồm preset mặc định, không hiển thị tám ca fade dài. Orchestrator đã xem quarter và plant; đây chưa là nghiệm thu liên tục thời gian thực hoặc mỹ thuật/G1. [Math receipt](media-review/render-math-verification.json) dùng đúng SHA report archive.

## Tái lập và giới hạn

[Parent chạy lại](parent-reproduction.json) cho audit và hai CSV byte-exact. Helper SHA `8655b449…0745`, recipe SHA `200d960e…1bd3` đóng băng; CLI dùng Node24/Three r170 có sẵn, không provider/install/DCC.

```sh
node /path/to/moving-blend-study/run-transition-study.mjs /path/to/repo /path/to/external-output
node /path/to/moving-blend-study/verify-study.mjs /path/to/repo /path/to/new-external-verification
node render-blend.mjs /path/to/repo /path/to/moving-blend-study /path/to/external-media
```

[Game checks](game-checks.json): 890 test / 77 file, lint/format/build/docs-check và hợp đồng năm GLB runtime đạt; cảnh báo bundle/config-loader Vite đã tồn tại. OWR: Worker helper/diagnostics, Reviewer core, Reviewer media, Orchestrator reproduction/render/canvas/integration. [Native validator](studio-check.txt) và [public MCP](mcp-check.json) xác nhận project/preview/canvas hợp lệ; tổng ba board / 53 media.

[Catalog](provider-status.json) vẫn0 model3D khả dụng trong OhMyGame, không generation/balance/mua gói. Tiếp theo duyệt nhịp preset ngắn và xử lý overlap plant/interrupted transitions trước khi dùng trong runtime. Chưa chọn policy gameplay, nghiệm thu G1 hoặc có model Tripo mới đúng concept.
