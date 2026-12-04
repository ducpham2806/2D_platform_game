# ST-22-49 · Unit-K: curve chân mượt hơn trên bản sao

**DRAFT / REVIEW ONLY.** Đã hoàn tất lát cắt authoring và review kỹ thuật cho sáu rotation local. Chưa nghiệm thu animation mỹ thuật, contact/blend/gameplay hoặc G1. [Gói model và recipe](../../../05-Assets/prototype-3d/review/kai-unit-k/smooth-motion-study/README.md) giữ riêng cả nguồn phục hồi và bản IK v1 trước đó.

Nguồn Jump bắt đầu đưa đế chân xuống dưới mặt phẳng asset Y=0. V1 nâng ankle theo Y và giữ gần như nguyên hướng bàn chân, tạo gập chân nhanh và góc gãy vận tốc. Bản mới dùng quaternion CUBICSPLINE cùng điều chỉnh góc nhỏ, trong phạm vi thử nghiệm **foot world lệch ≤5° và ankle XZ lệch ≤5 mm**. Đây là đánh đổi authoring, không phải ngưỡng duyệt mỹ thuật.

## Kết quả độc lập

[Reviewer](independent/review.md) kiểm ba asset bằng Three r170 và raw GLB: **138/138 kiểm tra đạt**, [báo cáo đầy đủ](independent/review-report.json), [tóm tắt](independent/review-summary.json). Mesh/material/hierarchy, 13 joints/inverse-bind, translation/scale, thân trên/Muzzle, 306 sampler khác và sáu clip còn lại giữ nguyên. Tám tên/duration clip không đổi; chỉ sáu rotation của Pose_Check trái / Jump phải được author.

| Số đo shin | Nguồn phục hồi | IK v1 | Bản mới |
| --- | ---: | ---: | ---: |
| Đỉnh Pose_Check | 68,58°/s | 198,17°/s | 115,95°/s |
| Đỉnh Jump | 742,37°/s | 1.950,83°/s | 769,19°/s |
| Jump: interval đầu 1/1.920 s | 157,46°/s | 1.950,83°/s | 58,95°/s |
| Pose_Check: interval cuối 1/1.920 s | 10,79°/s | 189,59°/s | 1,045°/s |

Endpoint local tangent của bản mới bằng 0; không giữ nguyên vận tốc nguồn tại đó. Số đo finite difference thay đổi theo độ dài interval. Vận tốc thấp hơn chưa tự nó xác lập chuyển động tự nhiên hoặc tốt hơn về mỹ thuật.

![Vận tốc và vùng tiếp xúc của ba asset](smooth-diagnostic.png)

Mỗi cubic span có bốn control Bezier cùng chiếu dương lên hướng quaternion đầu span; norm được chặn dưới tối thiểu khoảng **0,998541**. Incoming/outgoing tangent trùng tại mọi key nội bộ. Vì normalization không đi qua quaternion 0, sáu rotation local có tính **C1**. Các transform nguồn khác vẫn giữ LINEAR; không khẳng định toàn chuyển động world có C1 hoặc giới hạn gia tốc.

| Phép đo so với nguồn | Pose_Check trái | Jump phải |
| --- | ---: | ---: |
| Min foot Y sau tinh chỉnh số | −0,023454 mm | −0,091135 mm |
| Max lệch hướng foot world, mẫu 3.840 Hz + key | 4,198° | 2,044° |
| Max lệch ankle XZ, mẫu 3.840 Hz + key | 4,726 mm | 4,745 mm |

Clearance kiểm toàn bộ 300 vertex Foot weight ≥0,9 mỗi bên ở 480/1.920/3.840 Hz cộng key, sau đó tinh chỉnh số quanh vùng thấp nhất/key gần đó tới 30.720 Hz và tìm min cục bộ. Vẫn là kiểm số hữu hạn, không chứng minh cực trị liên tục hoặc collision runtime. Độ dài đoạn chân lệch tối đa khoảng 0,084 µm. Raw quaternion endpoint giữ nguyên; normalization của cubic loại norm noise từ exporter, tạo gap đỉnh endpoint tối đa **0,124 µm**, trong giới hạn roundoff 1 µm đã ghi trước.

Sáu curve local được làm mượt trên toàn clip. Khi đế nguồn cao hơn Y=0 trên 1 mm, Jump vẫn có sai lệch hướng foot tối đa khoảng 0,793° và ankle XZ 2,236 mm. Mốc 1 mm chỉ là phép đo asset-space, không phải trạng thái airborne của game. Không tuyên bố giữ nguyên các interior LINEAR hoặc trở lại nguồn chính xác trong mọi khoảng bay.

## Recipe, tái lập và giới hạn solver

Fit dùng SciPy sparse least-squares với local pitch corrections, ưu tiên giữ contact và regularize acceleration. Đã xử lý các q/−q sign flip của nguồn trước component-Hermite. Solver dừng ở **180 evaluations**, chưa có chứng chỉ hội tụ hoặc tối ưu toàn cục. Controls được đóng băng thành dữ liệu authoring nháp, đi kèm mã refit và phiên bản toolchain.

Default builder dùng Node/Three và controls đã ghim, tự kiểm trước khi ghi GLB; không cần Python hoặc nhà cung cấp. Orchestrator đã dựng lại từ package cuối, **byte-exact SHA `35ec673c982c41ba3e2ecbd69d2f0ba4c25526b3710bedad55432f3ce5070bf9`**, xem [biên nhận](parent-reproduction.json). Dựng với output bằng hoặc nằm trong repo bị từ chối. Refit tùy chọn tạo một draft khác cần review mới; không thay controls đã ghim.

```sh
node /path/to/smooth-motion-study/build-smooth.mjs /path/to/repo /path/to/scratch
node independent/review-smooth.mjs /path/to/repo /path/to/scratch/Unit-K-Motion-Smooth-draft.glb /path/to/review.json
python3 plot-smooth.py /path/to/review-temporal.csv /path/to/review.csv /path/to/plot.png
node render-smooth.mjs /path/to/repo /path/to/previous-v1.glb /path/to/candidate.glb /path/to/scratch-media
python3 independent/verify-media.py /path/to/scratch-media /path/to/media-audit
```

Các lệnh QA chạy từ thư mục này; output render/review ở scratch ngoài repo. [Phiên bản numerical toolchain](numeric-toolchain.json) chỉ cần cho refit, không cần cho default builder.

## Hình và video so sánh v1 → bản mới

- [Pose_Check](media/pose-temporal-comparison.mp4): 212 frame / 3,533 s; toàn clip ở 1×, góc 3/4 và ngang.
- [Jump](media/jump-temporal-comparison.mp4): 146 frame / 2,433 s; toàn clip ở 0,25×, góc 3/4 và ngang.
- Cả hai 960×540/H.264/60 fps, mỗi đoạn giữ endpoint thêm 15 frame, đổi cảnh có nhãn; không tự lặp ngầm. Trái là IK v1, phải là bản smooth, cùng root và mặt phẳng Y=0.
- Bốn contact sheet gồm takeoff, kích hoạt, nhả contact và endpoint; dấu +/− của độ cao được ghi rõ. Reviewer đã xem bốn sheet và ba frame giải mã: không thấy mesh rời hoặc khớp sập trong các mẫu.
- [Kiểm media độc lập](independent/media-verification.json) xác nhận timeline/frame/rate, một frame giải mã khớp thời điểm tốt hơn hai mẫu lân cận. Chưa có nghiệm thu từ người xem liên tục theo thời gian thực.
- [Manifest render](media/temporal-render-report.json) giữ provenance. Timeline lưu một frame object mỗi dòng, parsed data bằng nguyên bản; xem [manifest lưu trữ](media/archive-manifest.json). Chỉ giữ ba PNG đơn Jump05/06/07 cần cho đối chiếu SSIM; các pose khác có trong sheet và có thể dựng lại.

## Bàn giao và bước tiếp

OWR: Worker author/freeze controls; Reviewer kiểm script riêng, cubic/clearance/kinematics và media; Orchestrator dựng lại, render/plot, kiểm game/canvas và bàn giao. 890 test/77 file, lint, format, build và docs-check đạt; source/v1/Kai runtime bất biến. Build vẫn có cảnh báo bundle/config-loader Vite đã tồn tại. [Native canvas](studio-check.txt) và [MCP](mcp-check.json) đều hợp lệ.

Model còn thiếu đúng Fall/Land/Shoot, các clip nguồn khác giữ nguyên dip nội suy; toàn thư viện chưa được duyệt contact. [Catalog chỉ đọc](provider-status.json) vẫn 0 model 3D, không gửi generation/balance hoặc mua gói. Tiếp theo kiểm nhịp/contact và blend của bản sao trong bối cảnh sử dụng, rồi chuẩn bị coverage clip còn thiếu. Chưa thay Kai runtime, chấp nhận tạo hình theo concept hoặc mở cổng G1.
