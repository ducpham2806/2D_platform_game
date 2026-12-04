# Nhật ký phiên làm việc

Quy tắc bắt buộc (xem `CLAUDE.md`): cuối mỗi phiên thêm một mục mới lên **đầu** danh sách bên dưới.

Để giảm token đầu phiên:

- File này chỉ giữ **tối đa 3 mục mới nhất**. Khi thêm mục mới mà vượt 3, chuyển mục cũ nhất lên đầu `04-Dev-Plan/luu-tru/06-Nhat-ky-phien-luu-tru.md` (không sửa nội dung).
- Mỗi mục ngắn gọn, khoảng 15 dòng: chi tiết kỹ thuật thuộc về commit và `game/CONTEXT.md`, không chép lại ở đây.
- Mục "Tiếp theo" của mục mới nhất là nơi phiên sau bắt đầu.

Mẫu:

```
## YYYY-MM-DD: <tiêu đề ngắn>
- Nhánh / commit:
- Mục tiêu:
- Đã làm:
- File chính:
- Quyết định:
- Lỗi tìm thấy / đã sửa:
- Kiểm tra: test, lint, format, build, chạy thử
- Còn dở / chưa làm:
- Tiếp theo:
```

---

## 2026-12-04: Lượt giờ · Shoot retrigger và VFX theo active rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `8391027`, PR #18; Git sạch/không có tác vụ chạy lúc đầu, fetch origin không lệch.
- **Mục tiêu:** so restart/queue cho hai request Shoot trong Fall→Land; art review riêng, không mở gameplay phụ thuộc G1.
- **OWR:** Worker planner/adapter, Reviewer core/raw CSV, Reviewer media, Orchestrator reproduction/render/canvas/tích hợp; write set tách scratch.
- **Đã làm:** reuse frozen overlay/clock, clone một base+mỗi request từ defaults nguyên; global clocks, chỉ active rig/mount hiện.
- **Biên/event:** ID/time idempotence/conflict/tie, replacement-before-fire; ledger giữ suppressed, intervals(a,b], seek không dispatch/đổi advance cursor.
- **Core:**88kiểm/16profile;6.648pose riêng và7.064Workerrows+32eventrows kiểm raw độc lập;11joint/600feet theo base,6.216protectedskin tại16cut drift0.
- **Đánh đổi:** restart worst skinjump590,110mm/Muzzle559,159mm tại same-time cut; queuegap0 nhưng B default trễ0,400000024s. Chưa chọn weapon policy.
- **Precision:** raw core maxbone≈29,760nm/matrix≈1,185e−7, không nhầm với actualprotected-base0; CSV maxMuzzle≈0,441nm/foot≈1,624e−15m.
- **Preview:**692frame/11,533333s+19still×2;1.422panelpose/4.266actorstate/socket/FX và encodedPTS/sampledvisual kiểm độc lập; chưa continuous mỹ thuật/contact.
- **Bảo toàn/tái lập:** helper77a7265…24ef/recipe0a3e211…779a; sourceGLB/five runtime giữ hash; parent audit/gzip/events byte-exact,12repro/guardchecks.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-57](qa/ST-22-57/README.md), Story/kế hoạch/CONTEXT/canvas ba board/65media; có stamp/checksum. PR vẫn DRAFT.
- **Chặn:** catalog3D0/cloudsign-in-required; không generation/balance/mua gói, chưa model/rig Tripo mới đúng concept.
- **Tiếp theo:** thử nối pose tay hiện tại vào shot mới để giảm restartjump, giữ body/clock/event/VFX; full-state cancellation/contact/nhịp/G1 còn chờ.

## 2026-12-04: Lượt giờ · Shoot tay phải và VFX trên base đang chạy

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `25c1516`, PR #18; Git sạch/không có agent chạy lúc đầu. Lịch lặp đến trong review được gộp cùng task, không mở việc chồng.
- **Mục tiêu:** thử partial-body Shoot interrupt, giữ Fall→Land thân/chân và Muzzle socket; không hủy fullstate/runtime/G1.
- **OWR:** Worker helper/diagnostics; Reviewer core/raw data; Reviewer media; Orchestrator reproduction/render/canvas/tích hợp. Các gói review được đóng lại từ report thực khi lượt lịch ngắt agent.
- **Đã làm:** inject clock ST-22-55, split37trackbase và2rotationArmR/ForearmR; betaquinticin0,06/out0,08s, nguồn tiếp tục chạy sauoverlay.
- **Core:**108 kiểm đạt;36 profile gồm18masked, 11protectedjoint/6.216protectedskin/600footvertices giữ base drift0 trong mẫu seek.
- **Negative control:**fullbody15/18floorfail/worst−16,458405mm, protectedskin lệch tới382,865mm. Đây là diagnostic, không sửa lịch sử thành đạt.
- **Đối chiếu:**21.840 dòng Worker được rawweightedFK/skin kiểm độc lập; maxfootYerror1,256nm. Independentincremental9.564mẫu protectedskingap~1,60e−15m; Workercoveragekhác có nm endpointresidue.
- **Lỗi sửa:** exactglobalfire tại trigger0,54/age0,18 trước bị trừfloat thành0,17999999999999994; nay so globalwindowhalf-open, beta0 tại globalstart/end.
- **VFX:**dùng fit19fe…974f, cloneFit_MuzzleMount sauhelper, offset2mm/+YMuzzle; MuzzleBurst theo fireage, không projectile/damage/audio/controller.
- **Preview:**476frame/7,933333s/60fps+14still×2panel; cùng base/shotclocks. WitnessvideoR−6,012mm fullbody/+32,450mm masked khác globalgridworst. 980pose/event/socket, encoded/PTS và sampled visual đã review; rawformulafooterror18,542nm có ghi precision. Đã xem witness vàburstpeak.
- **Tái lập / kiểm:**parent audit/gzip/events byte-exact, guard/repro đạt;890test/77file/lint/format/build/docs-check/assets-check/native/publicMCP đạt; source/năm runtimeGLB nguyên vẹn.
- **Bàn giao:**[QA ST-22-56](qa/ST-22-56/README.md), Story/kế hoạch/CONTEXT/canvas ba board/61media. Helper/recipe/clock/events/VFX hashes và tracegzip giữ provenance.
- **Điểm chặn:**catalog3D refresh vẫn0; không generation/balance/mua gói, model Tripo mới đúng concept vẫn chờ provider. Đây chưa là nghiệm thu aim/contact/mỹ thuật/G1.
- **Tiếp theo:**duyệt pose/nhịp và repeated/retrigger/full-state cancellation trong context, trước khi chọn policy runtime.

## 2026-12-04: Lượt giờ · Retiming Land sau fade dài

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `f3eabd0`, PR #18; môi trường khởi động lại đã sẵn sàng, Git sạch/không có agent chạy lúc bắt đầu.
- **Mục tiêu:** xử lý tám ca dip/overlap plant bằng target clock riêng; không sửa source GLB/runtime/state machine/G1.
- **OWR:** Worker clock/diagnostics; Reviewer core/raw data; Reviewer media; Orchestrator reproduction/render/canvas/tích hợp.
- **Đã làm:** giữ fade/envelope/source Fall đang chạy; Land giới hạn clock tại fade end0,18s, rồi quintic catch-up0,12s về1×.
- **Đánh đổi:** fade0,36s giữ nguyên; plantasset0,3→elapsed0,51s, LandEND0,6→0,81s, trễ0,21s. Preset ngắn giữ pose chính xác.
- **Review:** 97 kiểm độc lập đạt;32 retimed qua bound sàn/giữ chân hữu hạn, tám baseline dài lỗi vẫn lưu. Đã đối chiếu mọi29.024 dòng CSV Worker.
- **Số đo:** postplant drift1,370681µm, minfoot~−0,218451µm, rootdrift0/segmentdelta0,323032µm; không nghiệm thu world contact/continuous extrema.
- **Causal nuance:** dip cũ có trước plant; coredenserworst−7,595254mm@.267188s, sampledvideowitness−7,593749mm@.266667s. Retiming trì hoãn tiếp cận, không chỉ dời nhãn event.
- **Clock/mixer:**448pose rawcalibration,13.152mẫu incremental gap~1,876e−15m,792shortposes skin gap0, clamp486mẫu/một event. Custom retiming không là nativewarpfalse tương đương.
- **Lỗi đã sửa:** metadata intervalscale baseline thiếu nay ghi1 khi t≥0/N-A pre-roll; tách interval/requested/effectiveTS/clamp getters. TraceWorker/core nénlossless với raw/gzipSHA.
- **Preview:**466frame/7,766667s/60fps+12still×2=956mixedpose khớp math/clock/event; PTS/encoded/sampled visual đạt, hai panel cùng source/fade/weights, offset0.
- **Tái lập / kiểm:** parent audit/gzip/events byte-exact, chín guard/repro đạt;890test/77file, lint/format/build/docs-check/assets-check/native/publicMCP đạt; source/năm runtimeGLB giữ nguyên.
- **Bàn giao / chặn:**[QA ST-22-55](qa/ST-22-55/README.md), Story/kế hoạch/CONTEXT/canvas ba board/57media. Catalog3D vẫn0; không generation/balance/mua gói, chưa có Tripo model mới đúng concept.
- **Tiếp theo:** duyệt latency/nhịp và interrupted transitions trong context trước runtime; contact/mỹ thuật/gameplay/G1 còn chờ.
