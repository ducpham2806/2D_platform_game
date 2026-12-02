# ST-12-03a · Âm hành động và mục tiêu Trạm phản lực

- **Epic:** EP-12; **Ưu tiên:** P1; **Trạng thái:** DONE (02/12/2026, phạm vi âm tạm Trạm phản lực).
- **Loại:** Logic, Integration, Audio; **Engine:** Three.js r170, Web Audio hiện có.
- **Phụ thuộc đã có:** ST-22-25 (bus/cài đặt), ST-22-26 (vòng đời nhạc) và runtime Trạm phản lực ST-22-06. Không phụ thuộc toàn bộ ST-12-01…04 MVP chưa triển khai.
- **Bằng chứng:** test phân loại cue và lifecycle, parser cấu hình, kiểm trình duyệt PC/cảm ứng và bản ghi âm tạm.

## Mục tiêu và quyết định

Người chơi nghe phản hồi khi thao tác được chấp nhận và khi hoàn thành mục tiêu trong Trạm phản lực. GDD12 cho phép làm âm trước G1; dùng âm tổng hợp tạm theo bus hiện có, không thay thế việc duyệt âm cuối. ADR-003 giữ luật di chuyển/chiến đấu trong mô phỏng.

Phạm vi chín sự kiện: nhảy, đáp đủ mạnh, lướt, viên bắn thực sự rời nòng, rơi, hồi sinh, relay mở cổng, checkpoint mới và về đích. Nhảy/lướt/đáp/bắn theo thay đổi trạng thái sau từng bước cố định, không dựa vào nút nhấn hoặc clip (Shoot có thể che Jump/Land). Cấu hình tone, biến thể, bus và ngưỡng đáp nằm trong audio.json, parser kiểm.

Nhảy ≤0,12 s, lướt ≤0,25 s; không thêm bước chân. Relay/checkpoint/kết quả dùng bus UI, các âm hành động dùng SFX. Số liệu âm là giá trị tạm để nghe thử, không thay gameplay. Cue về đích có vòng đời riêng để phát một lần và kết thúc ở màn kết quả; retry/ẩn tab/mute dừng nó. Không phát bù cue cũ khi tiếp tục.

## Files

- 03-Data/audio.json; game/src/core/audio-config.ts.
- game/src/logic/audio/station-feedback.ts (nếu cần classifier thuần); game/src/prototype3d/verdant-audio.ts; game/src/prototype3d/main.ts.
- Test audio/config/lifecycle; 04-Dev-Plan/qa/ST-12-03a/.
- Epic/CONTEXT/kế hoạch/nhật ký do Orchestrator cập nhật.

## Tiêu chí nghiệm thu

- [x] Chín cue gắn đúng sự kiện đã được mô phỏng chấp nhận; cooldown/nút bị từ chối không phát âm; không phát nhiều lần vì một khung có nhiều bước.
- [x] Đáp nhẹ và đáp sau hồi sinh không phát tiếng đáp mạnh; sự kiện ưu tiên rơi/hồi sinh/kết quả không tạo cue thừa.
- [x] Master/SFX/UI/mute hoạt động theo bus; pause, ẩn tab, retry dừng đúng nguồn; kết quả không bị cắt ngay khi chuyển idle.
- [x] Bảo toàn âm Thorna, nhạc và cảnh báo; không thay vật lý/model hoặc cấu hình bố trí.
- [x] Test/lint/format/build/docs-check và smoke trình duyệt đạt; Reviewer kiểm độc lập và có bản ghi.

## Review và giới hạn

- **Reviewed by:** studio_reviewer — PASS native app PC/cảm ứng, 13 ca service thực và mapping chín cue qua trọn tuyến. Native tab-hidden và chất lượng nghe người thật vẫn chưa nghiệm thu.
- **Chưa nghiệm thu:** kho âm MVP đầy đủ, LUFS/mệt tai/nghe thử người thật, thiết bị thật và G1.
