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

## 2026-12-04: Lượt giờ · Shoot Kai mới và preview chớp nòng

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `0d52fc0`, PR #18; repo sạch, không có tác vụ agent dở khi bắt đầu.
- **Mục tiêu:** author Shoot mới, kiểm Idle↔Shoot và bám MuzzleBurst local; giữ game/G1 nguyên phạm vi.
- **OWR:** Worker author/verify/geometry; Reviewer kiểm độc lập asset/mixer/socket/render/media; Orchestrator dựng lại, preview và bàn giao canvas.
- **Đã làm:** GLB chín clip, Shoot 0,6 s; 39 TRS channels/13 joints, chỉ Arm.R/Forearm.R rotation động. Tám clip/mesh/rig/binary prefix nguồn giữ nguyên.
- **Nhịp nháp:** aim từ 0,13 s, fire 0,18 s, recoil 4°, flash hết 0,38 s, trở lại Idle0 ở 0,6 s; không nhận là nhịp game.
- **Review:** 625 kiểm asset/1.171 pose đạt; min aim dot +Z 0,997564, protected body/feet gap 0; endpoint gap tối đa 0,0856 µm.
- **Mixer:** hai fade Idle0↔Shoot cụ thể không setup jump; protected gap khoảng 0,122 µm. Chưa là nghiệm thu blend trong gameplay.
- **VFX:** mount nguồn +Z→Muzzle+Y, canonical offset 2 mm, flash chỉ [0,18;0,38). Chín kiểm socket và 428 frame/8 still khớp phép tính nguồn độc lập.
- **Hình:** video 7,133333 s/60 fps, hai góc 1×/0,25×; tám still và geometry Blender. Kiểm 75 pose không thấy giao mặt cannon với các phần thân được chọn; còn giới hạn mẫu/seam/containment.
- **Tái lập:** builder đóng băng dựng đúng SHA `ae8a355…933a`; guard root/nested/symlink/changed-controls đạt. Đã sửa preview dùng một Three instance.
- **Bàn giao:** `shoot-motion-study/`, [QA/ST-22-50](qa/ST-22-50/README.md), Story/kế hoạch/canvas; thêm bốn media, tổng 37.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check, native/MCP canvas đạt; mã game/runtime/source/smooth bất biến.
- **Điểm chặn:** catalog Tripo/3D vẫn rỗng, không generation/balance/mua gói. Bản nháp mới còn đúng Fall/Land; mỹ thuật/gameplay/G1 chưa nghiệm thu.
- **Tiếp theo:** chuẩn bị Fall/Land trên variant riêng, duyệt nhịp/blend/mỹ thuật trong bối cảnh dùng; không thay runtime trước review cần thiết.

## 2026-12-04: Lượt giờ · author curve chân Kai C1 nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `cbffd92`, PR #18; hoàn tất lượt đang dở trước các lần hourly mới, không chạy chồng.
- **Mục tiêu:** giảm góc gãy/đỉnh vận tốc ở Pose_Check trái và Jump phải trên bản sao; giữ nguồn và runtime bất biến.
- **OWR:** Worker fit/freeze controls; Reviewer kiểm cubic, clearance, temporal và media; Orchestrator dựng lại, render/plot và bàn giao canvas.
- **Đã làm:** sáu quaternion CUBICSPLINE; mesh/13 joints/bind, translation/scale, thân trên/Muzzle, 306 sampler khác và sáu clip còn lại giữ nguyên.
- **Kết quả:** shin peak Pose 198,17→115,95°/s, Jump 1.950,83→769,19°/s; giữ tangent chung/norm dương, C1 chỉ cho sáu rotation local.
- **Độ cao:** kiểm 480/1.920/3.840 Hz cộng key và tinh chỉnh vùng min: Pose −0,023454 mm, Jump −0,091135 mm; đạt ngưỡng hữu hạn ≥−0,1 mm.
- **Đánh đổi:** foot world tối đa 4,198°, ankle XZ 4,745 mm trong phạm vi thử 5°/5 mm. Curve thay interior toàn clip; raw endpoint giữ, gap skin normalization 0,124 µm.
- **Recipe:** controls đóng băng, dựng lại byte-exact SHA `35ec673…70bf9`; solver refit dừng ở 180 evaluations, không nhận là hội tụ/tối ưu toàn cục.
- **Review:** 138 kiểm độc lập; hai video/358 frame và timeline hợp lệ, bốn sheet/ba frame giải mã đã xem, chưa có nghiệm thu xem liên tục của người làm mỹ thuật.
- **Bàn giao:** `smooth-motion-study/`, [QA/ST-22-49](qa/ST-22-49/README.md), Story/kế hoạch/canvas; thêm năm media, tổng 33.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; native/MCP canvas hợp lệ. Không đổi mã game hoặc GLB runtime/nguồn/v1.
- **Quyết định:** DRAFT/REVIEW ONLY; kỹ thuật đạt chưa duyệt mỹ thuật, tự giao, contact/blend/gameplay hoặc G1.
- **Điểm chặn:** Tripo chưa có model 3D khả dụng; không generation/balance/mua gói. Còn thiếu đúng Fall/Land/Shoot; clip nguồn khác còn dip nội suy.
- **Tiếp theo:** kiểm nhịp/contact và blend của bản sao trong bối cảnh dùng, chuẩn bị coverage clip còn thiếu; giữ nghiệm thu mỹ thuật/Tripo/G1 riêng.
