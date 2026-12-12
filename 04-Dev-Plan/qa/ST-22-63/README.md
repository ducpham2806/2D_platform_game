# ST-22-63 · Vòng đời cảnh review Kai

**PASS kỹ thuật hữu hạn; DRAFT / REVIEW ONLY.** [Session adapter](../../../05-Assets/prototype-3d/review/kai-unit-k/lifecycle-study/README.md) sở hữu frozen62/p3 episode, native-reference rig, live base55 và fitted MuzzleBurst. Hủy/reset/dispose dọn state của cảnh thử; chưa tích hợp controller hoặc luật hủy trong game.

## Hợp đồng và điều chưa đạt

`advance(dt, expectedGeneration?)` dùng clock monotonic, trả fire trong `(previous,next]` kèm generation; dt0 không phát lại. `cancelAt(t)` trả fire đang chờ trong `(previous,t)`, chặn fire đúng t và tương lai, dọn episode/native/FX rồi hiện live base tại cùng clock. Fire đã được advance trả trước đó không thể thu hồi. Hai thứ tự gọi tại fire là hai fixture riêng.

`reset()` dọn mọi base/episode/FX cũ, tăng generation, dựng mới và bắt đầu clock0/eventcursor mới. Token generation cũ bị từ chối trước mutation. `dispose()` terminal/idempotent, root rỗng; advance/cancel/reset sau dispose bị từ chối. Cảnh thử không có seek/sample API. Source geometry/material/texture dùng chung không thuộc quyền dispose của adapter.

**Cancel là hard cut, không đạt C0:** trong25fixture Muzzle có thể nhảy **0,564617899800m** ở default giữa flash, t0,653333333333s. Riêng rapid movie dưới nhảy **0,561634874699m** tại t0,535s. Không nhầm hai trường hợp hoặc dùng cleanup PASS để nghiệm thu motion. Pelvis/Foot marker theo base trong mẫu; không kiểm lại toàn skin/contact/velocity liên tục.

## Kiểm độc lập

| Phạm vi | Kết quả hữu hạn |
| --- | --- |
| Worker |33checks,25fixtures,632trace/operation rows,64delivered-fire rows|
| Reviewer |36nhóm kiểm:9fixture riêng+27all-data;154snapshot/137rawpose riêng,551rawpose trong toàntrace|
| Reference đã nghỉ |733mixers/224mounts/509clonedroots: action/binding caches0, mount/root detached, FX hidden/defaultTRS restored|
| Rapid sống |Active13mixers → cancelled1livebase → disposed0;20resetepochs về cùng13active|
| Pose active/base |Actualcontrol gap0 trong mẫu; raw marker residual≤4,397e−14m/q≤4,966e−14; hardcutjump residual≤1,649e−14m|

[Review](independent/review.md) tự lập state/event oracle, so raw GLB FK và frozen62/55 controls; không lấy state formula của Worker làm oracle. Instrumentation giữ reference thật của các object cũ, đọc cache và parent trực tiếp; số đếm adapter báo không đủ thay phép kiểm này. Có72rejection dự kiến trong toàn dữ liệu, stale/invalid commands atomic, construction/reset failures và sharedresource listeners. Worker kiểm5fault paths; Reviewer có4fault fixture sau khi đã tạo resource. Quan sát29sharedgeometries/18materials/0textures,0disposeevents; không nhận đã đo texture/GPU release, GC, heap hoặc frame allocation.

Source clips/defaultTRS/tracks,19protectedfiles và năm runtime GLB giữ hash. [Parent reproduction](parent-reproduction.json) byte-exact JSON/gzip/ledger/operations; [12repro/guard checks](parent-verification.json). Khối dữ liệu giữ clock double thật, không ép các timestamp gần nhau thành cùng một event.

## Preview mới

[Movie control trái / lifecycle phải](media/shoot-lifecycle-vfx.mp4), H2641280×720/60fps,676frames/18stills,1.388panelreceipts gồm1.213characterposes và175disposedblank. Hai view3/4/side ×rate1/0,5,15endholdframes/segment. Mỗi segment và chuỗi still tạo hai session mới generation1.

| Wall time | Panel lifecycle bên phải | Control bên trái |
| --- | --- | --- |
|0..0,535s|Rapid A0,24/B0,28/C0,32; C fire0,5s|Cùng frozen p3 motion|
|0,535s|Cancel giữa flash, hardcut về livebase;1mixer, FXOFF|C flash tiếp tục|
|0,82s|Reset generation2/localclock0,13mixers|Clock tiếp tục0,82s|
|1,32s|Mẫu at/after C fire lần mới, local0,5000000000000001s|Tiếp tục lượt cũ|
|1,4s|Dispose tại local0,58s:0actor/mount/mixer|Control còn sống|

![Cancel: hard cut, FX bên phải tắt](media/frames/cancel.png)
![Reset: generation2, clock0](media/frames/reset.png)
![Lượt mới phát burst tại current Muzzle](media/frames/replay-burst.png)
![Dispose: root bên phải rỗng](media/frames/dispose.png)

Command schedule và từng return-events có trong report; các panel sau reset có clock khác nhau, không phải so pose ở cùng localtime. Ảnh replay-fire dùng literalwall1,32s vì `(0.82+0.5)-0.82` thấp hơn fire1ULP; dữ liệu giữ actual clock, không epsilon-bật flash hoặc gọi đây là exact equality. Frames ở sát lệnh cũng dùng actualwall double.

[Media review](media-review/README.md) kiểm operation/clock/generation/active versus rawbase/FX/visibility, encoded mapping và hình thực đã mở. Orchestrator đã mở bốn still cancel/reset/replay-burst/dispose của bản cuối. Source actor/captures hoàn tất trước attachmentFX; cancelled/disposed không còn episodeFX, chỉ currentselected effectiveflash được bật khi active. Đây là sampled visual evidence, không continuousplayback/art acceptance.

**Lỗi renderer đã sửa:** capture đầu FAIL do dynamic import tạo hai Three instances; thống nhất static Three import rồi recapture toàn bộ, bản cuối zeroerrors. Bản FAIL không được bàn giao; source/helper không đổi. Đồng thời sửa replay-fire witness sang phía at/after boundary nói trên.

## Bàn giao và chạy lại

```sh
node /path/to/lifecycle-study/run-lifecycle-study.mjs /path/to/repo /external/output
node /path/to/lifecycle-study/verify-study.mjs /path/to/repo /fresh/external/scratch
node render-lifecycle.mjs /path/to/repo /path/to/lifecycle-study /fresh/external/media
```

[Stamp](stamp.txt), [scope](review-scope.json), [checksums](SHA256SUMS), [game checks](game-checks.json), [native](studio-check.txt), [MCP](mcp-check.json), [provider](provider-status.json).890tests/77files và lint/format/build/docs/assets/native/MCP đạt; canvas ba board/92media, OhMyGame beta.5.12`ae465347` giữ nguyên. Cảnh báo Vite config-loader/bundle cũ; movie cuối không lỗi/cảnh báo browser.

OWR: Worker session/CLI; Reviewer lifecycle/resources/raw/allrows; Reviewer media; Orchestrator repro/render/canvas/integration. Catalog3D0/cloudsign_in_required; chưa model/rig Tripo mới, không generation/balance/credit/mua gói. Tiếp theo đối chiếu pause/retry/chuyển phòng hiện có với lifecycle trước đường tích hợp một rig; art/aim/contact/fullcontroller/runtime/performance/G1 còn chờ.
