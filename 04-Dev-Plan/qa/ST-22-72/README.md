# ST-22-72 · Preview 3D actual/native guide · DRAFT

**SELF-VERIFIED trong phạm vi capture/kiểm số; fresh independent OWR review NOT VERIFIED.** Nền `cb18289e0908a8d075a84998b1623ae421a4f365`, PR #18 DRAFT/G1 mở. [Handoff](handoff.json): phần độc lập khi review71 bị chặn bởi lỗi credit agent đã biết; chuẩn bị preview nháp từ frozen71, không thay motion, chọn profile hoặc promote runtime. Review71 vẫn để mở, không lấy preview này làm independent acceptance.

## Xem kết quả

[Video so sánh](media/compare.mp4): **POSE67 trái / VELOCITY70_P3 phải**,1920×576,79frames/30fps/H264. Hai lượt capture riêng, mỗi lượt một character rig/mixer +một FX mixer; không chứng minh bốn mixer cùng cảnh hoặc hiệu năng. [Candidate](media/candidate/single-rig-preview.mp4) / [control](media/control/single-rig-preview.mp4)960×576. [Frame so sánh đã giải mã](media/compare-cut.png).

[PC pause/FX](media/candidate/pc-paused-carry.png) · [PC sau bridge](media/candidate/pc-post-bridge.png) · [touch cut](media/candidate/touch-cut.png) · [touch retry](media/candidate/touch-retry.png) · [control early](media/control/pc-early-carry.png) · [dispose](media/candidate/pc-disposed.png).

[Parent visual samples](visual-review.json) đã mở candidatepaused/touchcut, control early, candidatepostbridge và encodedcomparecut. Guide cyan liền = actual world Muzzle+Y; amber đứt = copied same-time native masked incoming reference. Bốn endpoint markers và hai lines là primitive debug, **không rig/mixer hoặc actor tham chiếu**. Cả hai đoạn dài2m, chuẩn hóa sau transform. `depthTest=false` giúp nhìn guide xuyên sàn/mesh; đây là overlay chẩn đoán, không raycast/va chạm, range/target/miss/hit evidence. Khi hai hướng/socket trùng, hai guide chồng nhau. Native reference có thể nhảy lúc retrigger; không gọi guide native là trajectory liên tục.

Camera review FOV40°,position(3.8,2.3,5.8),lookAt(-.2,.25,.5); không đổi camera game. Actor và bốn endpoints nằm trong viewport mọi live row; max|NDCxy| actor0,639696/guide0,480578. Stats text không chạm header/footer hoặc tràn viewport; cả sáu button≥44CSSpx. Touch là Pixel7landscape giả lập, chưa điện thoại thật. Màu/clip/giáp nguồn vẫn DRAFT, chưa art acceptance hoặc model Tripo mới.

## Timing và điều khiển

Lịch đúng frozen71 manual fixture: Shoot.30/.34/.38, Burst.40, pause.42→.70, Shoot.75, Burst.76, pause.78→.90, Burst1.08, reset1.80, dispose2.40, end2.60. Script setFrame chạy lịch ở30fps, before/after Shoot tại exactcommandtime; UI click/tap kiểm Step/Shoot/Burst/Pause/Retry/Dispose riêng. Không autoplay/controller gameplay mới.

Source preview aim [.13,.38), fire .18, flash [.18,.38) là annotation theo tuổi Shoot. Actual manualFX là Burst gọi rõ; source FX clip~.20s khác runtime flash.09s. Không auto dispatch cue; pause giữ character/carry trong khi FX tiếp và hết hạn. Overlay/sidebar phân biệt source age annotation với actual manualFX.

CutPNG frame23/wall.766666667 là16,7ms sau Shoot.75, không phải exactseam. Tại frame này pose67 angle55,442579°/velocity70 66,291145°; maxima trên PC30fps của fixture này cũng ở đây. **Không thay dense240Hz maxima của71** (manual59,215693°/66,619257°). Các góc khác native không là quality/hit threshold hoặc quyết định chọn profile. Sampled own-pose cut jumps0 tại.30/.34/.38/.75 dựa raw before/after, không suy từ PNG hay lấy0jump làm C1 proof.

## Kiểm tra số và media

[Audit script](audit-media.py) / [report](media-audit.json): **9same-author groups**,81rows/74live mỗi variant, tổng148live rows×14bone/socket nodes. Đọc topology/parent chain từ GLBJSON và current raw TRS, tự compose xyzw TRS bằng NumPy; native chỉ thay2quaternion từ helper cache. Không gọi frozen71 observer hoặc session66 làm oracle trong audit. Đây là thuật toán kiểm riêng nhưng vẫn cùng parent, chưa fresh peer review.

| Kiểm | Max residual / kết quả |
| --- | ---: |
| actual/native FK world matrices |4,44090e−16|
| atan2 angle /socket/tip rederived |1,29411e−15|
| Float32 line buffers vs double endpoints |1,06355e−7m|
| Marker world translation vs endpoints |7,77157e−16m|
| Actor/bone/effect/clock/action receipts vs frozen70 |exact|
| Protected body/native matrices giữa hai variants |exact|

Line buffers, marker matrices, color/dash/depth mode, guide visibility, NDC/body bounds và UI text/button bounds được lấy sau render. Helper giữ1character rig/2mixers; observer thêm0rig/0mixer. Debug guide primitives vẫn thuộc scene preview sau dispose nhưng bị ẩn; không claim chúng đã GPU-dispose, GC hoặc performance. Helper dispose0mixers, aim/geometry DTO null; reset reuse/globalclocks và pause guide/pose stability kiểm bằngraw/UI. Không gọi getter để advance hoặc seek.

8still-to-H264 frame và4hstack-half comparisons đạt correspondence MAE<5/255, số đo đầy đủ trong audit. Đây là ngưỡng so media nén, không chất lượng art/hit. [Retention](capture-retention.json) lưu SHA JSON trước gzip và gzip; không round/drop rows. [Parent reproduction](parent-reproduction.json): chạy lại audit từ **retained gzip/PNG/MP4** khớp auditJSON, compareMP4 và decodedcomparePNG byte-for-byte trên môi trường này; không hứa encoding bit-identical qua mọi máy.

[Protection](protected-files.json):182frozen source/evidence files, gồm cả71, và6runtime/data/scripts/package roots nguyên. [Game checks](game-checks.json)/[logs](checks/):895tests/78files, lint/format/build/assets đạt trong lượt này; docs/native check sau cập nhật nhật ký/canvas. Không đổi dependency hoặc cài thêm công cụ. Renderer Vite dùng localhost/port tự chọn, thư mục output mới ngoài repo; browser/server đóng trong finally. Source raw71/GLB/helpers không đổi.

## Chặn / tiếp theo

[Review status](review-status.json): lỗi workspace agent hết credit được ghi ở71; đầu lượt này chỉ `/root` live, chưa có bằng chứng refill. Không gọi retry agent hoặc hỏi balance; label credit trong ảnh phản ánh điểm chặn đã biết, không lần xác minh balance mới. Parent làm serial fallback theo nama-studio-router; **không independent OWR PASS**. [Provider](provider-status.json): catalogcurl7, Tripo login/credit/jobs NOT VERIFIED; không activation retry, generation hoặc purchase.

Tiếp theo fresh independent review frozen71 source/raw/cue/plots và72 source/raw/encoded/visual. Giữ cả hai DRAFT trong lúc chờ; chưa globalC0/C1/C2/target aim/contact/art/controller/cadence/runtime/performance/máy thật/human/G1 acceptance. Không chọn profile từ video hoặc merge PR.

```sh
node 04-Dev-Plan/qa/ST-22-72/render-aim-guide.mjs /path/to/repo /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study /external/fresh-candidate
node 04-Dev-Plan/qa/ST-22-72/render-aim-guide.mjs /path/to/repo /path/to/repo/05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study /external/fresh-control --control
python3 04-Dev-Plan/qa/ST-22-72/audit-media.py /path/to/repo /external/fresh-candidate /external/fresh-control /external/fresh-audit
python3 04-Dev-Plan/qa/ST-22-72/audit-media.py /path/to/repo /path/to/repo/04-Dev-Plan/qa/ST-22-72/media/candidate /path/to/repo/04-Dev-Plan/qa/ST-22-72/media/control /external/fresh-retained-audit
```

[Raw schema](raw-schema.md) · [Self-review](self-review.md) · [Story](../../stories/ST-22-72-unit-k-aim-guide-preview.md) · [Stamp](stamp.txt) · [Checksums](SHA256SUMS).
