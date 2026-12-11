# Kế hoạch làm việc

*Rà soát 02/12/2026 theo hướng action-platformer 3D; mốc gameplay giữ nguyên. [Báo cáo kiểm và gộp lịch sử nhánh](qa/2026-12-02-ra-soat-main.md).*

## Quy tắc

- Mọi chỉ số đọc từ `03-Data/*.json`, có kiểm tra trong `game/src/core/*-config.ts`. Mỗi Story một commit; **tag git ở cuối mỗi mốc** (`gate-r1`, `vs`, `mvp`).
- Story viết theo mẫu `templates/story-template.md` trong repo Game Studio Agent: nhúng tóm tắt GDD/ADR và mã quy tắc biên `QB-xx` (`01-GDD/17-Quy-tac-bien.md`), danh sách file, AC có hot-path nếu chạm vòng lặp khung hình.
- "Xong" (DoD): test, lint, format, build đạt; chạy trên PC và Pixel 7 giả lập; Story có hình ảnh lưu ảnh ở `04-Dev-Plan/qa/<mã Story>/`; Story có giao diện hoặc điều khiển chạy kịch bản QA 3D tương ứng; thay đổi thiết kế lan sang Story, `game/CONTEXT.md`, file quyết định (`game/docs/quyet-dinh/`); ghi nhật ký. Mẫu kiểm: `.github/pull_request_template.md`.
- **Ước lượng:** việc code tính theo Story (thường ≤ 1 phiên). Việc của người (chơi thử, asset, âm thanh, duyệt) tính theo **ngày lịch**: đây là đường găng thật.
- **Không mở epic gameplay phụ thuộc cảm giác điều khiển trước quyết định G1** (cổng Prototype). Trước G1 chỉ làm việc không phụ thuộc cảm giác.
- Tiến độ runtime 3D ghi ở `game/CONTEXT.md` và EP-22. Danh mục đặc tả hệ thống ở `07-Ban-do-he-thong.md`.

## Đã xong (Sprint 1–8, tới 14/11/2026)

| Sprint | Mốc | Kết quả |
| --- | --- | --- |
| 1–4 | Khởi động và kiểm logic | Nền tảng build, đầu vào, vật lý, chiến đấu và ca kiểm hồi quy. |
| 5–8 | Vertical slice (phần code) | M5, khung M7, M6 Thorna (250 máu), M10 HUD, hội thoại, Kết quả, M11 lưu cục bộ, khung hướng dẫn |
| 8 | MVP (phần không phụ thuộc cảm giác) | EP-08 Xưởng tab Kỹ năng + 9 kỹ năng; EP-09 Quầy Mira (Upgrade); EP-10 ba độ khó, màn Chuẩn bị, mẫu đòn Thử thách Stage 1 |
| 8 | Rà soát tài liệu | 4 báo cáo, sửa 7 lỗi code, `17-Quy-tac-bien.md`, tài liệu 12–16, kế hoạch này |

## Giai đoạn 1: chứng minh game vui (còn lại)

**Ba cổng quyết định:**

| Cổng | Khi nào | Tiêu chí | Không qua thì |
| --- | --- | --- | --- |
| **G1 Prototype** | Sau EP-11 | `05-Cong-Prototype.md` (cảm ứng là tiêu chí chính) | Sửa cảm giác theo mục 6 file đó, đợt 2 với 5 người mới; dừng epic gameplay mới |
| **G2 Vertical slice** | Sau EP-16 | 5 người: Prologue ≥ 90%, Stage 1 ≥ 70% (đo bằng lõi EP-13; tài liệu cổng viết ở EP-16) | Sửa Prologue, Stage 1; chưa làm Stage 2–4 trên bản đồ |
| **G3 MVP** | EP-20 (S19–S21) | GDD chính mục 16 + `08-Cong-MVP.md` | Sửa cảm giác và màn, **không** thêm hệ thống |

**Công suất `[PLACEHOLDER]`:** 1 sprint ≈ 1 tuần lịch ≈ 5 phiên code. "Ngày" ước lượng trong tài liệu hệ thống (12–16) tính là 1 phiên. Việc của người (chơi thử, asset, duyệt) không nằm trong công suất này và chạy song song.

**Lộ trình sprint** (duyệt Technical Director + Producer 14/11/2026, đã sửa theo duyệt):

| Sprint | Điều kiện bắt đầu | Epic | Nội dung chính | Tài liệu nguồn |
| --- | --- | --- | --- | --- |
| S9 | Có build Trạm phản lực | EP-11 Cổng Prototype 3D | Chơi thử 5 người, ít nhất 3 người cảm ứng. Ghi kết quả theo commit và thiết bị. ST-22-07a bổ sung kiểu điều khiển và câu hỏi G1 vào biểu mẫu đo. | `05-Cong-Prototype.md` |
| S9–S13 (xen) | Có chỗ trong sprint | EP-21 Phần còn giá trị | Chuỗi hướng dẫn QB-88 đã có; smoke ngắn hai phòng 3D ST-21-02 đã qua review độc lập, job CI riêng không chặn. ST-21-02b đã đạt hồi quy trọn tuyến PC/cảm ứng và retry; còn âm toàn MVP, bản địa hóa và phản hồi. | `stories/EP-21-chuyen-PR9.md` |
| S9–S13 (xen) | Hướng 3D đã chốt | EP-22 Platformer 3D | Trang gốc mở Trạm phản lực (ST-22-09). Verdant có mái sau, cây tầng thấp, vòng tưới, lối kỹ thuật, âm phản hồi và nhạc ba lớp. Bảng Âm thanh dùng chung hai phòng (ST-22-08, ST-22-10 đến ST-22-30). Bộ bảo trì ST-22-32 đã qua review; ST-22-31 chờ tìm đúng nguồn Kai thân gọn/giáp xanh. Cổng hợp đồng GLB ST-22-33 đã qua review độc lập, kiểm đủ năm model và được nối CI. Gộp thêm nhà kính, cầu kỹ thuật, thiết bị khí hậu, khu ươm và trạm thao tác (ST-22-34…44). Tạm hoãn đo điện thoại thật. | `adr/ADR-003-platformer-3d-threejs.md`, `stories/EP-22-platformer-3d.md` |
| S9–S10 | Ngay | EP-13 Đo lường MVP, phần lõi | Logger thuần, bộ đệm, xuất JSON (ST-13-01, 02 **xong 14/11**); báo cáo cổng (ST-13-05a/b **xong 14/11**): không cần ADR-002, dùng được cho G2. Kênh gửi (ST-13-03, 04) theo ADR-002 khi người dùng chọn | `01-GDD/13-Do-luong-MVP.md`, `adr/ADR-002-do-luong-mvp.md` |
| S9–S10 | Ngay | EP-12 Âm thanh MVP (M12) | Bản 3D có âm tạm trận Thorna, nhạc Trạm phản lực và nhạc boss ba lớp theo pha, năm thanh âm lượng và Tắt tiếng (ST-22-21 đến ST-22-26). ST-12-03a đã có chín âm hành động/mục tiêu Trạm phản lực và kiểm độc lập theo [Epic hiện trạng](stories/EP-12-am-thanh.md). ST-12-07a đã có −/+ và kiểm native UI/AX bàn phím/cảm ứng cho bảng âm. Các bộ âm và bản nhạc còn lại theo ST-12-01…08; phần đo ST-12-08 vẫn hoãn. | `01-GDD/12-Am-thanh.md` |
| S9–S10 | Song song tuyến thử | Asset P0 | Model Kai và kit địa hình, kiểm hoạt ảnh và mặt đáp. [OhMyGame ST-21-02c](stories/ST-21-02c-ohmygame.md) có canvas Unit-K, 4 góc và snapshot QA. [ST-22-45](stories/ST-22-45-unit-k-vfx-fit.md) đã kiểm lắp VFX; [ST-22-46](stories/ST-22-46-unit-k-motion-library.md) đã review giữ nguyên nguồn clip; [ST-22-47](stories/ST-22-47-unit-k-clearance-study.md) có bản sao IK hai cặp chân/clip đã kiểm. [ST-22-48](stories/ST-22-48-unit-k-temporal-review.md) đo advisory; [ST-22-49](stories/ST-22-49-unit-k-smooth-contact.md) có curve mới kiểm C1 local/clearance đạt, đánh đổi góc/XZ rõ. [ST-22-50](stories/ST-22-50-unit-k-shoot-vfx.md) thêm Shoot nháp + preview chớp nòng; [ST-22-51](stories/ST-22-51-unit-k-fall-loop.md) thêm Fall in-place; [ST-22-52](stories/ST-22-52-unit-k-land-recovery.md) thêm Land recovery; [ST-22-53](stories/ST-22-53-unit-k-land-plant.md) có pha giữ chân được kiểm hữu hạn trên bản sao, [ST-22-54](stories/ST-22-54-unit-k-moving-blend.md) kiểm linear/quintic với source đang chạy: 24 preset ngắn hữu hạn, tám baseline fade dài NEEDS WORK; [ST-22-55](stories/ST-22-55-unit-k-retimed-blend.md) có retiming32 preset đạt hữu hạn/latency+0,21s. [ST-22-56](stories/ST-22-56-unit-k-shoot-overlay.md) có partial-body Shoot và Muzzle VFX, giữ base trong mẫu. [ST-22-57](stories/ST-22-57-unit-k-shoot-retrigger.md) có repeated Shoot restart/queue và movingVFX: body/feet theo base trong mẫu; giữ nhảy pose tay/latency0,4s để review. [ST-22-58](stories/ST-22-58-unit-k-shoot-pose-carry.md) có local pose carry giữ C0 tại cut trong mẫu, kết thúc trước aim/fire nguồn; chưa bảo đảm vận tốc/C1. [ST-22-59](stories/ST-22-59-unit-k-velocity-audit.md) đo91kiểm/34profile: pose carry vẫn lệch vận tốc default0,307m/s, rapid8,290m/s, cần cải thiện; chưa C1/art acceptance. [ST-22-60](stories/ST-22-60-unit-k-velocity-carry.md) có angular-velocity carry288kiểm/55profile: finite mismatch giảm còn2,736e−5m/s default, nhưng rapid arc lệch control345mm; chưa C1/art acceptance. [ST-22-61](stories/ST-22-61-unit-k-tapered-velocity.md) có integrated taper3:327corechecks/52profiles; max rapid deviation vs oldC0 còn170,308mm, giảm50,65% so constant; finite cut gap default/rapid≤2,719e−5m/s tại h1/15360. Chưa C1/C2/art acceptance. [ST-22-62](stories/ST-22-62-unit-k-aim-reference.md) đối chiếu current/native:52profiles/19.276rows, rapid p3 max22,880° vs constant35,962°; commoncut mọivariant59,927°, outsidebridge/activeaimfire/flash gap0 trong mẫu. Guide2m không là target aim acceptance. [ST-22-63](stories/ST-22-63-unit-k-review-lifecycle.md) owned review lifecycle33Worker/36Reviewergroups;25fixtures/632trace,733retiredmixers kiểm thật; rapid13→cancel1→dispose0. Hardcut jump0,564618m chưa C0/fullcontroller/G1. [ST-22-64](stories/ST-22-64-runtime-kai-lifecycle.md) thêm copied debug Kai snapshot; pause/retry/roomlinks kiểm bằng GLB thật và browser8ca, không tích hợp review rig hoặc chọn gamepolicy; BFcache/dispose/perf chưa kiểm. [ST-22-65](stories/ST-22-65-unit-k-single-rig.md) có native full-body một rig/2mixers tổng, Worker22/Reviewer21actualGLBchecks,79framepreview+8stills; pause/retry/dispose cảnh riêng đạt, chưa parity overlay/retiming hoặc runtime/G1. [ST-22-66](stories/ST-22-66-unit-k-single-rig-overlay.md) có3splitactions mộtcharacter mixer: protectedRunbody/feet/6216skinvertices gap0 trong mẫu;21Worker/23Reviewerchecks; clamp beta[0,1] sửa rounding ởsourceendpoint. Earlyretriggerjump0,704751m chưaC0, chưa art/gamepolicy/runtime/G1. [ST-22-67](stories/ST-22-67-unit-k-single-rig-pose-carry.md) posebridge0,12s/cache restoration,15selfchecks/pairedsamplescutjump→0; self-review ở thời điểm bàn giao; [ST-22-68](stories/ST-22-68-unit-k-pose-carry-review.md) bổ sung review độc lập frozen67,18coregroups/136poses đạt, 6media groups/162rows/9PNG/3MP4 đạt hữu hạn. [ST-22-69](stories/ST-22-69-unit-k-single-rig-velocity.md) đo10profiles/19seams/4h,456pose+456metrics,20Workerchecks và3plots: default gap giảm theo h, early/rapid/recur còn branchmismatch trong mẫu; nativeRun comparator/keycusps tách khỏi carry. Review độc lập17groups đạt hữu hạn. [ST-22-70](stories/ST-22-70-unit-k-single-rig-velocity-carry.md) forkp3 velocitycarry:25Workercategories/23independentcore,912pairedposes/metrics+131arcrows; rapid.34 finestgap2,044e−5m/s với arcmax145,577mm, finerholdoutnonmonotonic. Pairedmedia6groups đạt. DRAFT/chưa C1/art/runtime/G1. [ST-22-71](stories/ST-22-71-unit-k-single-rig-aim-cue.md) diagnostic current/native/cue:7.688rows/322ledger,10core selfgroups/5reproguards và2plots từ raw; rapid maxangle17,622° pose67 vs30,194° velocity70. Cue không dispatch; peerreview thiếu lúc capture doagentcredit, source/runtime giữ. [ST-22-72](stories/ST-22-72-unit-k-aim-guide-preview.md) preview3D actual/native2m DRAFT:paired81rows/variant,9selfgroups/rawGLBFK, exactfrozen70pose/FX/clockparity,11PNG/3MP4; chưa chọnprofile/runtime/G1. [ST-22-73](stories/ST-22-73-unit-k-aim-review.md) freshreview frozen71/72:20PASS(18independent+2sharedCLI)/0NEEDS WORK,2out-of-scope NOT VERIFIED; rawGLB71≤8,667e−8,tinyweightwitness;43pins/4portable runners, parent4reports byte-identical.227oldfiles/6roots nguyên, source/model DRAFT/G1 mở. [ST-22-74](stories/ST-22-74-unit-k-short-bridge.md) thử duy nhấtT.08 vs.12 trêncùnghelper92:rapidangle30,194→23,638° nhưng defaultsocketrateproxy6,889→10,704m/s vàselectedfinestgaps tăng; chưawinner.28freshreviewPASS(27riêng+1sharedCLI),5parentreports byte-identical;277oldfiles/6roots nguyên, pairedPC/touch/plot/canvas. DRAFT/chưa art/C1/target/runtime/G1. [ST-22-75](stories/ST-22-75-unit-k-review-room.md) có phòng đối chiếu hai cấu hình trên timeline chung và xuất ghi nhận nháp cục bộ; 13 nhóm kiểm/quan sát độc lập đạt, 158 dòng khớp frozen74, không đổi runtime/G1. Đủ bảy tên nhưng còn contact/nhịp/policy và duyệt chất lượng. Mỹ thuật/contact/blend/gameplay còn chờ. Mesh/rig/animation mới chờ Tripo provider. | [Pipeline GLB](../05-Assets/prototype-3d/README.md) |
| S10–S14 (xen) | EP-12 có âm lượng | EP-14 Giao diện MVP | Hộp chữ thuần ST-14-08 (QB-70…72) **xong logic 15/11, chờ kiểm HUD 3D** (`stories/EP-14-giao-dien-mvp.md`); QB-93 tự tạm dừng khi xoay dọc đã có trên main. Cài đặt và tiếp cận (ST-14-01…07); rồi Hub dạng menu (Prologue + 4 màn, khóa theo tiến trình, ẩn phòng thử), hộp chữ, chữ ≥ 16 sp, nút ≥ 48 dp, tự tạm dừng, lỗi lưu, bỏ qua thoại, i18n nền, R02–R04, H01–H04 (ST-14-08 trở đi) | `14-Cai-dat-Tiep-can.md`, `17-Quy-tac-bien.md` mục 8–11, `07-Kich-ban-huong-dan.md` |
| S10–S14 (xen) | Ngay | EP-15 Stage 2–4 trước cổng | Phần không phụ thuộc thông số điều khiển của `16-Dac-ta-Stage2-4-nhap.md` mục 10: ST-15-01a/b/c (dữ liệu theo màn, **01b/c xong 21/11**), 02 (phòng thử laser, **xong 21/11**), 03 (Prism Beam, **xong 21/11**), 04 (Frost Shard, vô hiệu và dòng làm mát, **xong 21/11**), 05 (Gale Cutter và sương lạnh, **xong 21/11**), 06 (bốn địch và bản Thử thách, **xong 22/11**), 08a (bục băng vỡ và bệ mây, **xong 22/11**), 09 (Prism Sentinel và Gale Roc, **xong 22/11**), 10, 13, 14 (boss an toàn QB-14, 31; **xong 15/11**; 01a **xong 15/11**, dữ liệu kẻ địch, boss Stage 2 dời sang 06, 07, 09, 10), 15 (kẻ địch QB-21, 23, **xong 22/11**), 16 (Nano Cell, vật phẩm năng lượng, **xong 22/11**). ST-15-07, 08b, 11, 12 chờ G1 | `16-…` mục 10; `17-…` |
| — | Sau EP-11 (ngày lịch) | **G1** | Quyết định cổng Prototype | — |
| S12–S13 | G1 qua, lõi EP-13 | EP-16 Vertical slice | Tuyến 3D Prologue và Stage 1; id checkpoint cố định theo độ khó; vùng checkpoint trong không gian (QB-40); bước P01–P13, F01–F04; chốt số Thử thách Stage 1; camera, leo thang (QB-03…06, 15, 120); asset GLB P1; tài liệu cổng G2 theo khuôn file 05 | `02-Dac-ta-Prologue-Stage1.md`, `07-…` |
| — | Sau EP-16 | **G2** | Quyết định Vertical slice (đo bằng lõi EP-13) | — |
| S14–S17 | G1, G2, EP-15 | EP-17 Stage 2–4 trên bản đồ | ST-17-01…07: đo metric thật; tuyến 3D Stage 2, 3, 4 (Stage 4 ưu tiên leo cao); bước NOVA; cân bằng; asset P2a; cùng ST-15-07, 08b, 11, 12 | `16-…` mục 10 |
| S14–S17 (xen) | ST-18-01…06: ngay khi có chỗ; ST-18-07, 08: bản đồ | EP-18 Module, Két giáp, Nhiệm vụ phụ | 4 nhiệm vụ phụ, bản lưu kế tiếp (`sideQuests`, `inventory.dataChips`, gộp `weaknessKnown`), Bảng Nhiệm Vụ, R05 (ST-18-01…09); tách ST-08-09 (dữ liệu ô/tải; hiệu ứng module; giáp và radar; Xưởng tab Module/Giáp) | `15-Nhiem-vu-phu.md` mục 10, `10-He-thong-RPG-Xuong.md` |
| S18 | Tất cả epic trên | EP-19 Bản web MVP + QA | Bản cho người chơi; `navigator.storage.persist` (không PWA, GDD chính mục 15); tải theo màn ≤ 8 MB; e2e toàn chiến dịch trong CI; soak 30 phút; máy thật (Android yếu, Android trung, Safari iOS); lỗi Chặn/Cao = 0 | `04-Test-va-Launch.md` |
| S19–S21 | EP-13 đủ, EP-19 | EP-20 Cổng MVP | 2 đợt × 25 người nối tiếp (đợt 1 → sửa → đợt 2), mỗi đợt 7 ngày + 2 ngày phân tích; quyết định G3 | `08-Cong-MVP.md` |

**Đường găng là việc của người.** Danh sách cập nhật ở `00-Bat-dau.md`, mục "Chờ người dùng". Thứ tự ảnh hưởng tiến độ: chơi thử G1 → asset P0, P1 → chọn kênh đo lường (ADR-002) → tuyển 50 người cho G3 → asset P2a và âm thanh.

**Rủi ro chính:**

| Rủi ro | Giảm thiểu |
| --- | --- |
| G1 đổi thông số nhảy, lướt sau khi đã làm EP-15 | EP-15 chỉ làm logic không đụng `player-physics`, thử trên phòng thử; số đo theo metric `player.json`; Story đụng vật lý chờ G1 |
| Không so được số liệu hai lượt | Ghi SHA của build, dùng cùng tuyến và cấu hình trong một đợt |
| Khối lượng EP-15/17/18 (khoảng 50 phiên) | Ưu tiên Stage 2 làm trọn trước; cắt Stage 4 nếu G3 trễ quá 4 tuần (quyết định với người dùng) |
| Asset không kịp (P1 cần nhiều model và rig, P2a) | Màn chơi được với hình khối; asset là việc song song, không chặn code |
| Không tuyển đủ người thử | Bắt đầu tuyển từ S13; đợt G3 chia 2 × 25 |
| Pháp lý dữ liệu khi đo lường | ADR-002 chọn phương án không gửi dữ liệu cá nhân, có đồng ý; người dùng xác nhận |
| Số `[PLACEHOLDER]` sai sau chơi thử | Mọi số trong JSON, có kiểm tra bất biến lúc nạp; chỉnh không cần sửa code |

## Giai đoạn 2: mở rộng (ước lượng lại sau cổng MVP)

| Mốc | Module | Asset |
| --- | --- | --- |
| Alpha | Stage 5–8, M8 RPG đầy đủ (Loadout, Tủ skin), M9 Shop đầy đủ (Booster, Skin, tác dụng Nano Cell Cap, Dash Coil, Booster Slot), M10 Hub đi bộ | P2b (Hub, NPC), P3 (Stage 5–8) |
| Beta | Citadel, kết thúc, M11 cloud, bảng xếp hạng cơ bản, khung máy chủ, M12 đầy đủ (nhạc riêng từng boss, Stage 5–8, Citadel) | P3 còn lại |
| Live-ops MVP | M13 Live-ops, M14 Kiếm tiền, M16 Phân tích đầy đủ và Remote Config, M17 Đóng gói | UI Live-ops (P4) |
| Endgame MVP | M15 Endgame | Chip Lõi (P4) |
| Soft launch | M18 QA, chỉnh bằng Remote Config | Ảnh cửa hàng (P5) |

M12 (âm thanh) và M16 (đo lường) đã chuyển một phần vào Giai đoạn 1 (EP-12, EP-13) vì cổng MVP cần đo được và cần âm thanh.
