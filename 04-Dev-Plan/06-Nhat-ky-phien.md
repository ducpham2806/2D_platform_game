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

## 2026-12-04: Lượt giờ · Land Kai recovery nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `c7f76ca`, PR #18; repo sạch/không có agent đang chạy lúc bắt đầu; lượt lịch kế tiếp tiếp tục cùng task, không mở việc chồng.
- **Mục tiêu:** author Land riêng từ Fall0 về Idle0, giữ source/runtime và phạm vi G1.
- **OWR:** Worker author/verify/DCC; Reviewer core/mixer; Reviewer media; Orchestrator dựng lại/render/canvas và tích hợp.
- **Đã làm:** GLB 11 clip, Land0,45s/39TRS/13joints/65knots; root identity, pelvis nhún25mm, foot target và two-bone IK đóng băng.
- **Bảo toàn:** mười raw animation JSON/data, 496 accessor, BIN prefix467.936byte và mesh/skin/bind/hierarchy nguồn nguyên vẹn; runtime giữ nguyên.
- **Quyết định:** Arm.L endpoint đảo dấu quaternion tương đương Idle0; không ép dấu raw gây spin. Đủ bảy tên clip chưa nghiệm thu chất lượng.
- **Lỗi đã sửa:** nội suy thẳng gây dip17mm, thay bằng foot trajectories; dùng normalized atan2 tránh acos/tiny-delta nhiễu tốc độ.
- **Review core:** 996 kiểm độc lập đạt; 986 pose dense +8.582 tinh chỉnh; min foot−0,172512µm, max segment delta0,331336µm, root drift0.
- **Điểm nối:** gap Fall0→Land0 0,031248µm / LandEND→Idle0 0; clamp313mẫu. Fade0,12s từ bốn pha Fall paused được kiểm chẩn đoán, mismatch thô tới31,488mm không gọi duyệt blend.
- **Preview:** 622frame/10,366667s/60fps +11still, source math/encoded timestamp và sampled visual được review; fixed offset0, không gravity/contact controller. Có bốn view Blender tại0,225s.
- **Tái lập:** builder solverless dựng cùng SHA `c2906f…874`, controls/provenance tái lập và tám case build/reject đạt; source/five runtime SHA bất biến.
- **Bàn giao / kiểm:** [QA ST-22-52](qa/ST-22-52/README.md), Story/kế hoạch/CONTEXT/canvas; ba board/45media. 890test/77file, lint/format/build/docs-check, native/MCP đạt.
- **Điểm chặn:** catalog3D rỗng; không generation/balance/mua gói. Foot XZ recenter94,671/212,881mm chưa duyệt planted/contact; concept mesh, mỹ thuật/gameplay/G1 còn chờ.
- **Tiếp theo:** review contact/slide và blend trong bối cảnh dùng, chờ Tripo provider/model đúng concept; chưa thay Kai runtime.
