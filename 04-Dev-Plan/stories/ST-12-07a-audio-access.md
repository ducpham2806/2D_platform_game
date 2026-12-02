# ST-12-07a · Bảng Âm thanh: bàn phím và cảm ứng

- **Epic:** EP-12; **Trạng thái:** DONE (02/12/2026, bảng prototype); **Ưu tiên:** P1; **Loại:** UI/Integration.
- **Nguồn:** GDD12 §6.1–6.2 và mẹo iOS/Bluetooth; GDD14 §5. Dùng bảng prototype hiện có, chưa phải toàn bộ Settings MVP.
- **Phụ thuộc đã có:** ST-22-25/26 và ST-12-03a. Không phụ thuộc model Kai đúng hoặc quyết định G1.

## Phạm vi và tiêu chí nghiệm thu

- [x] Năm thanh có nút −/+ để chỉnh không cần kéo, bước và giới hạn đọc từ config; giá trị hiện tại đọc được cho công cụ trợ năng.
- [x] Tab/Shift+Tab tới đủ điều khiển native dialog, không kích hoạt điều khiển phía sau; phím mũi tên đổi một nấc; Esc/Đóng trả focus về nút mở và dừng âm mẫu. Mở từ tạm dừng không tiếp tục trận.
- [x] Mute giữ nguyên mức thanh; nhãn và trạng thái trợ năng nhất quán. `aria-label="Tắt tiếng"` ổn định cùng `aria-pressed` là mẫu toggle hợp lệ, không coi đó là lỗi tự thân.
- [x] Lỗi ghi localStorage có thông báo đọc được; thiết lập vẫn áp dụng trong phiên. Mẹo âm iOS/Bluetooth ngắn, không khẳng định đã kiểm thiết bị thật.
- [x] Vùng chạm ≥48 px, chữ ≥16 px trong phạm vi bảng; bảng PC/Pixel 7 ngang không tràn viewport, có thể cuộn tới mọi điều khiển.
- [x] Reviewer kiểm trình duyệt thật, ảnh/AX và smoke. Không đổi physics/input/map/runtime âm để làm UI đạt.

## Files và review

Worker sở hữu index.html, audio-panel.ts, CSS liên quan và bộ kiểm UI; Orchestrator cập nhật Epic/kế hoạch. Bằng chứng tại `04-Dev-Plan/qa/ST-12-07a/`. Chưa nghiệm thu gamepad, screen reader thực, iOS/máy thật, LUFS hoặc toàn bộ ST-12-07 MVP.

## Review độc lập

**Reviewed by:** studio_reviewer — PASS native PC/Pixel7 ngang, fixture20 bước và lỗi ghi localStorage; âm mẫu thực có trace bắt đầu rồi bị ngắt khi Esc, phase/focus giữ đúng. Native dialog có thêm điểm Tab vào chính vùng cuộn trên cảm ứng; 17 điều khiển tương tác vẫn tới đủ và không tới control nền. Source/build và giới hạn nghiệm thu trong QA; smoke cuối được ghi ở bàn giao OWR.
