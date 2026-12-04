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

## 2026-12-04: Lượt giờ · Blend Fall đang chạy sang Land

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `3deba57`, PR #18; repo sạch, không có agent đang chạy khi bắt đầu.
- **Mục tiêu:** kiểm moving-source transition và seam; không đổi GLB/runtime/state machine/G1.
- **OWR:** Worker helper/diagnostics; Reviewer core/raw weighted FK/CSV; Reviewer media; Orchestrator dựng lại/render/canvas/tích hợp.
- **Đã làm:** helper browser pure ESM, recipe đóng băng; Fall unpaused/Repeat và Land chạy/clamp, manual linear/quintic weights, không warp.
- **Dữ liệu:** 32 cấu hình/13.088 mẫu; reviewer đối chiếu mọi dòng CSV, 108 kiểm implementation đạt. Không diễn giải thành 32 transition được nghiệm thu.
- **Đạt hữu hạn:** 24 ca fade0,06/0,12/0,18s qua floor/giữ chân; postplant drift tối đa1,371µm.
- **NEEDS WORK:** tám fade0,36s còn source qua plant, dip sàn tới−7,594mm; loại khỏi nhóm preset ngắn, không ép floor/physics để đạt.
- **Seam:** defaultphase0,4/fade0,12/h1/1920 foot-marker secant gap start0,205123→0,000438m/s, end0,679109→0,007595m/s; không chứng minh world C1.
- **Đánh đổi:** peak envelope rate quintic1,875× linear, giữa fade có thể nhanh hơn; nativeFloat32/originalpose và source enable/clock saufade được phân biệt.
- **Đối chiếu:** native400mẫu/manualvisiblefootgap~11,2nm; seek/incremental12.352mẫu gap~1,876e−15m. Clamp getter nuance được ghi rõ.
- **Preview:** 392frame/6,533333s/60fps +12still×2panel =808mixedpose khớp math; PTS/encoded/sampled visual đạt cho preset mặc định, không có tám ca dài trong video.
- **Tái lập / kiểm:** parent audit/hai CSV byte-exact; chín case guard/repro đạt. 890test/77file, lint/format/build/docs-check/assets-check, native/publicMCP đạt; source/năm runtime GLB nguyên vẹn.
- **Bàn giao / chặn:** [QA ST-22-54](qa/ST-22-54/README.md), Story/kế hoạch/CONTEXT/canvas ba board/53media. Catalog3D rỗng, không generation/balance/mua gói; chưa có Tripo model mới đúng concept.
- **Tiếp theo:** duyệt nhịp preset ngắn, xử lý overlap plant và interrupted transitions trước runtime; contact/mỹ thuật/gameplay/G1 còn chờ.

## 2026-12-04: Lượt giờ · Pha giữ chân Land Kai nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `66a1fe2`, PR #18; repo sạch, không có agent đang chạy khi bắt đầu.
- **Mục tiêu:** chuyển recenter chân về trước event và giữ target sau event; không đổi source/runtime/G1.
- **OWR:** Worker author/verify/DCC; Reviewer core/mixer; Reviewer media; Orchestrator dựng lại/render/canvas/tích hợp.
- **Đã làm:** Land0,6s thay riêng trên bản sao 11 clip, plant0,3000000119s đúng knot64/129; foot target Idle cố định nửa sau, root identity, pelvis nhún25mm.
- **Bảo toàn:** mười raw animation khác, 536 accessor, BIN prefix569.596byte và static mesh/skin/hierarchy; Land cũ trên source và năm runtime GLB nguyên vẹn.
- **Review core:** 1.047 kiểm độc lập đạt; 1.390 pose dense +1.396 tinh chỉnh, postplant641pose/600đỉnh chân.
- **Số đo:** max foot vertex XYZ drift1,370681µm / ankle0,707726µm; minfoot−0,218461µm, segmentdelta0,323032µm, rootdrift0.
- **Điểm nối:** gap Fall0→Land0 0,031248µm / endIdle0=0; clamp386mẫu/một event; năm fade nguồn paused đạt phạm vi chẩn đoán, không nghiệm thu moving-source blend.
- **Đánh đổi:** netXZ vẫn94,671/212,881mm; Shin.L403,906°/s so329,696°/s cũ. OldLand không có plant event, so nửa cuối là cửa sổ mô tả khác thời lượng.
- **Preview:** 680frame/11,333333s/60fps +12still khớp FK/skinning độc lập; encoded timestamp và sampled visual đạt; offset0/không gravity/contact controller.
- **Tái lập:** builder solverless dựng đúng SHA `c036e1…971`, provenance controls/tám case build-reject đạt; bốn view Blender tại0,3s đã xem.
- **Bàn giao / kiểm:** [QA ST-22-53](qa/ST-22-53/README.md), Story/kế hoạch/CONTEXT/canvas; ba board/49media. 890test/77file, lint/format/build/docs-check/assets-check, native/MCP đạt.
- **Điểm chặn:** catalog3D rỗng; không generation/balance/mua gói. Target-lock hữu hạn chưa là world contact/mỹ thuật/gameplay/G1; model mới đúng concept vẫn chờ Tripo.
- **Tiếp theo:** review nhịp trước/sau event và moving-source blend trong bối cảnh dùng; chưa thay Kai runtime hoặc chốt G1.
