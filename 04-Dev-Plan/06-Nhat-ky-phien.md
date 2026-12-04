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

## 2026-12-04: Lượt giờ · Nối pose tay khi Shoot retrigger

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `09d8784`, PR #18; Git sạch, không có tác vụ chạy lúc đầu, fetch origin không lệch.
- **Mục tiêu:** giữ pose tại cut rồi sang live incoming, không thêm delay kiểu queue hoặc đổi game/G1.
- **OWR:** Worker adapter/CLI/guard, Reviewer core/raw trace, Reviewer media, Orchestrator reproduction/render/canvas/integration; write set scratch riêng.
- **Đã làm:** reuse frozen coordinator57/overlay56/clock55; chỉ hai local quaternion tay, snapshot outgoing đã carry cho bắn dồn, first/gap/end tie không carry.
- **Biên:** same-time bỏ zero interval, last stable ID; replacement-before-fire/ledger/seek/advance giữ nguyên. Bridge0,06/0,12s xong trước aim0,13/fire0,18s.
- **Review:** 126 kiểm/24profile, toàn9532Workerrows+48eventrows kiểm raw độc lập. C0 cut và native identity ở bridge end/aim/fire được đo riêng.
- **Số đo / precision:** candidate cut skin/Muzzle0; hard skin590,110mm/Muzzle559,159mm; protected body/feet0. Raw core joint/socket position81,205nm, CSV Muzzle vector0,496nm; sai số không là C1.
- **VFX:** flash cũ vẫn tắt tại request mới, dù snapshot pose còn đóng góp; chỉ active rig/currentMuzzle và mount mới được hiện.
- **Preview:** 548frame+19still×2, 1134panelpose/3402actorstate được kiểm math/encodedPTS/sampledvisual; có stamp/checksum.
- **Bảo toàn/tái lập:** parent audit/gzip/events byte-exact, verifier reproduction/guards đạt; source/helper cũ/năm GLB runtime giữ hash.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-58](qa/ST-22-58/README.md), Story/kế hoạch/CONTEXT/canvas ba board/69media; PR còn DRAFT.
- **Chặn:** catalog3D0/cloud cần đăng nhập; không generation/balance/credit/mua gói, chưa model/rig Tripo mới đúng concept.
- **Tiếp theo:** đo vận tốc tay tại seam và thử trong context; C0 không bảo đảm vận tốc/C1, mỹ thuật/contact/full-state cancellation/runtime/G1 còn chờ.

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
