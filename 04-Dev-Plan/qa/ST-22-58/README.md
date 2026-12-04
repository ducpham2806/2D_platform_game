# ST-22-58 · Nối pose tay khi Shoot nhận request mới

**DRAFT / REVIEW ONLY.** [Gói pose carry](../../../05-Assets/prototype-3d/review/kai-unit-k/pose-carry-study/README.md) tiếp tục [retrigger ST-22-57](../ST-22-57/README.md). Candidate giữ pose tay tại điểm thay shot rồi chuyển dần sang pose live của shot mới. Đây là kiểm **C0 tại cut**, không bảo đảm vận tốc/C1, mỹ thuật hoặc nhịp bắn được duyệt.

## Cách hoạt động và phạm vi

Tái dùng nguyên coordinator/planner ST-22-57, overlay ST-22-56 và clock ST-22-55, không sao chép lịch fire, curve hay mask. Base Fall→Land luôn dùng global time. Cả hai panel đều `restart`; request B vẫn bắt đầu0,44s và fire0,62s, không thêm độ trễ kiểu queue.

Với candidate, snapshot chỉ chứa local quaternion ArmR/ForearmR của pose outgoing **đã được carry**, lấy tại đúng timestamp cut. Trong0,06 hoặc0,12s tiếp theo, slerp snapshot đóng băng sang quaternion incoming live theo alpha quintic. Tại đầu copy nguyên raw quaternion để giữ float defaults; tại cuối không sửa pose native. 37 track khác giữ base. `nativeOverlayWeight` là beta của helper cũ, không phải tổng ảnh hưởng của lớp pose carry; alpha/weight carry có receipt riêng.

Snapshot được tính trước khi gắn FX, từ các rig clone độc lập. Bắn dồn trong bridge lấy đúng pose đã sửa; nhóm cùng timestamp bỏ rig có effective interval0 và chỉ last stable ID được chọn. First shot, khoảng trống hoặc request đúng nominal end cũ không cần carry. Danh sách hữu hạn tối đa8 request; đây là adapter nhiều rig để review, chưa là kiến trúc runtime.

| Mốc default A@0,24 /B@0,44, bridge0,12s | Hard restart | Pose carry |
| --- | --- | --- |
| Cut0,44s | Tay về pose incoming beta0 | Giữ pose outgoing tại cut |
| Flash A từ0,42s | Cắt tại0,44s | Cắt tại0,44s, dù pose cũ còn đóng góp |
| Bridge end0,56s | Native | Trở lại native chính xác trong mẫu |
| Aim B từ0,57s /fire0,62s | Lịch nguồn | Cùng lịch và pose nguồn |

Bridge giới hạn không vượt aim start0,13s, aim không sau fire0,18s. Event replacement-before-fire/tie/suppression và khoảng truy vấn(a,b] giữ nguyên. Sample chỉ lấy pose/receipt, không dispatch game effect và không đổi cursor advance. Giữ pose cũ không có nghĩa giữ flash cũ.

## Review độc lập

[Core review](independent/review.md): **126 kiểm /24 profile** — phase0/0,6 × base fade0,12/0,36 × cặp request[0,24;0,44]/[0,54;0,72], gồm8 hard control và16 candidate cho bridge0,06/0,12s. Reviewer tự lập schedule và recursive raw GLB/FK/skinning; không dùng planner/pose carry Worker làm oracle.

- 8.764 pose core;11 protected joint và600 foot vertices giữ actual base trong mẫu, gap0. 6.216 protected skin vertices tại các cut cũng gap0; native-return matrix ở bridge end/aim/fire bằng0.
- 16 candidate profile có same-time cut skin/Muzzle gap0; tám hard control giữ worst skin590,110mm/Muzzle559,159mm. Rapid fixture B@0,28/C@0,32 lấy snapshot đã carry và cả hai cut cũng gap0; không coi số đo tại cut là vận tốc.
- Raw oracle core max joint/socket-position residual81,205nm /matrix component1,185e−7 /foot Y1,846e−15m. Source float quaternion và near-endpoint weights có budget riêng; actual protected-base0 là phép so khác. Snapshot recursive quaternion error≤2,221e−16, alpha≤3,331e−15, clock≤1,111e−16s.
- Toàn trace Worker có max Muzzle vector error0,496nm (component0,441nm), quaternion component5,552e−16 và foot Y1,624e−15m. Đây là numerical residual của raw reconstruction, không nghiệm thu mỹ thuật/contact hoặc universal bit-exact sampling.

Các fixture actual adapter gồm bắn dồn, cùng timestamp, fire tie, duplicate/empty, không overlap và nominal end tie. Candidate-native identity ở bridge end/aim/fire được kiểm riêng với C0 tại cut; không dùng một phép so để thay cho phép kia. Toàn **9532 dòng Worker và48 event rows** có [đối chiếu raw riêng](independent/worker-data-verification.json). [Precision/sai số](independent/review.md) phân biệt oracle analytic với actual protected-base, không gọi mọi pose là bit-exact.

[Parent reproduction](parent-reproduction.json) giữ audit/gzip/events byte-exact; [verifier](parent-verification.json) kiểm reproduction/guard. Source track/defaults, helper cũ, sourceGLB và năm GLB runtime giữ hash. Không export model hoặc sửa game.

## Preview và VFX

[Video](media/shoot-pose-carry-vfx.mp4): hard restart trái /pose carry phải, H.2641280×720 /60fps, **548frame /9.133333s**; ba phần tư/ngang ở1×/0,5×, mỗi đoạn hold15frame. Có19 exact still; root/display offset0, không gravity/controller.

![Đúng thời điểm thay shot](media/frames/replacement.png)
![Giữa pha nối pose](media/frames/bridge-mid.png)
![Fire mới sau khi nối xong](media/frames/second-burst.png)

Mỗi rig có mount nguồn MuzzleBurst gắn sau khi constructor/snapshot hoàn tất. Chỉ active rig được hiện; reset/ẩn mọi mount rồi chỉ bật theo effective flash mới. Dùng **Muzzle của actor được chọn**, wrapper source +Z effect→+Y socket, offset2mm; không tìm socket qua root có tên trùng. [Report](media/pose-carry-render-report.json) giữ native helper receipts, carry alpha/snapshot, actor visibility/current socket, effect scale/time và foot/bone points cho từng frame/still.

[Media review](media-review/README.md) kiểm **1134 panel pose /3402 actor state records**, encodedPTS và ảnh decoded/still đã mở. Default movie có hard Muzzle jump551,369mm tại cut, khác worst toàn grid559,159mm; raw carry cut gap≈2,22e−16m. Flash cũ OFF cả hai panel; bảy still khi carry chưa có hoặc đã xong (first fire, bridge end và các mốc aim/fire của B) có recorded Muzzle/foot/FX đồng nhất trong mẫu. Analytic raw schedule có max recorded-marker residual0,118nm; sau khi kiểm các per-binding double weights, reconstruction marker≈1,166e−15m /foot≈1,624e−15m. Có12 character và6 FX calibration; encodedPTS lệch≤0,334µs. Reviewer đã mở hai sheet và bốn ảnh đủ kích thước. Orchestrator đã xem exact cut, bridge mid và second burst. Các mẫu chỉ chứng minh phạm vi được ghi; không gọi continuous playback/contact/self-intersection/aim/mỹ thuật hoặc G1 đạt.

## Bàn giao và chạy lại

```sh
node /path/to/pose-carry-study/run-pose-carry-study.mjs /path/to/repo /path/to/external-output
node /path/to/pose-carry-study/verify-study.mjs /path/to/repo /path/to/fresh-external-scratch
node render-pose-carry.mjs /path/to/repo /path/to/pose-carry-study /path/to/external-media
```

[Stamp](stamp.txt), [scope](review-scope.json), [checksums](SHA256SUMS) và báo cáo giữ provenance. [Game checks](game-checks.json):890test/77file, lint/format/build/docs/assets đạt; còn cảnh báo Vite config-loader/bundle cũ. OWR theo Game Studio Agents: Worker helper/CLI/guard, Reviewer core/raw trace, Reviewer media, Orchestrator reproduction/render/canvas/docs/integration. OhMyGame beta.5.12 upstream `ae465347` giữ nguyên; [native](studio-check.txt) và [public MCP](mcp-check.json) kiểm ba board/69media.

[Provider](provider-status.json): catalog3D vẫn rỗng, cloud model báo cần đăng nhập; chưa model/rig Tripo mới đúng concept. Không generation/balance/credit/mua gói. Tiếp theo đo vận tốc tay tại seam và thử trong context trước khi chọn policy; full-state cancellation, world contact, mỹ thuật, hiệu năng/gameVFX và G1 còn chờ.
