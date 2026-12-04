# ST-22-47 · Unit-K: thử chỉnh đế chân trên bản sao

**DRAFT / REVIEW ONLY.** Hai cặp clip/chân đạt kiểm clearance hữu hạn; toàn thư viện và chất lượng animation/gameplay chưa được duyệt. Đây là chỉnh sửa local của nguồn phục hồi, không phải model hoặc animation Tripo mới.

[Gói study](../../../05-Assets/prototype-3d/review/kai-unit-k/clearance-study/README.md) giữ nguyên thư viện ST-22-46, chỉ thay sáu rotation samplers: Thigh/Shin/Foot trái ở Pose_Check và phải ở Jump. IK hai đoạn nâng ankle dọc Y, giữ hướng bàn chân world và mặt phẳng gập gối. Không dịch bone hoặc nâng root. Bản sao có 13 joints, 3.626 tam giác và tám tên/duration clip gốc.

## Kết quả kỹ thuật và review

[Audit builder](../../../05-Assets/prototype-3d/review/kai-unit-k/clearance-study/clearance-audit.json) kiểm 4.672 pose: 1.920 Hz ở hai clip sửa, 480 Hz ở clip khác, cộng key nguồn. Base bake 120 Hz cộng key; Jump có 11 key bổ sung từ lưới 480 Hz trong khoảng xuyên mặt phẳng. [Reviewer độc lập](independent/review-report.json) kiểm riêng ở 240/480/1.920 Hz cộng key nguồn/bản sao, **101/101 kiểm tra đạt**.

| Cặp clip/chân | Min nguồn ở 1.920 Hz + key | Min bản sao | Giới hạn lấy mẫu |
| --- | ---: | ---: | ---: |
| Pose_Check trái | −13,97538 mm | −0,000173 mm | ≥ −0,1 mm |
| Jump phải | −5,80577 mm | −0,061994 mm | ≥ −0,1 mm |

Đo toàn bộ 300 vertex Foot weight ≥0,9 mỗi bên và 30 marker đế. Mặt phẳng Y=0, root nguồn tại gốc; chưa áp gameplay/world motion. Residual Jump ở khoảng 0,000521 s bị bỏ sót nếu chỉ đo 480 Hz. Mẫu hữu hạn không chứng minh cực trị liên tục.

- Mesh/index/weights, 13-joint bind, hierarchy, vật liệu và 427.684 byte binary nguồn giữ nguyên. Chỉ sáu rotation samplers thay; 306 samplers khác và sáu clip còn lại giữ nguyên.
- Mọi endpoint clip có gap đỉnh sau skinning bằng 0; thân trên và socket Muzzle không đổi. Sai lệch chiều dài đoạn chân tối đa 0,000117 mm, ankle XZ 0,012407 mm, hướng bàn chân world 0,001953°.
- [Sáu ảnh WebGL](webgl/report.json) dùng cùng camera, root và mặt phẳng, không lỗi tải/JavaScript. Reviewer đã xem activation, cận chân và toàn thân: không có mesh rời hoặc khớp sập nhìn thấy. [Kết luận review ảnh](independent/visual-review.md) chỉ chấp nhận lưu study nháp, chưa duyệt độ mượt.
- Dựng lại sạch từ script giữ đúng SHA `2a7b258bc161d8d7fe2b76a314fde9382d373d7eddca15faea187388715d047f`. Guard từ chối output bằng hoặc nằm trong repo trước khi ghi.

![Pose_Check: trái nguồn, phải bản sao IK](webgl/pose-left-detail.png)
![Jump: trái nguồn, phải bản sao IK](webgl/jump-right-detail.png)

## Phát hiện ngoài phạm vi

Lấy mẫu dày hơn phát hiện nội suy của các clip nguồn vẫn đi dưới Y=0: Run khoảng −4,536 mm, Dash −6,097 mm, DashToIdle −2,123 mm và AirLand −1,146 mm. Các clip này giữ nguyên; xem [baseline độc lập](independent/source-baseline.json). Đây là số đo asset-space, chưa phải lỗi collision game. Vì vậy **không đánh dấu toàn thư viện đạt clearance**.

Jump có hiệu chỉnh góc nhanh lúc takeoff. Sáu ảnh tĩnh chưa chứng minh vận tốc, gia tốc, tự giao bề mặt hoặc blending. Cần preview phát liên tục và duyệt animation trong bối cảnh trước khi dùng. Thiếu đúng Fall/Land/Shoot; không đổi tên clip để giả định hoàn tất. G1, model Tripo và nghiệm thu theo concept vẫn riêng.

## Tái lập và kiểm dự án

Dùng Node 24, Three r170 và toolchain sẵn trong `game/node_modules`; output ở scratch ngoài repo:

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/clearance-study/clearance-study.mjs /path/to/repo /path/to/scratch-study
node 04-Dev-Plan/qa/ST-22-47/independent/review-clearance.mjs /path/to/repo /path/to/source.glb /path/to/candidate.glb /path/to/review.json
node 04-Dev-Plan/qa/ST-22-47/render-compare.mjs /path/to/repo/game /path/to/source.glb /path/to/candidate.glb /path/to/scratch-webgl
```

Nguồn là `motion-library-draft/Unit-K-Motion-Library-draft.glb`; candidate là `clearance-study/Unit-K-Motion-Clearance-draft.glb`. GLB gốc/runtime giữ nguyên SHA. 890 test/77 file, lint, format, build và docs-check đạt; build vẫn có cảnh báo bundle/config-loader Vite đã tồn tại. Không sửa mã gameplay. [Guard và reproduction](reproduction-check.json), [catalog chỉ đọc](provider-status.json), [native canvas](studio-check.txt) và [MCP](mcp-check.json) lưu cùng đợt. Không gọi generation, balance hoặc mua gói.

OWR: Worker dựng/sampling; Reviewer chạy script riêng và xem sáu ảnh; Orchestrator dựng lại, kiểm WebGL/game/canvas và bàn giao. Tiếp theo ưu tiên preview thời gian/contact cho bản sao, rồi xử lý các dip nguồn còn lại theo phạm vi riêng. Khi có Tripo provider, tiếp tục mesh/rig theo concept đã chọn.

Bước kế tiếp đã thực hiện ở [ST-22-48](../ST-22-48/README.md): video nhiều góc, chuỗi ảnh và audit vận tốc. Phát hiện góc gãy vận tốc mới nên bản sao vẫn DRAFT, cần chỉnh profile/quỹ đạo trước blend.
