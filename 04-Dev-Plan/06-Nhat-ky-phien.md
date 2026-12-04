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

## 2026-12-04: Lượt giờ · Đo vận tốc qua Shoot retrigger

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `d03ac1b`, PR #18; Git sạch, không agent chạy lúc đầu, fetch origin không lệch.
- **Mục tiêu:** phân biệt cut pose C0 và vận tốc trên nguyên ST58, không sửa motion/runtime/G1.
- **OWR:** Worker diagnostic/CLI/guard, Reviewer analytic/raw/all rows/plot, Orchestrator reproduction/plots/canvas/integration; scratch riêng.
- **Đã làm:** second-order stencil old/new anchor tách biệt, quaternion log trên bản sao normalize;7h từ1/240 đến1/15360s, marker m/s và local angular rad/s.
- **Dữ liệu:**34profile(24grid+10edge),51seam(32cut/19end);4.284pose+4.284metric rows gồm actual/base,72ledger; skip/boundary/key distance/hiddennominalflash minh bạch.
- **Review:**91kiểm độc lập đạt; toàn trace đối chiếu; raw position1,761e−15m, velocity3,628e−11m/s/angular2,657e−11rad/s, recorded recomputation0.
- **NEEDS WORK:** pose jump0 nhưng Muzzle velocity gap default0,307300m/s, rapidB8,289872/C1,735171m/s ở h nhỏ nhất; chưa giữ vận tốc/C1.
- **Phạm vi:** protected Pelvis/Foot marker position/velocity theo base0; không kiểm toàn skin velocity. Hard jump không chia h để gọi physical velocity.
- **Hình:**3biểu đồ PNG/SVG có input SHA/plot receipt/review ảnh thực; ST58 movie chỉ tham chiếu giữ hash, không fresh3D/rapidmovie.
- **Tái lập:** Worker42kiểm, parent JSON/hai gzip/ledger byte-exact,12repro/guard; source/default TRS/tracks/helper cũ/năm GLB giữ nguyên.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-59](qa/ST-22-59/README.md), Story/kế hoạch/CONTEXT/canvas ba board/72media; PR vẫn DRAFT.
- **Chặn:** catalog3D0/cloud cần đăng nhập; chưa model/rig Tripo mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** thử nối mang pose và vận tốc outgoing, giữ body/base/aim/fire; full-state cancellation/contact/mỹ thuật/runtime/G1 còn chờ.
