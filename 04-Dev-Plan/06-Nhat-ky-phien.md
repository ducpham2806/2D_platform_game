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

## 2026-12-04: Lượt giờ · Đối chiếu Muzzle với native cùng thời điểm

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `57852e6`, PR #18; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** làm rõ remaining arc/aim bằng guides, giữ motion/model/runtime/G1.
- **OWR:** Worker wrapper/CLI; Reviewer raw/allrows; Reviewer media; Orchestrator repro/render/canvas/integration, scratch tách.
- **Đã làm:** candidate frozen61 và native57 coordinator riêng; đo Muzzle world+Y, góc atan2, socket/2mtip separation; reference không oldC0/target.
- **Dữ liệu:**59Worker/57Reviewerchecks,52profiles/19.276trace+112ledger;80effectivefire/3.320flash/100activeaim eventrows kiểm raw.
- **Kết quả:** rapid p3 max22,880° vs constant35,962° so native; allprofile cùng59,927°/socket0,559159m/tip2,548689m tại commoncutB0,72.
- **Lỗi/sửa:** sửa làm tròn góc và tách actual/metric residual; arc vsoldC0 nhỏ hơn không tự là aimđạt; không claim p3 giảm mọimax. Guide2m không range/projectile/target/hit/miss.
- **Native:** ngoài ownbridge/activeaimfire/flash actual-native gap0 trong mẫu; bridge0,12 trướcaim0,13/fire0,18, chưa nghiệm thu hướng tới enemy.
- **Preview:** hai movie1.054frames/41stills,2.190panelposes/7.626states; mọi field motion/feet/FX cũ khớp61, guidesgeometry/encoded/sampledvisual đạt.
- **Precision:** raw position≤9,603e−13m/direction≤3,907e−13; Float32line quantization≤0,132µm tách riêng, guideamber trùngđècyan/tipcóthểsauHUD.
- **Bảo toàn/tái lập:**17protectedfiles/defaultTRS/tracks/năm runtimeGLB giữ hash; parent JSON/gzip/ledger byte-exact,12reproguards đạt.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-62](qa/ST-22-62/README.md), Story/kế hoạch/CONTEXT/canvas ba board/87media, stamp/checksum; PR DRAFT.
- **Chặn:** catalog3D0/cloudsign_in_required; chưa Tripo model/rig mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** rà full-state cancellation/reset và chuẩn bị quyết định motion; art/targetaim/contact/runtime/perf/G1 còn chờ.

## 2026-12-04: Lượt giờ · Giảm rapid Shoot arc bằng prediction taper

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `fc3cea0`, PR #18; Git sạch/fetch0:0; tiếp đúng task đang chạy, không chạy chồng automation.
- **Mục tiêu:** giảm arc rapid ST60, giữ owncut/body/nativeaimfire; source/GLB/runtime/G1 giữ nguyên.
- **OWR:** Worker adapter/CLI; Reviewer core/raw/allrows/integrity; Reviewer media; Orchestrator repro/render/canvas/integration; scratch tách.
- **Đã làm:** tích phân predictionrate(1-u)^p cho p1/p3, bridge0,12s; p3 timecap0,03s, recursive rawq/omega riêng, frozen controls delegate60.
- **Core:**327checks/52profiles/92seams; toàn7.728pose+7.728metric(actual/base)+112ledger đối chiếu; protected/cut/selectedskin/feet/nativegap0 trong mẫu.
- **Kết quả:** raw dense17.836samples, max deviation vsoldC0 345,121→170,308mm (~50,65%); còn192,716mm vsconstant, chưa art/arc acceptance.
- **Velocity:** p3 default2,719e−5m/s, rapidB1,713e−5/C1,352e−5 tại h1/15360; không tốt hơn constant mọi cut/h, chưa universalC1/C2.
- **Precision:** raw joint/socket81,205nm/matrix1,185e−7; aggregatearc residual≤1,209e−13m; actualselectedskin proof tách riêng. **Lỗi/sửa:** giới hạn2,719e−5 chỉ default/rapid hnhỏnhất, đã ghi rõ scope.
- **Preview/VFX:** hai movie mới1.054frames/41stills,2.190panelposes/7.626actorstates; raw/socket/encoded/sampled review; currentactorFX và suppression giữ nguyên.
- **Bảo toàn:** source/defaultTRS/tracks/frozenhelpers/năm runtimeGLB giữ hash; parent byte-exact/12reproguards đạt. Taper thay acceleration, không actualpostblendrate claim.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-61](qa/ST-22-61/README.md), Story/kế hoạch/CONTEXT/canvas ba board/82media; stamp/checksum, PR DRAFT.
- **Chặn:** catalog3D0/cloudsign_in_required; chưa Tripo model/rig mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** kiểm remaining arc/aim trong context trước chọn motion/window/policy; contact/fullstate/perf/mỹ thuật/runtime/G1 còn chờ.

## 2026-12-04: Lượt giờ · Candidate giữ pose và vận tốc góc Shoot

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `7fdb1e3`, PR #18; Git sạch, không agent chạy lúc đầu; fetch origin không lệch.
- **Mục tiêu:** giảm finite velocity mismatch tại cut, giữ body/base/native aim/fire; không đưa vào runtime/G1.
- **OWR:** Worker adapter/CLI/guard, Reviewer raw/core/all rows/integrity, Reviewer media, Orchestrator reproduction/render/canvas/integration; scratch tách.
- **Đã làm:** reuse frozen58 topology/controls và57/56/55/math59; recursive raw pose+omega từ left stencil, adaptive h≤outgoingAge/4, prediction Exp(omega*age) rồi quintic sang native.
- **Core:**288kiểm/55profile/90seam;7.560pose+7.560metric (actual/base),116ledger đối chiếu; cutskin/Muzzle/protected6216/11joint/selected600feet/nativeaimfire0 trong mẫu.
- **Velocity:** default2,735612e−5m/s vsold0,3073; rapidB6,634054e−6/C1,931988e−5 vsold8,2899/1,7352 ở h1/15360; không general C1.
- **Precision:** raw dense joint/socket81,205nm/matrix1,185e−7; finite velocity residual3,874e−11m/s/angular3,617e−11rad/s, khác remaining gap.
- **Đánh đổi:** raw integrity18.809mẫu xác nhận rapid arc lệch oldcontrol345,121mm tạiC/t0,35s; hypotheticalprediction1,73658rad/minunitdot0,912767, chưa art/contact acceptance.
- **VFX/preview:** hai movie mới1.054frame+39still,2.186panelposes/7.610actorstates; raw quaternion/socket/FX/encodedPTS/sampledvisual đạt, flash cũ vẫn tắt.
- **Bảo toàn/tái lập:** source/tracks/defaultTRS/helper cũ/năm GLB giữ hash; parent JSON/hai gzip/ledger byte-exact,12repro/guardchecks.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-60](qa/ST-22-60/README.md), Story/kế hoạch/CONTEXT/canvas ba board/77media; cóstamp/checksum, PR DRAFT.
- **Chặn:** catalog3D0/cloud cần đăng nhập; chưa model/rig Tripo mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** review/giảm rapid arc deviation trong context trước chọn window/policy; fullstate/contact/mỹ thuật/runtime/perf/G1 còn chờ.
