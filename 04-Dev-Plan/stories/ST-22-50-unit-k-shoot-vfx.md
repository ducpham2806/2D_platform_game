# ST-22-50 · Shoot Unit-K nháp và preview chớp nòng

- **Trạng thái:** DRAFT / REVIEW ONLY — clip mới đã kiểm kỹ thuật, chưa nghiệm thu mỹ thuật/nhịp/gameplay/G1.
- **Phạm vi:** author Shoot mới trên bản sao ST-22-49; kiểm Idle↔Shoot và preview MuzzleBurst có sẵn. Không thay model/runtime hoặc thêm logic bắn.
- [x] Thêm clip thứ chín tên Shoot, không đổi tên hoặc sửa tám clip cũ.
- [x] Đủ 39 TRS target cho 13 joints; chỉ Arm.R/Forearm.R rotation chuyển động, thân/chân giữ Idle0.
- [x] Nâng/nhắm, fire 0,18 s, giật nhẹ, giữ hướng trong flash window và trở lại Idle0 tại 0,6 s.
- [x] Reviewer độc lập kiểm 625 điều kiện asset, C1 hai rotation, aim, endpoint, bảo toàn nguồn và mixer crossfade cụ thể.
- [x] Tái dùng mount/VFX nguồn, chớp chỉ hiện trong [0,18; 0,38); chín kiểm socket và 428 frame/8 still khớp số đo độc lập.
- [x] Lưu builder/controls, kiểm tái lập, hình học mẫu, video và canvas.
- [ ] Duyệt nhịp, silhouette, blend ở tình huống sử dụng; không nhận timing preview là nhịp bắn game.

[Bằng chứng và giới hạn](../qa/ST-22-50/README.md). Bản nháp có 5/7 tên clip runtime bắt buộc; còn thiếu Fall/Land. Chưa có model/rig/animation Tripo mới hoặc nghiệm thu tạo hình theo concept.

[ST-22-51](ST-22-51-unit-k-fall-loop.md) thêm Fall trên variant riêng, giữ gói Shoot này bất biến; variant mới còn đúng Land.
