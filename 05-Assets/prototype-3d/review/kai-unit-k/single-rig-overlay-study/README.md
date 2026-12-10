# Unit-K · masked Shoot trên một rig

**DRAFT / REVIEW ONLY.** Cảnh riêng phát `Run` làm base liên tục, rồi trộn đúng hai rotation `ArmR.quaternion` và `ForearmR.quaternion` từ `Shoot`. Một cloned character hierarchy dùng **một character mixer**; fitted MuzzleBurst dùng **một effect mixer**, **hai mixer tổng cộng/session**. Không thay Kai/controller/GLB hoặc luật bắn trong game.

## Nguồn đã ghim

[Recipe](single-rig-overlay-scenarios.json) ghi SHA-256 của [Land-Plant GLB](../land-plant-study/Unit-K-Land-Plant-draft.glb), [fitted VFX GLB](../vfx-fit-study/Unit-K-VFX-fit-study.glb) và [hàm overlayWeight ST56](../shoot-overlay-study/shoot-overlay-player.mjs). Ba input được kiểm hash trước khi CLI nạp nguồn. Chỉ tái dùng hàm envelope quintic, **không** tái hiện retiming/whole-player ST56 hoặc pose/velocity carry/taper ST58–63.

- Base `Run` bắt đầu ở phase0,12s; hai action base luôn cùng phase/time.
- Derived tracks được clone sâu đúng **37/2/2**: `Run.body` loại hai quaternion mask, `Run.arm` chỉ hai quaternion đó, `Shoot.arm` chỉ hai quaternion đó. Track times/values/interpolation nguồn giữ nguyên.
- `Run.body` luôn weight1; `Run.arm` weight1−beta; `Shoot.arm` weight beta. Các rotation tay lấy Shoot trong khi position/scale tay và phần còn lại giữ Run.
- Adapter mới chặn kết quả envelope trong `[0,1]` để giữ strict weight range. Hàm ST56 đã ghim giữ nguyên: tại age0,6s (vẫn nhỏ hơn source duration0,60000002384s), phép quintic double trả −1,1102230246251565e−15. Clamp chỉ xử lý residual số học; không snap age/end, đổi clip duration, fire/cue hay sửa dependency cũ. Fixture kiểm beta0, Run-arm1/Shoot0 và native Run được bảo toàn tại đúng timestamp đó.
- Beta dùng fade-in0,06s/fade-out0,08s là input review. `Shoot` giữ nguyên duration0,6000000238418579s. Hai action Run chạy xuyên suốt cả lúc weight tay bằng0; không rewind base để bắn.
- MuzzleBurst giữ duration nguồn0,20000000298023224s và fitted local transform; không đổi cue nguyên thủy0,09s trong game. Trigger Shoot và trigger FX là hai lệnh tường minh, không tự gắn fire/cadence/damage.

## API và vòng đời

```js
const session = createSingleRigOverlaySession(
  THREE,
  characterGltf,
  fittedGltf,
  recipe,
  { cloneSkeleton },
);
scene.add(session.rootGroup);
session.advance(0.17);
session.triggerShoot();
session.advance(0.18);
session.triggerBurst();
session.advance(0.04, { paused: true });
const copied = session.inspect();
session.reset();
session.dispose();
```

`advance(dt,{paused})` tăng character mixer/action clocks và shot age/weight khi không paused. Pause giữ toàn bộ character clocks/weights/pose; effect globalclock và active-burst lifetime vẫn tiến theo dt, kể cả khi nhân vật đứng. Khi hết Shoot, beta0 trả hai rotation về **Run đang chạy**, không tự chọn state gameplay mới. End giữ zero-weight native clamped Shoot action; không tạo thêm action/mixer.

`triggerShoot()` rewind riêng Shoot, đặt age/weight0 và tăng bộ đếm review; base Run giữ time. Đây là restart tường minh, **chưa phải policy được chọn**. Lượt Worker kiểm retrigger ở character globaltime0,42s/shot age0,25s có **Muzzle jump0,7047509862732555m** khi beta bị đưa từ1 về0. Đây là một fixture hữu hạn, không phải global maximum; không claim C0/natural motion hoặc đã sửa jump của các study cũ. Thời điểm trong movie QA là fixture khác và phải đọc số đo riêng nếu có.

`reset()` reuse character root/mount/hai mixer và giữ hai global clocks; dừng actions, phát Run từ phase cấu hình, xóa shot/FX/counters. `dispose()` terminal/idempotent, stop+uncache cả hai root, detach cloned character/mount và clear group. Không dispose geometry/material dùng chung; cache/count/parent checks không chứng minh GPU, GC, heap hoặc performance.

`inspect()` chỉ trả plain-value copies: clocks, shot/burst, ba action time/weight/flags, markers và cached matrices/alignment/resource counts. Đọc không tick/sample/update world matrices. `paused` là flag của lần advance mới nhất. `getOwnedResources()` cung cấp live owned refs và ba derived clips cho renderer/reviewer **cảnh thử này**; không phải public runtime bridge. Các mutation/advance methods có diagnostic allocations và không được quảng bá như production hot path.

Input/mask/windows/phase và required source tracks/markers được kiểm trước cloning. Character/mount clone phải độc lập, detached và đủ marker/effect trước khi nhận ownership. Invalid dt/options hoặc commands sau dispose reject trước mutation; cleanup lỗi giữa construction chỉ tác động tài nguyên đã nhận sở hữu.

## Kiểm và tái lập

```sh
node 05-Assets/prototype-3d/review/kai-unit-k/single-rig-overlay-study/verify-study.mjs \
  /path/to/2D_platform_game /external/scratch
```

CLI dùng Three/GLTFLoader/SkeletonUtils đã cài trong repo và ghi `single-rig-overlay-audit.json` ra output ngoài repo. **21 nhóm kiểm Worker actual-GLB đạt**, gồm partition/source track identity, native Run oracle, full-weight Shoot quaternion sample, protected body/feet, active FX pause/resume, retrigger, endpoint return, near-end strict-range fixture,100 copied reads, invalid atomicity,20 reset/retrigger cycles, input/clone/construction faults và retained mixer cleanup.

Tại mẫu full-overlay, **6.216 skinned vertices** không nhận trọng số từ hai bone tay/phần dưới chúng khớp native Run với max gap0; **616 vertices** chịu ảnh hưởng tay được loại khỏi phép bảo toàn đó. Có232 protected local scalars/336 protected world-matrix scalars và Pelvis/FootL/FootR đối chiếu. Đây là sample hữu hạn, không continuous contact hoặc whole-skin/art acceptance. Imported source TRS/tracks/geometry/material signatures và source GLB/dependency bytes giữ nguyên; per-load UUID fingerprints chỉ dùng so before/after trong cùng lượt, không hứa whole audit byte-exact giữa các lần load.

[QA ST-22-66](../../../../../04-Dev-Plan/qa/ST-22-66/README.md) chứa review độc lập, browser/video/ảnh và parent checks. Không có provider/generation/credit/purchase, model Tripo mới, runtime integration hoặc quyết định G1 trong study này.
