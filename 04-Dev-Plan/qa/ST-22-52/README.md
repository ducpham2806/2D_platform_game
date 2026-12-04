# ST-22-52 · Unit-K Land recovery

**DRAFT / REVIEW ONLY.** [Gói Land](../../../05-Assets/prototype-3d/review/kai-unit-k/land-motion-study/README.md) thêm clip thứ mười một trên bản sao Fall. Mười clip cũ, 496 accessor, toàn bộ source BIN prefix 467.936 byte và mesh/material/skin/bind/hierarchy giữ nguyên. Có đủ bảy tên clip bắt buộc; chưa có model Tripo mới hoặc nghiệm thu tạo hình theo concept. Kai runtime và logic game giữ nguyên.

## Động tác mới và giới hạn

Land 0,45 s (packed 0,44999998807907104 s) hồi từ Fall0 về pose Idle0. Fall0 dùng raw Jump END, nhưng rendered endpoint khác nhau dưới micromét do normalization. Start nguồn bất đối xứng: hai bàn chân chưa cùng chạm đất. Root asset giữ identity; pelvis nhún tối đa 25 mm theo sin⁴, foot target Y/XZ/world quaternion và two-bone IK được author rồi đóng băng. Default builder chỉ pack controls, không chạy solver/provider.

39 TRS channel phủ 13 joints, 65 knots CUBICSPLINE. Tangent chung, zero ở hai đầu và Bezier projection dương xác lập C1 local của curve đóng gói. Nó chưa chứng minh vận tốc nối với mọi pha nguồn hoặc quỹ đạo IK lý tưởng liên tục. Arm.L quaternion cuối được đảo dấu tương đương Idle để tránh spin; các clip nguồn không đổi. Những khác biệt T/S exporter dưới micromét được giữ, không ép thành bộ xương khác.

**Có trượt chân:** ankle XZ recenter L94,671 / R212,881 mm từ stance bất đối xứng về Idle; không có planted feet hoặc contact controller. Bản nội suy thẳng ban đầu từng dip khoảng 17 mm đã được thay bằng đường đi chân riêng trước bàn giao; không sửa physics hoặc nới sàn để ép đạt.

## Review core độc lập

[Reviewer](independent/review.md) đạt **996/996 kiểm kỹ thuật**: raw source, curve, actual mixer và sampler/FK/skinning độc lập; [JSON](independent/review-report.json), [dense CSV](independent/review-report.csv), [fade CSV](independent/review-report-fades.csv).

| Phép đo | Kết quả |
| --- | ---: |
| Pose 1.920 Hz cộng key/midpoint | 986 |
| Đánh giá tinh chỉnh min chân | 8.582 |
| Min foot asset Y, L / R | −0,172512 / −0,172512 µm, tại Idle cuối |
| Start skin gap so source Fall0 / end so Idle0 | 0,031248 µm / 0 |
| Max segment-length delta so source Fall0 | 0,331336 µm |
| Root matrix drift | 0 |
| Pelvis local Y min / max | 0,825000048 / 0,850000038 m |
| Shin.L speed 1.920 Hz, normalized atan2 | 329,696°/s |

Actual LoopOnce chạy qua endpoint và giữ thêm 0,2 s: 313 mẫu, một finished event, mesh khớp direct phase và end hold với gap 0. Sampler/FK/rigid-foot độc lập được hiệu chuẩn trên nguồn và 135 pose mới; max world-matrix error khoảng 1,55e−15, foot Y khoảng 1,14e−15 m.

Bốn fade nguồn Fall **paused** tại 0 / 0,2 / 0,4 / 0,6 s → Land0 chạy, và Land END clamped → Idle0 chạy, dùng 0,12 s / 480 Hz / warp=false: setup skin gap 0, finite/root/segment và post-fade target đạt phạm vi chẩn đoán. Pose target chưa blend có thể lệch source tới **31,488 mm** ở Fall 0,4 s; đó là mismatch được đo, không phải bằng chứng blend mỹ thuật đạt ở mọi pha. Preview dưới đây giữ Idle0 đứng yên, khác diagnostic cuối có Idle chạy.

Min chân ≥−0,1 mm là bound asset hữu hạn, không phải nghiệm thu contact hoặc cực trị liên tục. Shared derivatives/norm dương chứng minh C1 local, chưa chứng minh nhịp tự nhiên, collision, self-intersection, derivative tại chuyển state hoặc planted feet. Worker dùng reference Jump END nên segment gap riêng 0,320423 µm và start gap 0,113391 µm; không trộn với reference Fall0 của reviewer.

## Preview pose, không phải landing physics

[Video](media/fall-land-idle-preview.mp4) H.264 / 960×540 / 60 fps: **622 frame / 10,366667 s**, góc 3/4 và ngang ở 1× / 0,5×. Mỗi đoạn chơi Fall một chu kỳ, Land một lần, giữ Idle0 đúng 0,3 s rồi thêm 15 frame end hold. [Render report](media/land-render-report.json) ghi clip/phase/time, root local, pelvis/Muzzle/ankles/foot minima cho mọi frame và 11 still.

Display offset cố định [0,0,0]; local cushion của pelvis nằm trong asset, không phải gravity hoặc root descent. Preview tách pha để review pose, không định nghĩa thời gian state/landing trong gameplay.

![Giữa recovery nhìn ngang](media/frames/land-mid.png)
![Biên sang Idle0](media/frames/idle-boundary.png)

Reviewer media độc lập đã đối chiếu **toàn bộ 622 frame + 11 still** với raw sampler/FK/inverse-bind/skinning: phase error 0, max vị trí bone khoảng 9,99e−16 m, foot Y khoảng 1,14e−15 m. [Source math](media-review/render-math-verification.json) dùng đúng SHA report archive `a765253e…6288`, không dùng report trial giữ Idle khác thời lượng. [Manifest archive](media/archive-manifest.json) xác nhận compact JSON chỉ đổi whitespace, parsed data giữ nguyên.

[Review media](media-review/README.md) xác nhận H.264/60 fps và toàn bộ 622 timestamp. Frame mid giải mã đạt scene-luma SSIM 0,986714 / 0,993379 so still cùng pha, cao hơn mẫu quarter khác pose. Reviewer đã mở sheet 11 still, chuỗi 16 frame half-speed và ảnh mid giải mã đầy đủ; recovery đọc được, chân có recenter, chưa thấy khớp sập hoặc cannon xuyên thân tại các mẫu. Chữ nhãn trên sheet có chồng HUD nhỏ; ảnh gốc vẫn lưu riêng. Đây là sampled visual, chưa xem nghiệm thu liên tục thời gian thực. Orchestrator cũng đã xem hai ảnh trên và chuỗi giải mã. Bốn góc Blender tại 0,225 s trong package là bằng chứng geometry hữu hạn, chưa duyệt self-intersection/contact toàn clip hoặc mỹ thuật chuyển động.

## Tái lập và bàn giao

[Parent dựng lại](parent-reproduction.json) đúng SHA `c2906fdf62c0cb1959ba88edaaba4c10dc10f5aeb542803ee093ef87208a4874`; controls SHA `39eefa4e6a12e4b2eb51bf0b6ef767ee3ca885af810cea4538bd9bd03308aac6`. Package README có lệnh builder/procedural authoring/guard/Blender và tám case build/reject. Node 24, Three r170 có sẵn; không cần cài thêm hoặc gửi job. Các script reviewer có CLI ở header, output ngoài repo.

```sh
node /path/to/land-motion-study/build-land.mjs /path/to/repo /path/to/scratch
node independent/review-land.mjs /path/to/repo /path/to/candidate.glb /path/to/review.json
node render-land.mjs /path/to/repo /path/to/candidate.glb /path/to/preview-settings.json /path/to/scratch-media
```

[Kiểm game](game-checks.json): 890 test / 77 file, lint/format/build/docs-check và hợp đồng năm GLB runtime đạt. Build còn cảnh báo bundle/config-loader Vite đã tồn tại. [Native validator](studio-check.txt) và [public MCP](mcp-check.json) xác nhận project/preview/canvas hợp lệ sau khi thêm bốn media; tổng ba board / 45 media. OWR: Worker author/verify/DCC, Reviewer kiểm core/mixer, Reviewer media kiểm timeline/FK/encoding, Orchestrator dựng lại/render/tích hợp.

[Catalog](provider-status.json) vẫn 0 model 3D khả dụng trong OhMyGame. Không generation, đọc balance hoặc mua gói. Tiếp theo quyết định contact/slide và duyệt blend trong bối cảnh dùng, đồng thời chờ Tripo provider để làm model đúng concept; chưa thay Kai runtime hoặc chốt G1.
