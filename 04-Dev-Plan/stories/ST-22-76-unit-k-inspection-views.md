# ST-22-76 · Góc kiểm mũ/pháo Unit-K

- **Epic:** EP-22 Asset P0 / Three.js r170 / OhMyGame beta.5.12.
- **Trạng thái:** DONE trong phạm vi camera/tool và review hữu hạn; công cụ xem nguồn nháp, chưa art/profile/runtime/G1 acceptance.
- **Nền:** `79582abda3b6587b998021101fed5fe0a5c09623`; room75 và mọi nguồn helper/GLB/FX đóng băng.
- **OWR:** `inspection_worker76` triển khai scratch; fresh `inspection_reviewer76` kiểm độc lập sau freeze; root build/capture/integrate/check/canvas/nhật ký.

[Room75](../qa/ST-22-75/README.md) chỉ có camera toàn thân cố định; Reviewer đã nêu giới hạn xem chi tiết mesh. Bản riêng ST76 bổ sung góc kiểm và zoom đồng bộ để thu ghi nhận mũ/pháo cùng motion/aim, không chỉnh mesh/rig/clip/VFX hoặc chọn profile. [QA76](../qa/ST-22-76/README.md) ghi nguồn và phạm vi đã kiểm.

- [x] Bản riêng build static, giữ frozen75, provenance/hash/license; không đổi game entry hoặc cấu hình build game.
- [x] Bảy preset: 3/4 cũ, trước +Z, sau −Z, bên +X/−X, chi tiết mũ/pháo. Cặp camera giống hệt, target cố định từ nguồn đo rõ; không auto-follow từng tay.
- [x] Zoom có giới hạn và reset góc xem, nhãn rõ; đổi view chỉ thay camera, không reset/advance/pause session.
- [x] JSON nháp gắn preset/zoom/camera/framing anchor với frame/scenario/input hash; text thuần, không chọn winner/phê duyệt/gửi mạng.
- [x] Default camera và manual pose/clock/FX/observer giữ parity frozen75/74; kiểm full-body framing chọn mẫu, detail crop khai báo, guide world endpoints giữ.
- [x] 13Worker selfgroups và18fresh ReviewerPASS(17kỹ thuật+1ảnh)/0NEEDS WORK/2scope ngoài NOTVERIFIED;39pins/21filebundle.158manualrows,21view/zoom,30independentfrustumcases;PC/cảm ứng/keyboard/export/source isolation và ảnh mở đạt hữu hạn.
- [x] Kiểm game/docs/assets/native OhMyGame, bảo toàn 440 file cũ/6 roots, append canvas và nhật ký/commit.
- [ ] Art/naturalness/contact/target/C1/runtime/performance/máy thật/human/G1 acceptance.

Tiếp theo: dùng góc mới thu nhận xét tạo hình/motion/aim trước quyết định profile. Provider/login/credit/job Tripo mới chưa xác minh; không tạo job hoặc mua gói.
