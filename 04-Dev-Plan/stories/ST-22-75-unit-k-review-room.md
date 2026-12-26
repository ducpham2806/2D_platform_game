# ST-22-75 · Phòng đối chiếu bridge Unit-K

- **Epic:** EP-22 Asset P0 / Three.js r170 / OhMyGame beta.5.12.
- **Trạng thái:** DONE trong phạm vi công cụ review và kiểm kỹ thuật hữu hạn; công cụ riêng, model/motion/VFX DRAFT; chưa chọn profile hoặc nghiệm thu G1.
- **Nền:** `32bfe1c852cc42f5da10791691b3001a925258a3`; bảo toàn nguồn/evidence ST-22-74 và runtime.
- **OWR:** Worker `review_room_worker75` triển khai trong scratch; fresh `review_room_reviewer75` kiểm độc lập sau khi đóng băng nguồn; root Orchestrator tích hợp/check/canvas/nhật ký.

Hai cấu hình frozen70 T=0,12 s và candidate74 T=0,08 s dùng cùng helper70 và observer71, hiển thị đồng thời để người review xem art/motion/aim trên một timeline. Không tạo model/clip/VFX mới hoặc chuyển cấu hình vào runtime. [QA75](../qa/ST-22-75/README.md) ghi phiên bản và phạm vi kiểm thật.

- [x] Build tĩnh riêng, dùng dependency sẵn có; hash nguồn/GLB/config và license Three được giữ.
- [x] Một timeline 30 fps, play/pause xem, ±1 frame, scrub, restart và scenario; phân biệt pause timeline với pause character trong fixture.
- [x] Hai session độc lập, tối đa 4 mixer live; seek ngược/đổi scenario hủy session cũ; không mutate nguồn hoặc lẫn material FX giữa panel.
- [x] Bật/tắt guide chỉ đổi hiển thị; 2 m không là tầm bắn/target/miss/hit.
- [x] Xuất nhận xét JSON cục bộ, plain text, gắn scenario/frame/input hash và trạng thái DRAFT_OBSERVATION_NOT_APPROVAL; không nút duyệt/chọn winner/gửi mạng.
- [x] 19 nhóm Worker self-check; 13 nhóm fresh Reviewer PASS (12 kỹ thuật + 1 quan sát ảnh)/0 NEEDS WORK/2 scope ngoài NOT VERIFIED. 158 dòng manual khớp frozen74; 25 lượt đổi/seek, export và lifecycle; ảnh PC/cảm ứng giả lập chạy thật đã mở.
- [x] Ghi kiểm game/docs/assets/native OhMyGame, append canvas, nhật ký và commit.
- [ ] Art/contact/target, cảm giác chuyển động, profile decision, runtime/performance, máy thật/human/G1 acceptance.

Tiếp theo: dùng công cụ để thu nhận xét người review trước quyết định profile; giữ hai cấu hình DRAFT. Model/rig mới chờ provider/đăng nhập/credit được phép và trạng thái job rõ ràng.
