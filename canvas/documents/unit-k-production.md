# Kai / Unit-K · hợp đồng sản xuất và kiểm nhập

Board `kai-unit-k` dùng concept anh chọn ngày 03/12/2026: thân gọn, giáp sứ trắng và xanh dầu, visor cyan, vai trái lớn, pháo tay phải và bàn tay trái. Ảnh concept và bốn góc đã được mở để đối chiếu. Bốn góc là ảnh sinh từ concept, chưa phải chứng cứ một mesh có cấu trúc đúng.

## Trạng thái bàn giao

- Concept, tờ quay và bốn PNG tách góc đã lưu trong repo, có SHA-256.
- Hai node Tripo mới chỉ lưu cấu hình. Chưa có yêu cầu tạo model, rig hoặc animation nào được gửi trong đợt tích hợp này. Không có job hay đầu ra giả trên board.
- Hai VFX có nguồn `.blend`, script, GLB và ảnh xem Blender. Đây là bản nháp cục bộ từ phiên trước, chưa kiểm trên rig Tripo hoặc trong game.
- Kai đang chạy trong `game/public/assets/prototype3d/kai.glb` được giữ nguyên. Board chuẩn bị một ứng viên để duyệt sau.

## Nạp bốn góc đúng thứ tự

OhMyGame tại commit `ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b` ánh xạ ảnh theo `VIEW_NAMES` trong `src/daemon/tripo-provider.ts`:

| Vị trí trong `images` | Góc của nhân vật | Node |
| --- | --- | --- |
| 1 | Trước | `unit-k-front` |
| 2 | Bên trái | `unit-k-left` |
| 3 | Sau | `unit-k-back` |
| 4 | Bên phải | `unit-k-right` |

Thứ tự này khác cách sắp các ô trong tờ quay và hướng dẫn Studio cũ. Giữ nguyên thứ tự tham chiếu trong node `unit-k-tripo-model`; không nạp toàn tờ nhiều nhân vật vào một ô.

Node model chọn rõ Tripo P1 (`P1-20260311`), 4.000 mặt, texture và PBR, theo catalog trong bản OhMyGame đã ghim. Đây là cấu hình khởi đầu cho một lượt thử, không phải cam kết chất lượng hoặc xác nhận tài khoản có quyền dùng model. Kiểm khả dụng và số dư trên kết nối Tripo trước khi gửi.

Nhánh tạo model từ ảnh của adapter Tripo không gửi prompt hay tùy chọn pose. Tạo hình và tư thế phải thể hiện ngay trong ảnh đầu vào. Đăng nhập Tripo Studio trong Chrome không tự cấu hình Tripo API key cho OhMyGame. Không lưu khóa vào board, repo, provenance hoặc nhật ký.

## Mesh → rig → animation

Chạy riêng node mesh trước. Đối chiếu mũ, vai trái, bàn tay trái, nòng pháo phải và độ gọn của thân ở các góc trước khi chạy node animation.

Node `unit-k-tripo-animate` chọn kết nối `tripo/connection`, rig `v3.0-20260909`, loại `biped`, `animateInPlace: true`. Năm preset được lưu là `preset:idle`, `preset:run`, `preset:jump`, `preset:fall` và `preset:shoot`. Adapter thực hiện rig-check, rig rồi retarget. Tên và chất lượng clip GLB thực tế phải được kiểm sau khi tải xuống.

`heightMeters: 1.7` là giá trị khởi đầu cho biểu mẫu, chưa phải chiều cao mesh đã đo. Adapter Tripo ở bản này không chuyển giá trị đó tới API, vì vậy cần đo và chuẩn hóa scale trong bước nhập. Tripo xuất hướng trước `+X`; game cần `+Z`, `+Y` hướng lên và gốc tại chân. Đổi trục trên bản sao bằng DCC hoặc scene parent phù hợp và kiểm lại skin, clip, mặt đất và socket; không sửa riêng từng bone rồi giả định hoạt ảnh còn đúng.

Runtime yêu cầu đúng bảy tên `Idle`, `Run`, `Jump`, `Fall`, `Land`, `Dash`, `Shoot` và socket `Muzzle`. Hai clip **Land và Dash chưa có preset tương ứng trong catalog Tripo v3 của bản này**, cần dựng hoặc retarget riêng. Socket phải ở tâm nòng pháo, theo `Forearm.R`. Các clip phải cùng rig, bắt đầu từ 0 và không làm trôi root.

## VFX nháp

| Asset | Nguồn | Clip | Thời lượng | Vai trò dự kiến |
| --- | --- | --- | --- | --- |
| `Unit-K-MuzzleBurst.glb` | Blender 4.3.2 | `MuzzleBurst` | 0,20 s | Gắn `Muzzle`, hướng nòng +Z |
| `Unit-K-DashWake.glb` | Blender 4.3.2 | `DashWake` | 0,30 s | Theo gốc chân, vệt kéo về −Z |

Đã có [study gắn VFX lên rig phục hồi](unit-k-vfx-fit.md), với nguồn Blender, ảnh/video, kiểm socket/scale độc lập và sáu mẫu dựng hình Three.js. Socket Muzzle của rig phục hồi dùng +Y cục bộ; phải đo lại khi nhận rig Tripo. Đây chưa phải kiểm VFX trong gameplay. Khi tích hợp, kiểm nhịp bắn/lướt, pause/retry, hiệu suất, và độ rõ của vùng cảnh báo đòn Thorna. VFX không dùng Tripo, không mang rig humanoid và không được đưa vào node rig.

## Cổng nhận asset

1. Lưu kết quả Tripo mới vào thư mục ứng viên, kèm task ID, model/rig version, checksum, số liệu GLB và ảnh kiểm. Giữ bản nguồn trước xử lý.
2. Kiểm tạo hình, hướng trục, kích thước, gốc chân, weights và các khớp. Kiểm đủ bảy clip và `Muzzle`; bổ sung Land/Dash còn thiếu.
3. Dùng cổng asset hiện có và chạy trong cả Trạm phản lực lẫn trận Thorna. Ảnh concept hoặc schema hợp lệ không thay cho kiểm tạo hình/hoạt ảnh trong game.
4. Chỉ thay runtime sau khi ứng viên qua các bước trên. G1 chơi thử vẫn giữ quy trình hiện hành.

Nguồn và SHA của bộ đầu vào: [provenance](../../05-Assets/prototype-3d/review/kai-unit-k/ohmygame-inputs/provenance.json) · [checksum](../../05-Assets/prototype-3d/review/kai-unit-k/ohmygame-inputs/SHA256SUMS.txt). Tệp tham chiếu nhà cung cấp: `docs/3d-providers.md`, `src/daemon/tripo-provider.ts`, `src/shared/model3d-operations.ts` trong repo OhMyGame tại commit đã ghim. Chưa có xác nhận API trực tiếp hoặc chi phí từ tài khoản.

## Variant local bổ sung Shoot

[ST-22-50](../../04-Dev-Plan/qa/ST-22-50/README.md) có variant nháp từ rig phục hồi với Shoot author local và preview MuzzleBurst, giữ nguồn/clip cũ. Variant này có 5/7 tên clip runtime, còn Fall/Land; các bước/preset Tripo ở trên vẫn chưa chạy. Không xem kiểm kỹ thuật của variant là nghiệm thu Tripo, tạo hình, gameplay hoặc G1.

[Variant Fall ST-22-51](../../04-Dev-Plan/qa/ST-22-51/README.md) tiếp tục trên bản sao Shoot: mười clip, 6/7 tên bắt buộc, còn Land. Đây là loop root-fixed local, không phải animation Tripo hoặc falling physics mới. Các variant/source trước giữ nguyên; nghiệm thu tạo hình, gameplay và G1 còn chờ.

[Land recovery nháp ST-22-52](../../04-Dev-Plan/qa/ST-22-52/README.md) đã thêm đúng tên còn thiếu trên bản sao riêng; đủ bảy tên không thay duyệt mỹ thuật, contact/slide, blend hoặc model đúng concept. Gốc asset/runtime giữ phạm vi đã ghi.

[Pha giữ chân Land ST-22-53](../../04-Dev-Plan/qa/ST-22-53/README.md) có finite target-lock ở nửa sau trên variant riêng, còn đánh đổi nhịp thu chân. Không đổi model đúng concept, source, runtime hoặc nghiệm thu world contact/G1.

[Moving-source blend ST-22-54](../../04-Dev-Plan/qa/ST-22-54/README.md) kiểm helper linear/quintic trên rig có sẵn. Tách 24 preset ngắn hữu hạn và tám ca overlap plant NEEDS WORK; chưa chọn thời gian state hoặc thay model đúng concept/runtime/G1.

[Retiming ST-22-55](../../04-Dev-Plan/qa/ST-22-55/README.md) xử lý tám ca fade dài trên variant helper riêng bằng clock target chậm hơn; giữ requested fade, plant/recovery trễ0,21s. Chỉ nghiệm thu dữ liệu hữu hạn, chưa chọn policy runtime/contact/G1 hoặc có model đúng concept mới.

[Shoot overlay ST-22-56](../../04-Dev-Plan/qa/ST-22-56/README.md) giữ base thân/chân khi chỉ tay phải bắn và gắn MuzzleBurst nguồn vào socket chuyển động. Đây là partial-body interruption review; repeated/full-state cancellation, aim/contact/mỹ thuật và policy runtime/G1 còn chờ.

## Shoot liên tiếp · restart và queue

[ST-22-57](../../04-Dev-Plan/qa/ST-22-57/README.md) có16profile/88kiểm độc lập và7.064Workerrows đối chiếu raw. Hai policy giữ thân/chân theo base trong mẫu; restart có worstMuzzlejump559mm tại cut, queue giữ toàn clip nhưng default B trễ0,4s. Preview692frame+19still dùng MuzzleBurst nguồn, chỉ active rig/mount hiện. Đây là cloned-rig review adapter hữu hạn, không runtime architecture/weapon cadence hoặc full-state cancellation. Model/GLB cũ nguyên vẹn, Tripo mới vẫn chờ provider; contact/mỹ thuật/G1 chưa duyệt.

## Shoot pose carry · C0 tại điểm thay shot

[ST-22-58](../../04-Dev-Plan/qa/ST-22-58/README.md) dùng captured local pose của hai quaternion tay, easing sang incoming live pose0,06/0,12s. 126 kiểm/24profile và9532Workerrows có review raw độc lập; candidate giữ C0 cut trong mẫu, body/feet theo base. Fire/VFX lịch nguồn, bridge kết thúc trước aim/fire. Preview hard restart/carry có548frame+19still/currentMuzzle. Chỉ adapter nhiều rig để review; không bảo đảm vận tốc/C1, mỹ thuật/contact/weapon policy/fullstate/runtime/G1. GLB nguồn giữ hash, model Tripo mới chờ provider.

## Velocity audit · pose liền chưa là vận tốc liền

[ST-22-59](../../04-Dev-Plan/qa/ST-22-59/README.md) đo trên nguyên ST58:91kiểm/34profile/51seam/7h,4.284pose+4.284metric rows và72ledger đối chiếu raw độc lập. Muzzle jump0 nhưng velocity gap default0,307m/s, rapid B8,290/C1,735m/s. Ba biểu đồ có PNG/SVG/hash; × đen là potential boundary crossing, không phải nghiệm thu C1. Marker body/feet theo base; không kiểm toàn skin velocity. Motion/video/GLB/runtime cũ giữ nguyên, provider Tripo còn chờ; tiếp theo thử nối mang cả pose và vận tốc outgoing, trước art/contact/G1.

## Velocity carry · candidate giữ outgoing pose và vận tốc góc

[ST-22-60](../../04-Dev-Plan/qa/ST-22-60/README.md) thêm constant angular prediction/quintic blend, tái dùng frozen factories và native aim/fire. 288kiểm/55profile; finite Muzzle gap default2,736e−5m/s, rapid6,634e−6/1,932e−5m/s. Selected body/skin/feet/cut/aimfire bảo toàn trong mẫu; raw integrity18.809mẫu giữ tradeoff rapid arc khác oldcontrol345,121mm tại0,35s. Hai video default/rapid mới có1.054frame/39still, raw/encoded/sampled review; chưa natural motion/C1/contact/runtime/G1. Model/GLB cũ nguyên hash, Tripo mới chờ provider.

## Integrated prediction taper · ST-22-61

[ST-22-61](../../04-Dev-Plan/qa/ST-22-61/README.md) giữ bridge0,12s, nativeaim/fire và frozen controls; tích phân rate(1-u)^p, p1/p3, cap predictiontime0,03s cho p3.327corechecks/52profiles/92seams; all7.728pose+7.728metric+112ledger raw đối chiếu. Max rapid deviation vs oldC0 giảm345,121→170,308mm (~50,65%); vẫn khác constant192,716mm tại0,36s. Own C0/body/selectedskin/feet/native giữ trong mẫu, finite gap default/rapid≤2,719e−5m/s tại h1/15360; raw dense17.836samples là matrix/arc proof riêng. Hai movie mới1.054frames/41stills constanttrái/taper3phải có raw/encoded/sampled visual review, không hiển thị oldC0. Chưa naturalmotion/C1/C2/contact/fullstate/runtime/G1; predictionrate không là postblend velocity. Tripo model/rig mới còn chờ provider.

## Muzzle aim reference · ST-22-62

[ST-22-62](../../04-Dev-Plan/qa/ST-22-62/README.md) giữ motion61, thêm native coordinator riêng và current/native +Y guides2m.52profiles/19.276trace/112ledger kiểm raw; rapid taper3 max22,880° vs native, constant35,962°; toànprofile cùng59,927° tại commoncut, không nhận cải thiện mọiaim. Ngoài ownbridge/activeaimfire/flash gap0 trong mẫu. Hai video mới constanttrái/p3phải có cyan-current/amber-native guides; geometry Float32/encoded/sampled review, không là projectile/range/target/hit. Motion/FX receipts đồng nhất61; art/targetaim/contact/fullstate/runtime/G1 còn chờ, model/rig Tripo mới bị provider chặn.

## Review session lifecycle · ST-22-63

[ST-22-63](../../04-Dev-Plan/qa/ST-22-63/README.md) sở hữu frozen62/p3 episode/native/FX và livebase55, hủy/reset/dispose với generation/eventclock rõ.33Workerchecks/36Reviewergroups,25fixtures/632trace/64fires; reference thật733retiredmixers/224mounts/509roots caches0/detach. Rapid13mixers→cancel1→dispose0,20resetepochs ổn định; sharedsource không dispose. Hardcancel có Muzzlejump0,564618m trong fixture, không C0/naturaltransition/gamepolicy. Một movie676frames/18stills minh họa cancel/reset/replay/dispose, raw/encoded/sampled review; fullcontroller/GC/GPU/perf/art/G1 và model Tripo mới còn chờ.

## Runtime diagnostics · ST-22-64

[ST-22-64](../../04-Dev-Plan/qa/ST-22-64/README.md) thêm `cv3d().kaiPose` chỉ với `debug=1`: copied clip/clock/root/action/flash, không mở rộng bridge OhMyGame. Runtime dùng một mixer: pause giữ authored clock nhưng flash/yaw tiếp tục; retry reset Idle/shot counter và giữ mixer clock; roomlinks tạo document mới. Test GLB thật và built smoke PC/Pixel7 hai phòng × model/gray là bằng chứng quan sát, không BFcache/dispose/GPU/perf/G1. ST63 nhiều rig/cancel hardcut không gắn trực tiếp vào game. Catalog local hiện không kết nối được; chưa xác minh login/credit/job Tripo mới và không gửi generation. Tiếp theo adapter một rig trong cảnh thử riêng; model đúng concept/art/contact/motion vẫn chờ duyệt.

## Single character rig · ST-22-65

[ST-22-65](../../04-Dev-Plan/qa/ST-22-65/README.md) có cảnh thử native full-body từ Land-Plant, một character mixer và một fittedFX mixer (hai tổng). Chỉ explicit clip/burst commands; source MuzzleBurst~0,20s không đổi cue0,09s trong game. Pause giữ character clock, effect tiếp tục; retry reuse/Idle reset, dispose dọn action/binding/parent, không GPU/GC claim. Preview79frames/8stills và actualGLB review kiểm hữu hạn; chưa parity overlay/retiming/taper hoặc art/contact/controller/G1. Nguồn/GLB/runtime giữ nguyên; tiếp theo mask Shoot trên một rig trong cảnh riêng. Catalog hiện connection-refused, publicMCP không kích hoạt lại sau ST64 app could not start; chưa model/rig Tripo mới hoặc credit/generation.

## Single-rig arm mask · ST-22-66

[ST-22-66](../../04-Dev-Plan/qa/ST-22-66/README.md) tách3action từRun/Shoot: body Run weight1, hai quaternion tay phải blend Run→Shoot, vẫn mộtcharacter mixer cộngmộtfittedFX mixer. Protectedbody/feet/6216skinvertices khớp nativeRun trong mẫu; burst riêng~0,20s không đổi gamecue0,09s. Pause/retry/dispose và previewPC/touch kiểm hữu hạn. RetriggerfixtureMuzzlejump0,704751m chưaC0/art/gamepolicy. Nguồn/runtime giữ nguyên; tiếp theo outgoingarm posecarry trên một rig trước duyệt motion. Catalog vẫn không phản hồi; không activationMCP/generation/credit hoặc modelTripo mới.

## Single-rig pose carry · ST-22-67 · Snapshot bàn giao

[ST-22-67](../../04-Dev-Plan/qa/ST-22-67/README.md) lưu outgoing local arm pose khi ngắt Shoot, slerp sang current native pose qua0,12s; restore cachednative trước lần mixerupdate tiếp để tránh feedback từ rendered override.15selfchecks và pairedPC/touchsamples cutjump→0, body giữRun/sau bridge khớp control. **Reviewđộc lập NOT VERIFIED:** Worker hết workspaceagentcredit, sau reconnect không có reviewerartifact; parent dùng fallbacktuần tự, không coi self-review là độc lập. Nguồn/GLB/runtime giữ; chưa velocity/C1/aim/contact/art/G1. Catalog vẫn không kết nối, khônggeneration/refill/purchase hoặc modelTripo mới.

## Review độc lập frozen pose carry · ST-22-68

[ST-22-68](../../04-Dev-Plan/qa/ST-22-68/README.md) bổ sung fresh independent review cho frozen67 tại `afa36f2`:18coregroups/136poses bằng raw glTF quaternion/FK/skin oracle;6mediagroups/162pairedrows/148live×14nodes.9PNG đã mở,3MP4/7PCstills/10hstackhalves đối chiếu encoded. Candidate cutjump0 ở core và movie fixture riêng; protected/native outsidebridge pair gap0 trong rows. Không tìm thấy defect helper trong phạm vi này. Snapshot67 và nhãn pending lịch sử giữ nguyên; QA68 là trạng thái review hiện tại. Chỉ thêm QA file node, vẫn3board/98media, không generation/layout/job changes.

Unit-K model/motion vẫn DRAFT: chưa velocity/C1/C2/wholeC0/natural motion/aim/contact/art/runtime/G1. Tiếp theo đo vận tốc tại retrigger trên frozen67; không suy kết quả velocity của study nhiều rig sang adapter này. Catalog curl7; Tripo login/credit/jobs chưa xác minh, publicMCP không kích hoạt lại sau app-start error. Không tạo asset/model mới hoặc mua credit.

## Single-rig finite velocity diagnostic · ST-22-69

[ST-22-69](../../04-Dev-Plan/qa/ST-22-69/README.md) giữ nguyên helper67 đã review68;10unpausedprofiles/19seams/4h,456pose+456metricrows,20Workerchecks và parent byte-repro. Pause/FX là fixture riêng. Defaultgap giảm theo h; rapid.34 còn6,9411m/s và recursive.46 còn5,0024m/s ởfinesth dùcutjump0. NativeRun branch vectors/keys tách inheritedsourcecusps, không trừ hai gapnorm để gọi isolatedcarryerror. Independent review17groups đạt hữu hạn.

Ba biểu đồ QA mới đã mở: Muzzlehseries/ArmR-ForearmRrate/rawbranchstencil; manifest trỏ rawrow IDs, PNG+SVG chuẩnmatplotlib. Chỉ append3plotrefs+1QA node,3boards/101media; existingassets/layout/jobs giữ. Đây là diagnostic references, không model/animation/VFX production. Chưa C1/C2/wholeC0/aim/contact/art/runtime/performance/G1; tiếp theo cân nhắc velocity carry trên một rig với sourcebaseline/trade-off kiểm riêng. Catalogcurl7, Tripo login/credit/jobs chưa xác minh; không generation/purchase.

## One-rig tapered angular velocity carry · ST-22-70

[ST-22-70](../../04-Dev-Plan/qa/ST-22-70/README.md) fork67 thành candidate riêng: capture actualpose và authoredlocalspatialrate từ4Float64sourceinterpolants, predict bằng integratedtaper3 rồiquinticblend0,12s→currentnative. Không seekmixer/clonepertrigger/historygrow; mộtcharacter+FXmixer. Same-time/near-start/adaptive/tinyh và pausedShoot cómetadata rõ; pausegiữauthoredrate, không wall-time velocity0. Reset/dispose/invalid/readpurity/cache được kiểm.

25Workercategories/23independentcore;912pairedposes/metrics +131trajectoryrows. Rapid.34 finestgap6,9411→2,0437e−5m/s nhưng sampledarcmax145,577mm; default không cải thiện, independentfinerholdoutnonmonotonic. Không C1/art/G1acceptance. NewpairedPC/Pixel7raw/movies/stills và comparisonplot đã capture, mediareview6groups đạt. Chỉ append3QAmedia+1file,3boards/104media; source67/69/GLB/runtime/layout/jobs giữ. Tiếp theo current/native hướng nòng/cue và trade-off trước chọnprofile; catalogcurl7/Tripochưaxácminh, khônggeneration/purchase.

## Same-time native aim/cue diagnostic · ST-22-71

[ST-22-71](../../04-Dev-Plan/qa/ST-22-71/README.md) bổ sung observer chỉ đọc, không rig/mixer mới: copied native masked FK cùng thời điểm, normalized world Muzzle +Y và guide2m. Frozen67/70/GLB/runtime giữ.10profiles×2 +manual pause/FX fixture riêng,7.688trace/322ledger;10core self-groups/5repro-guardgroups đạt,3outputs byte-identical.142frozenfiles/6roots nguyên.

Rapid maxangle pose67 17,622° vsvelocity70 30,194°; source aim→fire/flash-age và ngoài carry gap0 trong mẫu, manualBurst sớm có thể còn khác hướng.2m không là range/target/miss/hit; source annotation không dispatch. Hai PNG+SVG từ raw đã mở, chưa new model/animatedguide render. Parent serial fallback vì workspace agent hết credit; fresh independent review NOT VERIFIED, không OWR PASS. Cần audit độc lập71 trước preview/chọn profile; chưa aim/contact/art/C1/runtime/G1.

## Native guide3D preview · ST-22-72 · DRAFT

[QA72](../../04-Dev-Plan/qa/ST-22-72/README.md) chuẩn bị preview độc lập khi review71 còn bị chặn. Frozen71 observer +67/70 helpers giữ nguyên, không actor/rig/mixer tham chiếu mới. Cyanliềnactual/amberđứtnative2m là debug overlay depthtestfalse, không raycast/range/target/miss/hit. Hai variant capture riêng,1character+1FXmixer mỗi lượt,81rows/74live,11PNG/3MP4; sidebar tách source age annotation và actual manualFX.

9selfgroups/rawGLBTRS-FK/Float32buffers và12encodedcomparisons đạt; actor/FX/clocks khớpfrozen70, guide/actor/stats/button không bị cắt trong mẫu PC/touch. Parent đã mở keyframes/encodedcomparecut. Retainedgzip replay tái lập audit/media bytes; không performance hoặc mỹ thuật/contact/targetaim/C1/runtime/G1 acceptance. Fresh review71+72 NOT VERIFIED (prioragentcredit chưa có bằng chứng refill); chưa chọnprofile.

## Fresh independent review71/72 · ST-22-73

[QA73](../../04-Dev-Plan/qa/ST-22-73/README.md)/freshstudio_qa đã kiểm source/rawGLB/cue/plots vàsource/raw/encoded/visual72:20PASS(18nhóm riêng+2sharedCLI),0lỗichặn;2scope ngoài review NOT VERIFIED.7.688trace/322ledger và162mediarows tính lại; observer9groups,Chromium8selectedframes/UI0errors và12encodedcomparisons. Native71rawGLB FK residual8,667e−8 tại age5,55e−17/tinyweightnormalize được khai báo, không exactness/C1.

Bốn runner/43pins được parent reproduce,4reports byte-identical.227oldfiles/6runtime roots nguyên; chỉ append QAfile node, không thêm/sửa asset/layout/jobs. CaptionNOTVERIFIED/credit trong media71/72 giữ lịch sử; review73 là trạng thái kỹ thuật hiện tại. Model/motion/preview vẫn DRAFT; sourceclock authored ages vsglobalclocks và hidden-retained debuggeometry sau dispose rõ, không GPU/GC/performance/art/target/contact/profile/runtime/human/G1 acceptance.

## Shorter bridge0,08 experiment · ST-22-74 · DRAFT

[QA74](../../04-Dev-Plan/qa/ST-22-74/README.md) chọn trước một durationcandidate.08 vsfrozen70.12; exactJSONclone chỉđổiT, hai variant importcùnghelper92/sourceGLB/envelope/observer71. Không helperfork hoặc chọn runtime/gamepolicy.10profiles×2/23receipts/19seams/4h+4holdouts,960poses/960metrics; denseunioncảhaiT,7.784trace/322cues/3.841pairedtrajectories/5.346uniform-grid rateintervals.

Rapid samplednativeangle30,194→23,638°/tipgap1,371627→1,080564m, nhưng defaultfiniteconfiguration socketrate6,889→10,704m/s vàfinestbranchgaps córegression; finerh khôngmonotonic. Proxy rate không instantaneous/game speed/smoothnessbound,2m khôngtarget/range/miss/hit; khôngwinner. ProtectedPelvis/feet vàclocks giữ; pairedPC/touch/11PNG/3MP4 +plot đọc được, sourcecaptionpending là trạng thái lúc capture. Model/motion/art/contact/controller/runtime/performance/human/G1 vẫn DRAFT; xemQA74 cho freshreview cuối.

Fresh independent74 đã kiểm28groups(27riêng+1supplementalsharedCLI),0lỗichặn,2scope NOT VERIFIED; raw/config/flags/summary/session/media/10plotseries/freshPC-touch/visual đạt hữu hạn. Parent5reports byte-identical. Pendingcaption là lịch sử; kết quả vẫn mixed, khôngwinner/C1/art/G1claim vàkhôngpromote runtime.

## Phòng đối chiếu tương tác · ST-22-75 · DRAFT

[Phòng review riêng](../../05-Assets/prototype-3d/review/kai-unit-k/bridge-review-room/README.md) hiển thị control bridge 0,12 s và candidate 0,08 s cùng lúc, cùng camera/timeline 30 fps. Cả hai giữ helper70, observer71 và GLB/VFX đã ghim; không thay game entry hoặc chọn profile. Có 11 kịch bản, play/pause xem, ±1 frame, scrub/restart, bật/tắt guide và tải ghi nhận JSON cục bộ với hash nguồn/frame/scenario cùng trạng thái DRAFT_OBSERVATION_NOT_APPROVAL.

Hai character rigs + hai FX mixers = 4 mixer tổng; template/material riêng mỗi panel. Seek ngược/đổi kịch bản dispose phiên cũ; renderer/template/guide giữ trong trang, không claim GPU/GC/performance. Pause trong fixture giữ nhân vật nhưng FX chạy; pause xem giữ timeline. Guide 2 m không là tầm bắn/target/miss/hit. Ảnh PC và Pixel7 ngang giả lập đã mở, bố cục đọc được; ảnh concept đúng là toàn thân trước/sau cùng chi tiết mũ/pháo, không phải bốn full-body views. [QA75](../../04-Dev-Plan/qa/ST-22-75/README.md) có 19 nhóm Worker self-check và 13 nhóm fresh Reviewer PASS (12 kỹ thuật + 1 quan sát ảnh), 0 NEEDS WORK; 158 dòng manual khớp frozen74, 25 lượt đổi/seek, export/PC/cảm ứng giả lập đạt hữu hạn. Hai scope ngoài phạm vi vẫn NOT VERIFIED. Công cụ hỗ trợ thu nhận xét art/motion/aim; model/motion/VFX vẫn DRAFT, chưa human/profile/runtime/G1 acceptance. Không gửi job/provider hoặc mua gói.

## Góc kiểm mũ/pháo và zoom · ST-22-76 · DRAFT

[Bản room riêng](../../05-Assets/prototype-3d/review/kai-unit-k/bridge-inspection-room/README.md) giữ frozen75 và toàn bộ model/clip/VFX/helper/config, thêm bảy preset camera dùng chung: góc75, trước+Z/sau−Z/bên±X, chi tiết mũ/pháo; zoom0,75–1,50× và reset view. Hai camera cùng pose/target; target cố định từ canonical control70 frame0/Runphase0,12, đo actual deformed vertices của sáu skinned meshes, vùng Helmet/ForearmR weight>0,5. Body height đo1,707377m chỉ là source bounds, không kiểm contact hoặc scale runtime. Không tự bám từng panel/từng tư thế; cận cảnh cố ý cắt thân, pose khác hoặc zoom lớn có thể ra khỏi crop.

Đổi view chỉ đổi camera, không điều khiển timeline/session. JSON nháp gắn preset/zoom/anchor/model-config hashes và camera pose/target/up/FOV/near/far với frame/scenario. Ảnh final đã mở: frame0 thấy chi tiết mũ và vỏ/miệng pháo; góc sau Pixel7 ngang giả lập frame13 thấy cả hai actor. Camera vẫn dùng ánh sáng nguồn cố định nên góc sau tối hơn; đây không là duyệt màu/art. [QA76](../../04-Dev-Plan/qa/ST-22-76/README.md) có13Worker selfgroups và18fresh reviewPASS(17kỹ thuật+1quan sát ảnh),0NEEDS WORK/2scope ngoài NOTVERIFIED.39pins/21filebundle,158manualrows exact,30projectioncases/21viewzoom invariance; đo GLB độc lập residual≤5,56e−16m, không occlusion/art proof; công cụ/model/motion/VFX giữ DRAFT, chưa art/profile/runtime/performance/human/G1. Không provider/job/mua gói.

## Gói ghi nhận tạo hình có nguồn · ST-22-77 · DRAFT

[Gói 16file](../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/README.md) dùng nguyên room76 để chụp6góc model thật và đối chiếu concept chính/bốn ảnh phụ; [8ghi nhận](../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/findings.md) gồm6quan sát AI nháp về mũ/visor/vai/pháo/nhóm màu/lưng và2mục NOT VERIFIED về chi tiết bàn tay/tỉ lệ trung tính. Mỗi mục có ref/capture/hash/vùng ảnh, quan sát, câu hỏi, giới hạn và việc cần người duyệt. Không thu human feedback, không có art/profile/G1 approval. Hai panel cùng một GLB và cùng pose ởframe0, không là so hai model hoặc chọn bridge.

Ảnh là Runphase0,12/zoom1/guideẩn/FXchưaphát, PC1280×800 CSS. Pose/ánh sáng/phối cảnh khác concept; không đo tỉ lệ pixel/IoU/palettehex hoặc suy mesh hỏng từ đường tối mũ. Bốn ảnh phụ sinh từ concept không chứng minh một mesh bất biến. Inventory tách1rawmesh/6primitives→6SkinnedMeshes,6.832vertices/3.626triangles,13joints;11clip tổng chứa7tên runtime,6material records/0textures-images. Raw Muzzle parent Forearm.R, loader ForearmR; sốjoints không chứng minh ngón, membershipclip không là nghiệm thu motion/asset gate.

[QA77](../../04-Dev-Plan/qa/ST-22-77/README.md) có9evidence reviewPASS(8kỹ thuật+1visual/challenge8ID),0NEEDS WORK sau1S3linkfix;47filepins+1canonicalGitblob.6quan sát giữDRAFT/2mục giữNOTVERIFIED,0human/art approvals;3freshcapture củaReviewer khớp PNG/pose/clock/observer76; Parent đã tái lập8output(report/inventory/6PNG) nguyên byte trong cùng môi trường và mở đủ5ref/6capture. Nguồn76/helper/model/clip/VFX/runtime giữ, các nhận xét đều cần người review chốt; không tạo job/provider hoặc mua gói.

## Native Idle@0 và cận tay trái · ST-22-78 · DRAFT

[QA78](../../04-Dev-Plan/qa/ST-22-78/README.md) và [gói nguồn](../../05-Assets/prototype-3d/review/kai-unit-k/idle-hand-review/README.md) bổ sung 4 góc toàn thân, 2 góc cận cẳng/bàn tay trái từ clip gốc Idle tại 0 s. Một owned rig/mixer/action, không overlay/FX hoặc wall-time advance; source model/material/clip/helper/runtime và findings77 giữ nguyên. Hai follow-up cho ART77-06/07 là bằng chứng mới chờ người review, không tự đổi trạng thái cũ.

Ảnh dùng cùng pose/ánh sáng; khung đo từ posed vertices. Dải thấp 45%Y của Forearm.L là heuristic lấy khung, không phân đoạn ngón. Hai ảnh cận còn bóng/che khuất; Idle@0 không được xác minh neutral/T-pose/bind pose. Không suy duyệt tỉ lệ, màu, cấu tạo tay, mọi pose, contact, profile, runtime hoặc G1. Catalog local curl7; Tripo login/credit/jobs chưa xác minh, không generation hoặc mua gói.

Fresh Reviewer9 nhóm kỹ thuật PASS, 0 product defects trong phạm vi;3 nhóm quan sát ảnh vẫn DRAFT,12ảnh đã mở. Parent capture9outputs và Reviewer6JSON+3PNG khớp byte cùng môi trường. Raw endpoint/bounds/camera residual0, independent NDC≤1,34e−15; giữ raw quaternion length residual≤3,49e−8, không general exactness hay art approval.

## Bàn giao DCC editable import · ST-22-79 · DRAFT

[QA79](../../04-Dev-Plan/qa/ST-22-79/README.md) và [gói DCC](../../05-Assets/prototype-3d/review/kai-unit-k/dcc-review-handoff/README.md) có bản `.blend` nhập từ GLB Land-Plant11clip: 1modelmesh/6832vertices/3626triangles,13deformbones/6materials/11mapped actions130Fcurves mỗi action. Helper Icosphere của importer tách khỏi model; opening state frame0/no active action/11NLA muted/reference display. Đây là bản import editable, không khôi phục authoring history/IK-control rig gốc hoặc xác minh neutral/Tpose/bind. Hai ảnh Workbench đã mở, không PBR/game-light/art approval.

Tọa độ sau mapping(x,y,z)→(x,−z,y) có max component difference1,5422701835632324µm;10µm chỉ diagnostic bound chọn sau đo. Full curve/event/PBR/roundtrip và các chứng minh C0/C1/aim/contact của GLB chưa được chuyển sang Blender. Source GLB/78/helper/clip/VFX/runtime nguyên, không export GLB mới; metadata cue/plant giữ để tham chiếu, không dispatch. Tiếp theo họa sĩ Save As bản làm việc mới để chốt tay/tỉ lệ theo concept, mọi ứng viên vẫn qua asset gate/hai phòng trước runtime.0human/art approvals,G1 mở; catalog local curl7,Tripo login/credit/job chưa xác minh, không generation/purchase.

Review79 chưa hoàn tất: fresh agent hết workspace credit sau partial automated18groups, không có final visual receipt/stamp/independent approval. Root serial fallback18checks vàRun/Dash2samples/reset đạt;4stableJSON exact, report chỉ khác PNGhash do Date/RenderTime metadata (RGBA khớp trong cặp). Không tính root là Reviewer độc lập. Gói13files frozen, ưu tiên freshreview khi credit sẵn trước việc asset mới; không refill/purchase.

## Fresh independent review frozen DCC79 · ST-22-80

[QA80](../../04-Dev-Plan/qa/ST-22-80/README.md) hoàn tất review kỹ thuật/bằng chứng cho imported editable DRAFT:18CLIgroups PASS/0needs-work, ownsmallbpy/methodaudit không cộng nhóm trùng,1DRAFTvisualreceipt/3ảnh thực mở, finalconclusion/stamp/bundle20files. Frozen13sourcefiles/QA79/story79 vàcreditblockedlabel lịch sử nguyên; kết luận hiện tại ở80. Parent2portablecommands khớp5stableJSON vàRGBApair, không tính root reviewer thứ hai.

Residual1,542µm/posthoc10µm bound là diagnostic; reader/ordinal assumption chỉ áp dụng source này. T15 positiveDepth/x-y không explicitnearfar/allpose/occlusion; handband624/624 vẫn Worker evidence. Workbench2EGL_BAD_MATCH được ghi,PNGmetadata khác không là pixel guarantee. Model/clip/VFX/runtime không đổi, không export/asset generation mới. Art/neutral/fullcurve/event/aim/contact/PBR/roundtrip/human/G1 chưa duyệt; tiếp theo họa sĩ chốt tay/tỉ lệ, mọi export ứng viên qua hợp đồng asset/hai phòng trước runtime. Catalogcurl7/Tripochưaxácminh;khôngrefill/purchase.

## Finite import deformation diagnostic · ST-22-81 · DRAFT

[QA81](../../04-Dev-Plan/qa/ST-22-81/README.md) / [gói diagnostic](../../05-Assets/prototype-3d/review/kai-unit-k/import-deformation-diagnostic/README.md): kế hoạch `a488c25` được commit trước triển khai và đo; 11 clip × 19 phase cố định cho **209/209 mẫu vertex và Muzzle origin hợp lệ**. Mapping theo ordinal của importer, toàn bộ weights, triangle multisets, hệ tọa độ và clocks được kiểm thực tế. Max sampled vertex distance **40,157675608 mm** tại Shoot 5/34, primitive 1/local 1776/global 3934; max Muzzle-origin distance **38,008824151 mm**. Đây là chênh lệch tổng hợp của import/backend/FP/clock; nguyên nhân chưa được cô lập và chưa có ngưỡng duyệt art/parity.

Heatmap dùng mm tuyến tính và 19 cột phase phân loại; raw table giữ đủ 209 giá trị. Nhãn 0.000 có thể biểu thị số dương nhỏ. Có 31 mẫu trùng exact authored key; coverage ghi 282 STEP boundaries/145 adjacent vector changes, đều ở sampler endpoint, chưa có right authored interval cho 145 thay đổi này. Không suy ra full-curve/C1/contact/aim/PBR/neutral/roundtrip acceptance.

Bản V2 sửa số dòng chỉ dẫn importer (LOW, navigation only); generator tìm exact source statement đã hash, không sửa thuật toán đo. Bốn core report và PNG giữ nguyên byte; root tái lập V2 khớp bốn core report. Kết luận và bằng chứng fresh independent review ở QA81. Nguồn model/GLB/blend/clip/VFX/runtime giữ nguyên; 0 human/art approvals, G1 mở. Tiếp theo cô lập nguyên nhân tại Shoot 5/34 trước khi sửa curve hoặc xuất ứng viên. Mọi ứng viên vẫn qua hợp đồng asset và hai phòng trước runtime. Catalog local curl7/HTTP000; Tripo login/credit/jobs chưa xác minh; không generation/refill/purchase.

## Một mẫu clock substitution · ST-22-82

[QA82](../../04-Dev-Plan/qa/ST-22-82/README.md) kiểm native tại requested và actual Blender time ở Shoot 5/34. Timestamp lệch 1,169 ns; max native vertex response 7,145 nm, remaining 40,157683 mm. Baseline mới đủ 6.832 vertices/Muzzle khớp ST81. Đây là phép substitution một case, chưa general clock bound hoặc cô lập curve/import/FP/backend; xem QA cho fresh review và tái lập. Nguồn model/clip/VFX/runtime nguyên, diagnostic/art DRAFT, G1 mở. Tiếp theo đối chiếu local TRS theo joint/channel trước sửa curve/export; candidate qua hợp đồng asset/hai phòng trước runtime.

## Joint affine diagnostic · ST-22-83

[QA83](../../04-Dev-Plan/qa/ST-22-83/README.md) giữ 13 joint tại matched Shoot 5/34. Default-reference-normalized affine local linear Frobenius lớn nhất ở Arm.R (0,062873), kế Forearm.R (0,036964); world normalized-origin max Forearm.R 10,934641 mm. World/local/linear/translation metrics tách unit/frame; chưa là angle/TRS/bind/vertex parity hoặc causal proof. Current importer bỏ CUBIC tangents và tạo BEZIER/AUTO là static clue; historical79 code và nguyên nhân chưa chứng minh. Parent tái lập năm report nguyên byte; xem QA cho fresh review. Nguồn model/animation/VFX/runtime nguyên, diagnostic/art DRAFT, G1 mở. Tiếp theo tangent-handling counterfactual trên scratch trước source repair/export; candidate qua hợp đồng asset/hai phòng trước runtime.

## Zero-tangent counterfactual · ST-22-84

[QA84](../../04-Dev-Plan/qa/ST-22-84/README.md) thử handle-only policy trên copied Shoot action trong bộ nhớ tại một matched Shoot 5/34 timestamp. Source tangents hai CUBIC quaternion channels đều0; keys/122othercurves/original11actions nguyên. Max vertex difference40,157683mm→0,279963µm, RMS5,198420mm→0,107796µm; Muzzle residual0,214883µm. B2 rollback/full digests và cleanup exact. Parent5reports nguyên byte; xem QA cho independent runtime review. Không source save/export/candidate hoặc fullcurve/nonzero/generalcause/art proof; diagnostic/art DRAFT,G1 mở. Tiếp theo fixed Shoot sample/key/segment validation trước Save As candidate; asset gate/hai phòng trước runtime.
## Fixed finite Shoot sweep · ST-22-85

[QA85](../../04-Dev-Plan/qa/ST-22-85/README.md) đo nguyên zero-source-tangent handle policy84 trên47aliases/45logicalrequestedrows, thực tế44clocks; collision04/05 giữ cảhai với logicalweight. Max vertex baseline40,157683mm→residual0,355298µm; maxrowRMS residual0,114898µm (row25), pooledRMS0,108300µm/307440pairs/effect. Pooled là nonuniform logical sample statistic, không timeintegral hay45independentclocks. Cả12near-key sides được giữ; endpoint clamp/cachedscale1 được ghi;45B2rollback exact và control84 exact. Parent5coreJSON nguyên byte; xem QA cho fresh independent review. Chỉ onecopy trong bộ nhớ, không source/candidate/save/export/runtime change; chưa fullcurve/nonzero/C1/art/G1. Tiếp theo Save As một candidate .blend DRAFT riêng với policy đã giữ nguyên, rồi reopen và kiểm parity trên fixed grid trước export; nguồn gốc giữ nguyên, asset gate/hai phòng trước runtime.

## Persisted Shoot candidate · ST-22-86

[Candidate .blend DRAFT](../../05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/README.md) giữ11actions gốc và thêm `Unit-K.Shoot.ZeroTangent.DRAFT`, fakeuser=true/zeroactiveActionRefs/NLArefs; savedopening frame0/noactiveaction/11NLAmuted/basis reference, không neutral/art approval. File3.942.552bytes/SHA8dc90067… là đúng artifact được kiểm. [QA86](../../04-Dev-Plan/qa/ST-22-86/README.md) ghi source-minus-new bounded inventory/64keyhandlerecords/metadata và fresh readonly135Bpy+45native states exact85,45mẫu/44actualclocks,45rollback exact. Max residual0,355298µm; maxrowRMS0,114898µm khác pooledRMS0,108300µm/307440logicalpairs; không timeintegral/fullcurve proof. MộtSaveAs sau các lỗi harness đã kết thúc rõ trạng thái; finalfullcreateCLI chưa rerun sau readonlyaliasfix, không rebuilt.blendbyteidentityclaim. Xem QA cho review độc lập/tái lập. Nguồn gốc/model/clip/VFX/runtime cũ giữ; candidate/model/art DRAFT,0human/G1approvals. Tiếp theo chốt clip mapping và export GLB nháp riêng, kiểm roundtrip/asset contract/hai phòng trước runtime.

## Export preflight · ST-22-87

[QA87](../../04-Dev-Plan/qa/ST-22-87/README.md) có clipmap11entries, Shoot→`Unit-K.Shoot.ZeroTangent.DRAFT`,10row còn lại cho fullbundle tương lai; originalShoot giữnguyên/không chọn trong proposal. Hai freshreadonlyruns kiểm19RNAoptions/source12action fingerprints,5stableJSONbyteexact/3751oldtrackedfiles nguyên. ACTIVE_ACTIONS+mergednameShoot là đềxuất chưaápdụng, cần futurein-memorybinding; actualexport/interpolation/vertexcorrespondence/roundtrip chưa kiểm. Worker dừng do “Your workspace is out of credits”; không cóhandoff/freshreview, rootselfreview khôngindependentapproval, khôngretry/refill/purchase. Candidate86/model/art DRAFT,0humanapprovals,G1mở; khôngnguồn/asset/runtime mutation hoặcGLB mới. Tiếp theo review độc lập clip map/options/correspondence, rồi predeclare một Shoot GLB nháp và roundtrip; asset contract/hai phòng trước runtime.

## Shoot GLB roundtrip diagnostic · ST-22-88

[QA88](../../04-Dev-Plan/qa/ST-22-88/README.md) tạo đúng một GLB Shoot-only DRAFT từ candidate86 theo plan commit trước export, SHA b097c109…/446136bytes. Attribute ID chẩn đoán ánh xạ 6995 exported corners→6832 source vertices; 3626triangles/13joints/6materials/weights và full source rollback đạt. Parity NEEDS WORK: vertex max1,341719566m, max-row RMS0,182725874m, pooled RMS0,047395418m/314775pairs; Muzzle origin max1,261706748m. Artifact cách ly trong `shoot-glb-roundtrip-study`, không full Kai/runtime approval. Hai root readonly runs/5JSON trùng byte, hai ảnh actual r170 chỉ là technical visibility; Arm.R negative adjacent quaternion dots ở segments0/6 là dấu vết chưa cause proof. Không flip/normalize keys, đổi flags hoặc export lần hai. OWR serial root, review độc lập NOT_VERIFIED do workspace-agent credit; không retry/thay agent/refill/purchase. Nguồn/candidate/old assets/runtime giữ nguyên, 0human/art approvals/G1 mở. Tiếp theo predeclare một sign-continuity counterfactual trên bản sao frozen b097c109… và review độc lập khi có credit; full asset contract/hai phòng trước runtime.

## Shoot sign-continuity counterfactual · ST-22-89

[QA89](../../04-Dev-Plan/qa/ST-22-89/README.md) có một bản sao6134a5ea… chỉ đổi72byte sign bit ở Arm.R CUBICSPLINE keys1..6 của frozen88; all in/value/out triplets, signed-zero tangents vẫn0. JSON/header/keytimes/otherchannels/mesh/rig/weights/material/ID nguyên, không normalize/resample/export/SaveAs.45logicalrows/44actualclocks: vertex max1,341719566m→0,357465604µm, max-rowRMS0,107250949µm, pooledRMS0,091079628µm/314775pairs; Muzzle max1,261706748m→0,330754832µm. Source86/Baseline88 exact; hai fresh readonly runs/10JSON trùng byte (9exact creator), hai actual r170 technical stills. Đây là controlled sign contribution hữu hạn, chưa exporter historical root mechanism/fullcurve/C1/aim/contact/PBR/performance acceptance. New asset DRAFT/Shoot-only/debugID, nguồn/runtime và NEEDS WORK lịch sử88 giữ nguyên; independent review NOT_VERIFIED do workspace-agent credit, không retry/thay agent/refill/purchase. 0human/art approvals/G1 mở. Tiếp theo review frozen89 và chốt export sign policy/full Kai bundle riêng, asset contract/hai phòng trước runtime.

## Animation export preflight · ST-22-90

[QA90](../../04-Dev-Plan/qa/ST-22-90/README.md) bàn giao CLI chỉ đọc `assets:animation-check FILE [--require-kai-clips]` và15Node tests; [quy tắc dùng](../../05-Assets/prototype-3d/review/kai-unit-k/export-animation-policy/README.md). Kiểm shape/time/nonzero quaternion/CUBIC adjacent key dot âm (middle value tuple, bỏ dấu tangent/LINEAR/STEP), không tự flip/normalize/repair. Optional Kai names đọc7tên từ manifest, không là full rig/socket/quality contract. ST88 báo Arm.R pairs0/1 và6/7; ST89 không sign finding nhưng thiếu6clip ở Kai-names mode; original11/shippedKai PASS hẹp. Hai lượt5realGLBcases/6JSON trùng byte, input/source hashes nguyên,0productGLB/export/provider writes. OWR serial root/self-QA; independent review89/90 NOT_VERIFIED do credit, không retry/thay agent/refill/purchase. Existing5GLBgate/CI/runtime nguyên; model/art DRAFT,0human/art approvals,G1 mở. Tiếp theo review frozen89/preflight và predeclare full Kai bundle/sign policy riêng, full asset contract/hai phòng trước runtime.

## Full action bundle study · ST-22-91

[QA91](../../04-Dev-Plan/qa/ST-22-91/README.md) có raw27cb377f… và sign-guardfb11fe45…/818980bytes mỗi file, đủ11mapped clip names từ candidate86/Shoot zero-tangent;1actual Blender export+1experimental derivative, không SaveAs/overwrite nguồn. Methodprobe11copies/filter23rows/reentry và actual bounded source12actions/IDs/refcounts/opening/selection/filterRNA cleanup exact. Raw7sign boundaries; guard4streams/210keys/2520sign-bit bytes, raw JSON/times/geometry/rig/weights/material/ID nguyên; preflight names+sign PASS hẹp.75logicalrows/74clip-clockgroups/524625pairs pervariant, guarded vertex max0,581158429µm, max-rowRMS0,212056795µm, pooledRMS0,112104818µm, Muzzle0,630487109µm. Shoot45rows,other10clips chỉ0/half/end;5new Jump/Land/Pose_Check sign-boundary interiors NOT_VERIFIED, không fullcurve/C1/originalGLB-motion/quality proof.2readonly runs/10JSONbyteexact,8exact creator,3actual r170 technical stills. Fullbundle-study folder DRAFT/diagnosticID, không runtime contract/controller/VFX/two-room/art/G1 acceptance; review89/90/91 NOT_VERIFIED do credit,không retry/thay agent/refill/purchase.0human/art approvals/G1 mở; next predeclare readonly holdouts ở5intervals, không re-export.

[ST99 · Jump Thigh.R](../../05-Assets/prototype-3d/review/kai-unit-k/jump-thigh-study/README.md) giữ riêng GLB nháp đã kiểm 90 thời điểm Jump. Chưa duyệt runtime, art hoặc G1.

[ST101 · Land Arm.L](../../05-Assets/prototype-3d/review/kai-unit-k/land-arm-study/README.md) kế thừa Jump ST99, đã kiểm 177 thời điểm Land. GLB chỉ dùng để review.

[ST103 · Pose_Check Thigh.L](../../05-Assets/prototype-3d/review/kai-unit-k/pose-thigh-study/README.md) kế thừa Jump và Land, đã kiểm 250 thời điểm Pose_Check. GLB chỉ dùng để review.
