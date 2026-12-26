# ST-22-51 · Fall Unit-K in-place nháp

- **Trạng thái:** DRAFT / REVIEW ONLY — 940 kiểm kỹ thuật độc lập đạt, chưa nghiệm thu mỹ thuật, tiếp đất hoặc gameplay/G1.
- **Phạm vi:** author Fall mới trên variant Shoot, nối từ Jump END và lặp tại chỗ; không đổi chín clip nguồn hoặc logic trọng lực.
- [x] Thêm đúng clip thứ mười Fall; không đổi tên DashToFall/AirLand để giả định coverage.
- [x] Đủ 39 TRS/13 joints; tám rotation chân/tay chuyển động nhỏ, torso/forearm/root và mọi local translation/scale giữ reference Jump END.
- [x] Giữ nguyên mesh/bind/hierarchy/material, toàn bộ source binary/accessors và chín animation JSON/data.
- [x] Chứng minh local C1/norm dương, đo seam/LoopRepeat/mixer fade, endpoint roundoff dưới 1 µm.
- [x] Dựng lại byte-exact, kiểm guards, bốn góc Blender, preview hai vòng và source math của 728 frame/10 still.
- [ ] Duyệt nhịp, silhouette và handoff ở bối cảnh dùng; thêm Land trên variant riêng.

[Bằng chứng và giới hạn](../qa/ST-22-51/README.md). Preview đặt display group cố định +0,35 m để xem tư thế, không bake root descent hoặc giả lập trọng lực. Variant mới có 6/7 tên clip bắt buộc, còn đúng Land.

Tiếp nối: [ST-22-52](ST-22-52-unit-k-land-recovery.md) thêm Land recovery trên bản sao riêng; variant Fall mười clip này giữ nguyên.
