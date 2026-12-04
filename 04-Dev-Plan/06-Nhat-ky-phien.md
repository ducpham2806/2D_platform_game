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

## 2026-12-04: Lượt giờ · Fall Kai in-place nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `e1d81fc`, PR #18; repo sạch, không có agent đang chạy khi bắt đầu.
- **Mục tiêu:** author Fall riêng từ Jump END, kiểm loop/handoff và giữ source/runtime/G1 nguyên phạm vi.
- **OWR:** Worker author/verify/DCC; Reviewer kiểm raw/sampler/FK/loop/fade/media; Orchestrator dựng lại, render/canvas và bàn giao.
- **Đã làm:** GLB mười clip, Fall 0,8 s, 39 TRS/13 joints; tám rotation flex/brace nhỏ, mọi translation/scale và torso/forearm/root giữ reference.
- **Bảo toàn:** chín clip, mesh/material/skin/hierarchy, 455 accessor và BIN prefix 460.548 byte nguồn giữ nguyên; không đổi tên DashToFall/AirLand.
- **Reference:** Jump END 0,2333333343 s, pelvis T như Idle0 nhưng pose khác; foot min nguồn L112,635405/R4,042964 mm là asset pose, không gravity.
- **Review:** 940 kiểm độc lập đạt; endpoint gap tối đa 0,113425 µm, static/root drift0; min foot mới L112,635296/R4,042939 mm.
- **Loop/fade:** Repeat2,25 chu kỳ/866 mẫu khớp directphase, hai event; seam probes và fade JumpEnd→Fall0,12s đạt phạm vi nháp, còn residue double đã ghi.
- **Preview:** 728 frame/12,133333s/60fps +10 still khớp FK/skinning độc lập; root display cố định +0,35m, không gravity/world controller. Đã xem DCC/sequence/decoded samples.
- **Tái lập:** builder đóng băng dựng đúng SHA `55e8b3…ceb9`, bảy case build/reject bảo vệ root/nested/symlink/output-file/controls; không cài thêm hoặc gọi provider.
- **Bàn giao:** `fall-motion-study/`, [QA/ST-22-51](qa/ST-22-51/README.md), Story/kế hoạch/canvas; thêm bốn media, tổng41.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check, native/MCP canvas đạt; game/runtime/Shoot source bất biến.
- **Điểm chặn:** catalog3D vẫn rỗng, không generation/balance/mua gói. Bản nháp mới chỉ thiếu Land; nhịp/mỹ thuật/contact/gameplay/G1 chưa nghiệm thu.
- **Tiếp theo:** author Land từ Fall và kiểm các entry phase, duyệt mỹ thuật/blend trong bối cảnh dùng; chưa thay Kai runtime.
