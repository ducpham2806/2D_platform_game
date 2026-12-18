# Unit-K · thư viện chuyển động phục hồi · đã review nguồn

Model nguồn phục hồi trên board là bản nháp ghép **tám clip nguồn đã có**, dùng mesh rig-v1. Không có model hoặc motion Tripo mới. Mở model để chọn Pose_Check, Run, Jump, Dash, DashToIdle, Idle, DashToFall hoặc AirLand.

Rig 13 joints/inverse-bind được đối chiếu trước khi ghép; sampler/keyframe giữ nguyên. Tự kiểm bằng GLTFLoader qua 454 mẫu và 16 mẫu WebGL đã đạt. **Review độc lập tính nguyên vẹn nguồn đã đạt**: 442 mẫu, hơn 3 triệu đỉnh sau skinning khớp. Đã sửa guard channel trùng đích; gói vẫn là DRAFT cho đến khi duyệt chất lượng chuyển động/gameplay.

Chưa có đúng ba clip Fall, Land, Shoot mà game yêu cầu. Không đổi tên DashToFall/AirLand để coi là đã đáp ứng. Endpoint loop/transition đã đo; đế chân của Pose_Check và Jump có mẫu thấp hơn mặt phẳng tham chiếu Y=0 khoảng 14 mm và 5 mm trong chính nguồn gốc. Feet, blend và điều khiển gameplay còn chờ duyệt. Muzzle giữ +Y cục bộ của rig nguồn; khi có rig Tripo cần đo lại.

[Nguồn, checksum và lệnh tái lập](../../05-Assets/prototype-3d/review/kai-unit-k/motion-library-draft/README.md) · [Kết quả tự kiểm và bước tiếp](../../04-Dev-Plan/qa/ST-22-46/README.md).

## Bản sao IK thử nghiệm · hai cặp clip/chân

Model “IK hai cặp chân/clip” là derivative local riêng: chỉ chỉnh Pose_Check trái và Jump phải. Hai cặp đạt min lấy mẫu ≥ −0,1 mm tại 1.920 Hz cộng key; 101 kiểm độc lập và sáu ảnh so sánh đã qua review để lưu bản nháp. Mesh/rig, thân trên, endpoint và sáu clip khác giữ nguyên. Nguồn đóng gói ban đầu vẫn riêng, không bị ghi đè.

Lấy mẫu dày hơn thấy Run/Dash/DashToIdle/AirLand gốc còn dip nội suy khoảng 1–6 mm; toàn thư viện chưa đạt contact. Chưa duyệt phát liên tục, vận tốc, blend/gameplay hoặc G1. [ST-22-47: bằng chứng và giới hạn](../../04-Dev-Plan/qa/ST-22-47/README.md).

## Review nhịp · cần chỉnh profile

[ST-22-48](../../04-Dev-Plan/qa/ST-22-48/README.md) bổ sung hai video 60 fps, 1×/0,25× ở ba góc; bốn chuỗi ảnh và trang chọn đoạn local. Media/timeline và 16 kiểm hiệu chuẩn/số đo đạt. Reviewer đã xem chuỗi ảnh và frame giải mã; không có nghiệm thu từ người xem video liên tục.

Bản sao tạo góc gãy vận tốc mới ở Jump ~29,167 ms và Pose_Check ~0,825 s; vận tốc shin đầu Jump/cuối Pose cao hơn nguồn nhiều dù endpoint trùng. Giữ DRAFT, ưu tiên chỉnh profile kích hoạt/nhả/kết thúc, rồi đo lại clearance và review nhịp trước blend hoặc sửa clip khác. Không sửa GLB trong lượt review này.

## Bản sao curve C1 · tiếp tục giữ NHÁP

[ST-22-49](../../04-Dev-Plan/qa/ST-22-49/README.md) author sáu rotation local bằng CUBICSPLINE, giảm đỉnh shin Pose_Check 198,17→115,95°/s và Jump 1.950,83→769,19°/s. 138 kiểm độc lập đạt, clearance tinh chỉnh số trong ≥−0,1 mm; shared tangent và norm cubic dương chứng minh C1 cho sáu rotation local, chưa phải toàn world motion.

Đánh đổi so với nguồn: foot world lệch tối đa 4,198°, ankle XZ 4,745 mm, trong phạm vi thử nghiệm 5°/5 mm. Sáu curve được làm mượt toàn clip; không giữ mọi interior LINEAR/airborne. Raw endpoint giữ nguyên, gap skin do normalization tối đa 0,124 µm. Các mesh/rig/306 sampler khác và sáu clip còn lại bất biến.

Recipe có controls đóng băng và dựng lại đúng SHA; solver refit dừng ở 180 evaluations, không có chứng chỉ tối ưu. Hai video và bốn sheet đã kiểm cho review nháp. Cần duyệt mỹ thuật/nhịp/blend và bổ sung đúng Fall/Land/Shoot trước runtime; G1 và Tripo vẫn riêng.

## Shoot mới · model nháp chín clip

[ST-22-50](../../04-Dev-Plan/qa/ST-22-50/README.md) thêm Shoot thật, giữ nguyên tám clip của bản smooth. Chỉ hai rotation tay phải chuyển động; thân/chân cố định Idle0, đủ 39 TRS channels. Preview raise/aim/fire/recoil/recover 0,6 s, fire 0,18 s; MuzzleBurst nguồn chỉ hiện [0,18;0,38), bám socket 2 mm theo +Y Muzzle.

625 kiểm asset, chín kiểm socket và đối chiếu 428 frame/8 still đạt; có mixer crossfade chẩn đoán cụ thể. Còn thiếu đúng Fall/Land trong variant mới, các variant cũ không bị sửa. C1/aim/độ bám socket chưa duyệt nhịp mỹ thuật/gameplay; timing chưa là cadence game. Giữ DRAFT, chưa thay Kai runtime hoặc chấp nhận tạo hình/G1.

## Fall mới · variant mười clip

[ST-22-51](../../04-Dev-Plan/qa/ST-22-51/README.md) thêm Fall in-place thật từ Jump END, giữ chín clip cũ. Loop 0,8 s có tám rotation flex/brace nhỏ, 39 TRS/13 joints; mọi translation/scale và root/torso/forearm giữ reference. 940 kiểm độc lập đạt, endpoint gap tối đa 0,113425 µm, không trôi asset root.

Preview Jump→hai vòng Fall có 728 frame/10 still khớp FK/skinning độc lập. Display group cố định +0,35 m để xem tư thế; không có gravity, world controller hoặc root descent. Variant mới có 6/7 tên clip bắt buộc, còn đúng Land. Giữ DRAFT, chưa duyệt nhịp mỹ thuật/contact/gameplay/G1.

## Land mới · variant mười một clip

[ST-22-52](../../04-Dev-Plan/qa/ST-22-52/README.md) thêm Land recovery 0,45 s từ Fall0 về Idle0, giữ nguyên mười clip cũ. Root identity, pelvis nhún 25 mm và đường đi bàn chân riêng; 996 kiểm core độc lập đạt. Endpoint skin gap so Fall0 0,031248 µm / so Idle0 0; còn recenter ankle XZ L94,671 / R212,881 mm, không nghiệm thu planted feet hoặc contact.

Preview Fall→Land→Idle0 dùng offset0, không gravity/contact controller. Variant mới đủ bảy tên bắt buộc, nhưng vẫn DRAFT / REVIEW ONLY. Cần duyệt nhịp, slide, blend trong bối cảnh dùng và mỹ thuật/G1; không thay Kai runtime.

## Land: pha giữ target chân · bản sao riêng

[ST-22-53](../../04-Dev-Plan/qa/ST-22-53/README.md) thay riêng Land trên bản sao, giữ mười clip khác và source GLB. Land 0,6 s có mốc 0,3 s: thu chân trên không rồi giữ ankle/world-foot target trong recovery. 1.047 kiểm core độc lập đạt; 641 pose / 600 đỉnh chân sau mốc có drift tối đa 1,371 µm, root không trôi.

Net ankle XZ toàn clip vẫn 94,671 / 212,881 mm, đã chuyển về trước mốc. Thu chân nhanh hơn (Shin.L khoảng 403,906°/s so 329,696°/s cũ); không nhận là tốt hơn mọi mặt. Preview 680 frame / 12 still được kiểm math/timestamp và sampled visual. DRAFT; target-lock không là world contact, mỹ thuật, gameplay/G1 hoặc thay Kai runtime.

## Blend khi Fall vẫn chạy · helper review

[ST-22-54](../../04-Dev-Plan/qa/ST-22-54/README.md) thêm helper/recipe trên GLB cũ, không tạo model mới. Actual mixer so linear/quintic weights, source Fall tiếp tục chạy cả ở weight0. 108 kiểm implementation và 13.088 dòng dữ liệu đã đối chiếu độc lập; 24 preset ngắn đạt bound hữu hạn. **Tám fade 0,36 s NEEDS WORK** vì source còn weight qua plant và xuyên sàn (worst khoảng −7,594 mm).

Preview hai panel dùng phase0,4/fade0,12; 392 frame +12 still×2 được kiểm math/encoded/sampled visual. Quintic giảm seam secant diagnostic trong preset, có peak envelope rate giữa fade1,875× linear; chưa duyệt nhịp hoặc world C1. Tám ca dài không nằm trong video. Giữ DRAFT, không thay GLB/runtime hoặc policy gameplay/G1.

## Retiming Land · giữ fade dài, trì hoãn tiếp cận/plant

[ST-22-55](../../04-Dev-Plan/qa/ST-22-55/README.md) thêm helper riêng, cùng requested fade/envelope và GLB. Với fade0,36s, Land clock chạy0,5× rồi catch-up trong0,12s; plant/end muộn0,21s. 32 preset retimed đạt floor/giữ chân hữu hạn; tám baseline lỗi của ST-22-54 vẫn được lưu, không đổi lịch sử.

97 kiểm core và toàn bộ29.024 dòng Worker được đối chiếu độc lập. Dip baseline nặng nhất có cả trước plant cũ; preview witness cho phải−7,594mm cũ /+25,477mm retimed. Video466frame +12still×2panel được kiểm math/encoded/sampled visual. Đây là custom clock, không native warp=false tương đương; latency/nhịp/contact/gameplay/G1 chưa duyệt, runtime/model giữ nguyên.

## Shoot overlay · chỉ thay rotation tay phải

[ST-22-56](../../04-Dev-Plan/qa/ST-22-56/README.md) thêm partial-body helper trên cùng GLB/clock retimed. Chỉ ArmR/ForearmR quaternion nhận Shoot; 37 track khác giữ base. 108 kiểm core, 18 masked profile giữ protected body/skin/feet đúng base trong mẫu; full-body negative control có15/18 ca floor fail, worst khoảng−16,458mm.

Preview476frame/14still×2 có MuzzleBurst nguồn dưới Muzzle đang chuyển động, eventwindowglobal sửa lỗi float tại exactfire. Witnessvideo−6,012mm full-body/+32,450mm masked là mẫu riêng. Không hủy fullstate, không thêm weapon/damage/audio, không tạo/sửa GLB/runtime hoặc chốt G1.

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
