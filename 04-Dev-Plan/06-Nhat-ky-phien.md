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
