# ST-22-60 · Shoot carry mang cả pose và vận tốc góc

**PASS kỹ thuật trong tập mẫu; DRAFT cho mỹ thuật/runtime/G1.** [Candidate](../../../05-Assets/prototype-3d/review/kai-unit-k/velocity-carry-study/README.md) tiếp tục [audit ST-22-59](../ST-22-59/README.md): thay snapshot pose đóng băng bằng nhánh dự đoán góc từ vận tốc outgoing, rồi blend về native trước aim/fire. Mismatch vận tốc tại cut giảm rõ trong các case đo; quỹ đạo rapid đổi đáng kể và chưa được nghiệm thu.

## Kết quả và đánh đổi

Các số dưới là second-order finite branch gap tại `h=1/15360s`, so từng mode với outgoing của **chính mode đó**. Rapid C có lịch sử candidate khác control từ cut B; không ép hai mode phải có cùng pose/velocity outgoing.

| Case, bridge0,12s | Pose-only control Muzzle gap | Velocity candidate Muzzle gap | Same-time candidate pose jump |
| --- | ---: | ---: | ---: |
| Default B@0,44s | 0,307300m/s | 2,735612e−5m/s | 0m |
| Rapid B@0,28s | 8,289872m/s | 6,634054e−6m/s | 0m |
| Rapid C@0,32s | 1,735171m/s | 1,931988e−5m/s | 0m |

Body/base và lịch restart/aim/fire/VFX giữ nguyên. Tại các mẫu kiểm của candidate, cut full-skin/Muzzle,6.216 protected vertices/11 joint/600 foot vertices và native aim/fire full-skin gap đều0. Các phạm vi dense, event skin và finite velocity được lưu riêng; không gọi đây là kiểm contact/collision liên tục.

**Đánh đổi quỹ đạo:** candidate khác pose-only control tới **345,121mm** ở rapid C, global0,35s. Đây là sampled trajectory deviation, không phải lỗi C0 tại cut hoặc khoảng cách tới target gameplay. Raw integrity scan độc lập18.809mẫu xác nhận witness. Nhánh prediction giả định có `|omega|*T` lớn nhất1,73658rad; tại bridge end alpha1 đã trả về native, không coi con số đó là actual end-pose error. Min sampled unit dot giữa prediction/native≈0,912767, chưa thấy hemisphere flip trong mẫu; chưa chứng minh self-intersection, aim hoặc arc đẹp.

![Rapid arc witness ở0,35s](media/rapid/frames/last-bridge-quarter.png)
![Native burst sau bridge](media/rapid/frames/last-burst.png)

## Cách nối và source được giữ

Factory mới inject nguyên ST-22-58 cho actor/topology và hai control; candidate lấy native sampling/selection từ coordinator ST-22-57. Curve/mask/clock/event không được sao chép hoặc rebase. Chỉ local quaternion ArmR/ForearmR nhận post-mixer correction;37 track khác theo base. Các actor, helper và snapshot hoàn tất trước khi parent gắn FX.

Tại cut s, lấy raw outgoing quaternion đã được candidate sửa cùng các mẫu s−h/s−2h. Vận tốc góc spatial trong parent frame được ước lượng từ **bản sao quaternion normalize** bằng math đã đóng băng của ST-22-59. Actual model không bị normalize. Capture step mặc định1/15360s, thích nghi `min(step, outgoingAge/4)` để stencil ở trong nhánh outgoing; timestamp bị collapse do float sẽ bị từ chối.

Với age τ, nhánh dự đoán là quaternion rotation `Exp(omega*τ)` nhân bên trái raw snapshot; slerp prediction sang native live theo alpha quintic của clock API cũ. Cut copy nguyên raw pose, bridge end không sửa native. Bridge0,06/0,12s không vượt aim start0,13s và fire0,18s. Đây là estimate/trajectory candidate, không chứng minh C1 mọi thời điểm: source float norm, clip keys và finite capture vẫn có giới hạn.

First shot/gap/end-tie không carry; same-time bỏ zero interval và last stable ID được chọn; rapid capture tiếp tục từ **candidate đã sửa**, không lấy nhầm pose-only snapshot. Frozen event ledger/replacement-before-fire/half-open query và seek/advance cursor giữ nguyên. Hidden continuation nominal-flash được ghi đúng semantics, không là effect đang phát. Adapter nhiều rig chỉ để review, chưa là cách cấp phát trong runtime.

## Review core và toàn trace

[Review độc lập](independent/review.md) đạt **288 kiểm /55profile**:40grid (8hard control,16pose carry và16velocity carry) +15 edge fixtures rapid/equal/fire/gap/end-tie. Có90seam,52cut/38bridge-end,7h; toàn **7.560pose +7.560metric rows và116ledger** được [đối chiếu riêng](independent/worker-data-verification.json). Mỗi trace gồm3.780 actual-adapter và3.780 base controls.

- Core raw pose scan11.092mẫu: max joint/socket position residual≈81,205nm /matrix component≈1,185e−7 ở source float endpoint. Không nhầm với actual protected-base gap0.
- Finite branch oracle có world velocity residual≤3,874e−11m/s, angular≤3,617e−11rad/s; captured omega error≤1,05e−11rad/s. Đây là residual kiểm toán, khác remaining candidate gap trong bảng trên.
- [Integrity review](independent/integrity-verification.json) raw240Hz18.809mẫu xác nhận protected joint matrices, Muzzle trajectory deviation và prediction bounds; selected skin/foot/native preservation thuộc actual core/event checks riêng. Hard cut vẫn giữ diagnostic skin jump590,110mm; không gọi negative control đạt C0.

[Parent reproduction](parent-reproduction.json) cho JSON/hai gzip/ledger byte-exact; [12 kiểm reproduction/guard](parent-verification.json) đạt. Worker120kiểm; source/default TRS/clip arrays, helper58/57/56/55/math59, sourceGLB/events/VFX và năm runtime GLB giữ hash. Không export model hoặc sửa game.

## Preview mới: default và rapid

Hai video mới cùng model, global base phase0,6/fade0,36/quintic, bridge0,12s; pose-only trái/velocity candidate phải, root/display offset0. H.2641280×720 /60fps; mỗi case có ba phần tư/ngang ở1×/0,5× và15frame end hold mỗi đoạn.

| Case | Request | Frames /still | Video |
| --- | --- | ---: | --- |
| Default | A0,24/B0,44s | 548 /19 | [9,133333s](media/default/shoot-velocity-carry-vfx.mp4) |
| Rapid | A0,24/B0,28/C0,32s | 506 /20 | [8,433333s](media/rapid/shoot-velocity-carry-vfx.mp4) |

[Media review](media-review/README.md) kiểm độc lập **2.186panel poses /7.610actor states**, cả quaternion witness ArmR/ForearmR, global clocks, own outgoing cut, current socket và source MuzzleBurst. Per-actor FX gắn sau constructor/snapshot, reset/ẩn mọi mount rồi chỉ bật mount của active actor trong effective window. Source wrapper +Z effect→Muzzle+Y, offset2mm giữ nguyên. Rapid A/B bị suppression, C fire bình thường; giữ pose/velocity không giữ flash cũ.

Raw analytic capture omega error≤5,43e−12rad/s, rapid snapshot quaternion≤8,23e−14. Sau khi kiểm analytic schedule/capture, reconstruction dùng verified double/current records có marker residual≤1,17e−15m, masked quaternion≤3,33e−16; analytic marker residual tới0,118nm được ghi riêng. Own outgoing cut residual default≈2,22e−16m/rapid candidate C≈1,176e−13m không bị nhầm với khoảng cách giữa hai mode. Có40 actual-Three character +12 FX calibration.

Encoded PTS đủ1.054frames đạt, max error0,334µs. Reviewer đã mở4sheet,4exact và4decoded full-res; Orchestrator xem default mid, rapid C/mid/quarter/burst. Chỉ xác nhận các mẫu đã nêu, không coi là xem liên tục real-time hoặc nghiệm thu natural motion/C1/contact/art/G1. Report và receipt nguyên hash được lưu cùng từng case.

## Bàn giao và chạy lại

```sh
node /path/to/velocity-carry-study/run-velocity-carry-study.mjs /path/to/repo /path/to/external-output
node /path/to/velocity-carry-study/verify-study.mjs /path/to/repo /path/to/fresh-external-scratch
node render-velocity-carry.mjs /path/to/repo /path/to/velocity-carry-study /path/to/external-default default
node render-velocity-carry.mjs /path/to/repo /path/to/velocity-carry-study /path/to/external-rapid rapid
```

[Stamp](stamp.txt), [scope](review-scope.json) và [checksums](SHA256SUMS) giữ provenance. [Game checks](game-checks.json):890test/77file, lint/format/build/docs/assets đạt; cảnh báo Vite config-loader/bundle cũ. OWR: Worker adapter/CLI, Reviewer raw/core/all rows/integrity, Reviewer media, Orchestrator reproduction/render/canvas/docs/commit. OhMyGame beta.5.12 `ae465347` giữ nguyên; [native](studio-check.txt) và [public MCP](mcp-check.json) kiểm ba board/77media.

[Provider](provider-status.json): catalog3D rỗng/cloud cần đăng nhập; chưa model/rig Tripo mới đúng concept. Không generation/balance/credit/mua gói. Tiếp theo review/giảm rapid arc deviation và kiểm trong context trước chọn window/policy; full-state cancellation, hiệu năng/gameVFX, mỹ thuật/contact và G1 còn chờ.
