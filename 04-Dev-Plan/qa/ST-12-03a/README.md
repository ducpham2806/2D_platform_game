# ST-12-03a · Âm hành động/mục tiêu Trạm phản lực

## Bản và phạm vi đã kiểm

Cây làm việc dựa trên main e46b92b, Three.js r170, Node 24, Chromium hệ thống. Nguồn logic/audio.json ghi hash trong `stamp.txt`. Kai và toàn bộ physics/input/map/model giữ nguyên. Các cue là âm tổng hợp tạm từ mã dự án, không dùng nguồn âm ngoài.

Worker kiểm 18 test phạm vi audio (gồm 4 test cũ, 14 test mới); Orchestrator kiểm toàn bộ 872 test, lint, format, TypeScript/build và docs-check. Từng phần của EP-12 MVP vẫn theo ma trận Epic; không đánh dấu toàn bộ AudioService/danh mục MVP xong.

## Kiểm độc lập trong trình duyệt

**PASS — input thực và âm thực:** PC/Pixel 7 ngang giả lập, đồng hồ thực, thao tác qua listener game. Cue nhảy/đáp/lướt/bắn khớp hành động được chấp nhận; nhảy trên không và dash đang cooldown không tạo cue giả. Giữ bắn có số cue khớp số viên thực sự bắn. Một lượt rơi và hồi sinh có đúng một cue mỗi loại, không tạo tiếng đáp giả. Retry đặt lại trạng thái và không phát đuôi âm cũ. [Báo cáo](reviewer-native-report.json), [trace PC](pc-identified-events.json), [trace cảm ứng](touch-identified-events.json).

**PASS — mixer/lifecycle:** native Web Audio của source hiện hành sau một thao tác mở khóa thật: Master/SFX/UI/mute theo bus; pause ngắt âm, tiếp tục không phát lại; mỗi id chỉ giữ một nguồn, tối đa 9 ID; cue finish qua UI → Master tiếp tục sau idle, kết thúc tự nhiên rồi context nghỉ, retry/background API/mute ngắt đúng. [13 ca service](reviewer-service-report.json), [trace](service-identified-events.json). Kiểm service trực tiếp không được dùng thay cho kiểm mapping hành động trong app.

**Đổi tiêu điểm/tab:** đã kiểm đường handler blur/visibility được mô phỏng và AudioContext thực sự suspend; headless Chrome không cung cấp chuyển tab native tương ứng. **NOT VERIFIED: native tab visibility trên trình duyệt/điện thoại thật.**

## Bản ghi và ảnh

- [Âm hành động PC](pc-station-actions.webm), [cảm ứng](touch-station-actions.webm): master output thực của app, khoảng 23/21 giây, test tách mix với Music=0, SFX=1, UI=1. Không phải bản mix mặc định đã duyệt.
- [Chín cue/lifecycle service](service-cues.webm): nguồn Web Audio thật nhưng phát theo kịch bản kiểm service, không phải trọn tuyến tự chơi.
- [Ảnh PC](pc-station-audio.png), [ảnh cảm ứng](touch-station-audio.png).
- [Phân tích mẫu ghi](recording-analysis.json): có tín hiệu thực; sample peak của hai mẫu thấp hơn 1, mute RMS=0 trong phép kiểm. Không suy ra true peak/LUFS/mệt tai của một lượt chơi đại diện từ phép đo ngắn này.

## Chạy lại

Trong `game/`, chạy:

```sh
npm run build
npm test
npm run smoke
```
Bộ probe độc lập, cấu hình đường dẫn/output và lệnh tái lập ở [repro/README.md](repro/README.md). Đây là công cụ QA riêng, không được game nạp khi chơi.

**Reviewed by:** studio_reviewer theo OWR, kiểm độc lập. **Chưa nghiệm thu:** người thật nghe/chấm âm, âm MVP đầy đủ, máy thật, LUFS và G1.

## Đủ chín cue qua hành động game

Reviewer chạy trọn tuyến PC bằng input thật và quan sát WebAudio thụ động: nhảy 6/đáp 6, checkpoint 2, bắn 1, relay 1, rơi 1, hồi sinh 1, lướt 1, kết quả 1. Cue kết quả phát một lần khi game chuyển finished và kết thúc tự nhiên trên màn kết quả. [Báo cáo](reviewer-route-cues.json), [trace buffer/sự kiện](route-identified-events.json). Đây là kiểm mapping trên clock RAF ảo; lifecycle âm kết quả bằng clock thực được kiểm riêng trong service.

Lượt route PC clock ảo lịch sử dùng cho trace này bị lỗi chụp ảnh kết quả của harness; không đổi nhãn route thành PASS nhờ âm đã đạt. Việc đóng ST-21-02b theo báo cáo route độc lập riêng.
