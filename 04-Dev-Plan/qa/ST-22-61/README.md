# ST-22-61 · Shoot prediction taper

**PASS kỹ thuật hữu hạn; DRAFT / REVIEW ONLY.** [Candidate](../../../05-Assets/prototype-3d/review/kai-unit-k/tapered-velocity-study/README.md) tiếp [ST-22-60](../ST-22-60/README.md), giảm cung dự đoán bằng integrated taper thay vì đổi bridge window hoặc lịch bắn. Đây là cải tiến adapter review trên model cũ; chưa có model/rig Tripo mới.

## Kết quả và phần còn lại

| Variant · bridge0,12s | Max Muzzle deviation vs old pose-only C0 | Max deviation vs constant |
| --- | ---: | ---: |
| Frozen constant prediction |345,121mm @0,350000s|0mm|
| Integrated taper1 |259,798mm @0,345833s|97,703mm @0,362500s|
| Integrated taper3 |170,308mm @0,337500s|192,716mm @0,360000s|

Các maxima trên thuộc rapid A0,24/B0,28/C0,32. Taper3 giảm sampled max deviation **so với oldC0 khoảng50,65%** so constant, nhưng còn17cm; chưa nghiệm thu natural motion/aim/contact. Đây là trajectory difference giữa variants, không là C0 jump tại cut. Tại0,36s khoảng cách hai panel constant/taper3 là192,716mm. Movie không hiển thị oldC0; ảnh0,3375s chỉ đánh dấu thời điểm witness170,308mm so oldC0 không được vẽ.

![Rapid constant trái, taper3 phải tại0,36s](media/rapid/frames/taper3-vs-constant-witness.png)
![Native burst của active actor](media/rapid/frames/last-burst.png)

Finite branch Muzzle velocity gaps tại `h=1/15360s`, mỗi variant so outgoing của chính nó:

| Case | OldC0 | Constant | Taper3 |
| --- | ---: | ---: | ---: |
| Default B0,44 |0,307300m/s|2,735612e−5m/s|2,718637e−5m/s|
| Rapid B0,28 |8,289872m/s|6,634054e−6m/s|1,712836e−5m/s|
| Rapid C0,32 |1,735171m/s|1,931988e−5m/s|1,352361e−5m/s|

Taper3 không tốt hơn constant ở mọi cut/h. Own C0 cut full-skin/Muzzle gap0 trong mẫu. Finite estimates không chứng minh derivative limit hoặc generalC1/C2. Taper thay acceleration; prediction branch rate không là actual postblend joint angular velocity.

## Adapter và phạm vi bảo toàn

Controls pose-only/constant delegate frozen60 nguyên. Candidate dùng native coordinator57 và recursive raw outgoing q/omega riêng, lấy left stencil thích nghi h≤outgoingAge/4, reject collapsed timestamps. Diagnostic quaternion copies normalize; actual source norm giữ nguyên.

Với u=age/T trong bridge0..T, prediction age là `T*(u-u²/2)` cho p1 hoặc `T*(u-1,5u²+u³-u⁴/4)` cho p3, đánh giá bằng polynomial ổn định gần0. Rate `(1-u)^p` bắt đầu1, time capT/(p+1): p3 chỉ0,03s. `Exp(omega*predictedAge)*capturedRawQ` blend quintic về live native. Cut copy raw q; bridge end để nguyên native. Chỉ ArmR/ForearmR local rotation đổi.

Global Fall/Land/Shoot clocks, native overlay, topology/event/cursor/restart semantics giữ nguyên; source aim0,13/fire0,18. Same-time/gap/end/fire-tie được giữ minh bạch. Constructors/captures chạy trước gắn FX. Mỗi frame ẩn/reset mọi mount rồi chỉ bật effect tại Muzzle của selected actor trong effective window. Rapid A/B bị suppression, C fire bình thường; hidden continuation nominal flash không là effect được bật.

## Các bằng chứng độc lập

- Worker115checks:52profiles (32grid+20edge),92seams (48cuts/44ends),7h từ1/240 đến1/15360s. Trace7.728pose+7.728metric (mỗi loại actual/base3.864) và112ledger.
- [Core/all-row review](independent/review.md):327corechecks,10.544dense actualposes,3.864finite samples; toàn trace đối chiếu raw. Frozen controls equality0 trên5.272poses. Raw recursive captured omega residual≤1,05e−11rad/s.
- **Actual selected skin:**6216protected/600foot vertices ở360request/aim/fire/effective-end poses gap0;11protected joint matrices theo actualbase0; owncut fullskin/Muzzle và native return0. Không gọi đây là continuous contact/fullskin velocity proof.
- **Raw dense integrity riêng:**17.836samples kiểm11protected joint matrices và arc/dot; all52aggregate/witness đối chiếu, max deviation residual≤1,209e−13m.30nearzero maxima có rounding argmax tie; từng declared witness vẫn được sample riêng. Raw joint/socket precision81,205nm/matrix1,185e−7 khác actual protected-to-base gap0.
- [Parent reproduction](parent-reproduction.json) byte-exact JSON/hai gzip/ledger; [12reproduction/guard checks](parent-verification.json). Frozen source/defaultTRS/tracks/helpers/events/VFX/năm runtimeGLB giữ hash.
- [Media review](media-review/README.md) là scope riêng: raw pose/socket/FX, encoded mapping và các hình thực đã mở; không là nghiệm thu motion liên tục.

## Preview mới

- [Default constant/taper3](media/default/shoot-tapered-velocity-vfx.mp4): phase0,6/fade0,36/bridge0,12; A0,24/B0,44;548frames/19stills.
- [Rapid constant/taper3](media/rapid/shoot-tapered-velocity-vfx.mp4): A0,24/B0,28/C0,32;506frames/22stills, gồm hai witness0,3375/0,36.

Tổng1.054frames/41stills,2.190panelposes/7.626actorstates, H2641280×720/60fps; mỗi case có hai view3/4/side và rate1×/0,5×. Fixed root, không gravity/world contact. Report mỗi case lưu raw masked q, actor visibility, global/native/carry clocks, prediction age/rate/cap, selected socket và current MuzzleBurst. Offset2mm và source effect wrapper giữ nguyên. Orchestrator đã mở defaultmid, rapid0,3375/0,36 vàburst: cung tay rapid khác, body/feet tương ứng trong ảnh; native burst trở lại cùng pose nguồn. Đây là sampled visual review.

## Chạy lại và bàn giao

```sh
node /path/to/tapered-velocity-study/run-tapered-velocity-study.mjs /path/to/repo /external/output
node /path/to/tapered-velocity-study/verify-study.mjs /path/to/repo /fresh/external/scratch
node render-tapered-velocity.mjs /path/to/repo /path/to/tapered-velocity-study /external/default default
node render-tapered-velocity.mjs /path/to/repo /path/to/tapered-velocity-study /external/rapid rapid
```

[Stamp](stamp.txt), [scope](review-scope.json), [checksums](SHA256SUMS), [game checks](game-checks.json), [native](studio-check.txt), [publicMCP](mcp-check.json), [provider](provider-status.json). OhMyGame beta.5.12 `ae465347`, ba board/82media; tool results giữ tên công cụ, không sao chép toàn schema.890test/77file, lint/format/build/docs/assets đạt; cảnh báo Vite config-loader/bundle cũ.

OWR: Worker adapter/CLI; Reviewer core/raw/allrows/integrity; Reviewer media; Orchestrator reproduction/render/canvas/docs/commit. G1 mở, chưa naturalmotion/C1/C2/acceleration matching/fullstate/contact/runtime/performance/art acceptance. Catalog3D0/cloudsign_in_required; không generation/balance/credit/mua gói. Tiếp theo kiểm remaining arc/aim trong context trước quyết định motion/window/policy; model/rig mới chờ provider.
