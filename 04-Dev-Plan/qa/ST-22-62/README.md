# ST-22-62 · Muzzle aim reference

**PASS kỹ thuật hữu hạn; DRAFT / REVIEW ONLY.** [Wrapper](../../../05-Assets/prototype-3d/review/kai-unit-k/aim-reference-study/README.md) giữ nguyên motion [ST-22-61](../ST-22-61/README.md), thêm rig native riêng không render để đối chiếu hướng nòng cùng thời điểm. Chưa tạo model/rig/clip mới hoặc thay runtime.

## Điều đã làm rõ

Giảm Muzzle trajectory deviation so oldC0 không tự chứng minh hướng ngắm đạt. Ở common cut B0,72s (phase0/fade0,12/A0,54), **cả bốn variant** cùng max59,927° so pose native vừa khởi động lại, socket khác0,559159m và đầu guide2m khác2,548689m. Đây là captured outgoing so fresh incoming trong preaim; chưa là lỗi trúng mục tiêu. Không nhận taper3 giảm max aim trên mọi profile.

| Rapid · phase0,6/fade0,36/A0,24/B0,28/C0,32 | Max góc so native cùng thời điểm | Max tách đầu guide2m |
| --- | ---: | ---: |
| Old pose-only C0 |9,714°|0,471502m|
| Constant prediction |35,962°|1,653226m|
| Taper1 |29,732°|1,378737m|
| Taper3 |22,880°|1,072043m|

OldC0 gần native hơn trong metric này nhưng còn velocity mismatch đã đo ở ST59. Không chọn motion từ một đại lượng. Ngoài ownbridge, tại active native aim/fire và toàn effective-flash samples, actual/native position/angle/tip gap đều0. Bridge0,12s kết thúc trước aim0,13/fire0,18; reference native chưa được nghiệm thu hướng tới enemy/target gameplay.

![Rapid0,36s: cyan current, amber native](media/rapid/frames/taper3-vs-constant-witness.png)
![Native burst: guides chồng nhau](media/rapid/frames/last-burst.png)

Ảnh0,36s: constant trái28,592°/socket337,0mm/tip1.316,8mm so native; taper3 phải12,472°/socket147,2mm/tip578,0mm so native. Các con số này **khác** khoảng cách192,716mm giữa hai panel của ST61. Ở0,3375s, taper3 socket cách native282,110mm; giá trị170,308mm của ST61 cùng thời điểm so với oldC0, một baseline khác. Tên still cũ được giữ để đối chiếu timestamp; chú thích native trên HUD mới là tham chiếu của ST62.

## Công thức, phạm vi và sự kiện

Position lấy translation của world matrix Muzzle. Forward là linear transform của local+Y rồi normalize vector; actual raw quaternion của model giữ nguyên. Góc dùng `atan2(length(cross(a,n)),dot(a,n))`. Hai tip là Muzzle tương ứng cộng2m×forward; tip separation kết hợp dịch socket và đổi hướng. **Guide2m không là tầm bắn, projectile, target, sai số bắn trượt hoặc ngưỡng nghiệm thu.** Chỉ fixed identity root/in-place trong study này, không physics/world contact.

Wrapper tạo frozen61 candidate và frozen57 native độc lập; plan/clocks/restart/selection trùng nhau. Native root hidden, không thêm vào scene hoặc gắn FX. Chỉ current actors nhận fitted MuzzleBurst sau khi constructor/recursive captures hoàn tất. Effective flash của selected actor mới được bật; A/B rapid suppressed, C fire bình thường. Hidden continuation nominal metadata không là FX đang phát.

52profiles gồm32grid+20fixtures, mỗi variant4.819sample. Trace19.276rows ở i/240 và event/witness chính xác, ±1/1920s; near-equal doubles không gộp. Aim/flash/event buckets và exact-event flags có scope riêng; adjacent sample không được gọi exactfire. [Audit/schema](../../../05-Assets/prototype-3d/review/kai-unit-k/aim-reference-study/trace-schema.json) lưu units, sourceclock, raw localq, forward/tips và reference semantics.

## Kiểm độc lập và giới hạn

- Worker59checks gồm analytic directions/translation/nonunitmatrix/invalidinput, input immutability, wrapper seek/advance và source protection.
- [Raw/all-row review](independent/review.md):57checks,19.276actual+rawsamples/112ledger;80exact effective-fire,3.320flash và100active-aim event rows. Raw position residual≤9,603e−13m/direction≤3,907e−13/angle≤3,346e−13rad/tip≤7,468e−13m. Trace đối chiếu actual wrapper residual0; metric recomputation≤1,333e−15; native gap0 ngoài bridge/aimfireflash trong mẫu.
- [Media review](media-review/README.md):2.190panelposes/7.626actorstates; mọi field motion/feet/FX/clocks cũ đồng nhất frozen61. Đây là đối chiếu frozen receipts, không phải một lượt kiểm mới toàn bộ skin velocity/contact. Bằng chứng skin của ST61 được giữ nguyên.
- 8.760rendered line endpoints và4.380tipmarkers được kiểm. Endpoints đọc từ Float32 geometry đúng `Math.fround`, quantization≤0,132µm; sphere tips dùng double. Raw guide oracle và geometry quantization báo riêng; không lấy tolerance float để bỏ qua lỗi raw pose.
- Toàn1.054encodedPTS đạt, residual≤0,334µs;41exactstills/hash và10sampledSSIMcontrols đạt. Reviewer thực mở4sheet+4exactfullres+4decodedfullres; Orchestrator mở defaultmid/rapid0,36/burst. Các mẫu cho thấy hướng tách trước aim rồi chồng lúc native burst; không claim continuous playback/natural motion.
- Guides cyan current/amber native, depth-test-disabled để nhìn so sánh; lúc trùng amber vẽ đè cyan. Một số tip nằm sau HUD mờ; không claim toàn guide luôn nhìn được hoặc line là vật thể trong world. Camera mở rộng không thay pose/socket.
- [Parent reproduction](parent-reproduction.json) byte-exact JSON/gzip/ledger; [12reproduction/guard checks](parent-verification.json).17protected source/dependency/event/VFX/runtime files và defaultTRS/tracks giữ hash. No new C1/C2 proof.

## Bàn giao

- [Default guides](media/default/shoot-aim-reference-vfx.mp4):548frames/19stills.
- [Rapid guides](media/rapid/shoot-aim-reference-vfx.mp4):506frames/22stills.

Hai view3/4/side×rate1/0,5, H2641280×720/60fps; cùng timestamp/pose ST61. [Stamp](stamp.txt), [scope](review-scope.json), [checksums](SHA256SUMS), [game checks](game-checks.json), [native](studio-check.txt), [MCP](mcp-check.json), [provider](provider-status.json).890tests/77files và lint/format/build/docs/assets/native/MCP đạt, ba board/87media; upstreamOhMyGame beta.5.12`ae465347` giữ nguyên, cảnh báo Vite config-loader/bundle cũ.

```sh
node /path/to/aim-reference-study/run-aim-reference-study.mjs /path/to/repo /external/output
node /path/to/aim-reference-study/verify-study.mjs /path/to/repo /fresh/external/scratch
node render-aim-reference.mjs /path/to/repo /path/to/aim-reference-study /external/default default
node render-aim-reference.mjs /path/to/repo /path/to/aim-reference-study /external/rapid rapid
```

OWR: Worker wrapper/CLI; Reviewer raw/data; Reviewer media; Orchestrator repro/render/canvas/integration. Art/target aim/natural motion/contact/fullstate/runtime/performance/G1 chưa duyệt. Tripo catalog3D0/cloudsign_in_required; không generation/balance/credit/mua gói. Tiếp theo rà full-state cancellation/reset và chuẩn bị quyết định motion; model/rig mới chờ provider, không tự chọn gameplay cadence khi G1 mở.
