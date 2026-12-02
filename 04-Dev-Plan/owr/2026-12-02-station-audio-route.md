# OWR · Rà kế hoạch và làm tiếp âm/QA ngày 02/12/2026

- **Yêu cầu:** “em check lại kế hoạch và làm tiếp giúp a nhé”.
- **Commit bàn giao:** âm `36019b7`, route `b1ce8c5`.
- **Nền:** main e46b92b; nhánh codex/owr-station-audio-route-20261202; Three.js r170, Node 24, Chromium/Playwright đã có.
- **Cách chọn việc:** G1 còn chờ người chơi; Kai đúng còn chờ nguồn. GDD12 ghi âm thanh không phụ thuộc cổng Prototype. Hai gói dưới không sửa vật lý, map hoặc model.
- **Quy trình:** dùng lại Game Studio Agent Hub 4bb7c55, nama-studio-router/orchestrator, audio-design, game-qa-playtest. Director đọc/rà phạm vi; Worker Audio và Worker QA làm song song; Reviewer kiểm độc lập; Orchestrator sở hữu tài liệu/tích hợp.

| Vai | Bàn giao | Quyền ghi | Trạng thái |
| --- | --- | --- | --- |
| studio_director | Chọn lát cắt và tìm trạng thái kế hoạch lỗi thời | Chỉ đọc | Đã bàn giao |
| worker_audio | ST-12-03a: chín cue Trạm phản lực, dữ liệu/validator/lifecycle/test | audio.json, audio-config, station-feedback mới, main/VerdantAudio và test/QA riêng | DONE, Reviewer PASS |
| worker_engineering | ST-21-02b: kiểm trọn tuyến bằng input thật | route-check mới, script package.json và QA riêng | DONE, Reviewer PASS |
| studio_reviewer | Kiểm âm và route trên bản tích hợp; ghi hạn chế | Scratch/bằng chứng; không sửa sản phẩm | PASS; giới hạn được ghi riêng |
| Orchestrator | Sửa bản đồ/kế hoạch/Story, tổng hợp kiểm và commit | Tài liệu chung, nhật ký, QA đóng gói | Đã tích hợp và chốt bàn giao |

## Hợp đồng kiểm

- Cue theo trạng thái được chấp nhận sau từng bước cố định; không dùng input/clip để đoán hành động. Cue kết quả sống qua idle nhưng dừng khi retry/ẩn tab/mute. Không sửa âm Thorna hoặc gameplay.
- Route dùng listener thật, giữ ngón cần khi nhả action; chỉ đọc cv3d. Đồng hồ ảo nếu dùng chỉ xác minh chức năng, không phải đo hiệu năng.
- Bản ghi âm và trace kiểm được; không báo người thật đã nghe hay chốt LUFS/mệt tai khi chưa có phép đo đó.
- Không đổi các file Kai hoặc bản tập Verdant khóa checksum. ST-22-31 vẫn BLOCKED, không chặn hai gói này.

## Sửa trạng thái kế hoạch

- EP-14 ST-14-08 thống nhất DONE phần logic ngày 15/11 theo commit429c42e; visual HUD3D chưa nghiệm thu.
- M12 và registry audio.json ghi đúng phần prototype đã có, không ghi “chưa có” và không đánh dấu cả MVP xong.
- GDD12 mục0 được ghi rõ là mốc lịch sử14/11; trạng thái triển khai hiện hành dẫn sang Epic12.
- Điểm bắt đầu có việc làm ngay độc lập với nguồn Kai, thay vì chỉ để mục tìm model.

## Kết quả và bằng chứng

- ST-12-03a DONE phạm vi âm tổng hợp tạm: chín cue từ fixed-step, mixer/lifecycle và parser. Reviewer kiểm native app PC/cảm ứng, 13 ca Web Audio service và mapping đủ chín cue. [QA, bản ghi và hash](../qa/ST-12-03a/README.md).
- ST-21-02b DONE hồi quy chức năng: PC dùng RAF tự nhiên, về đích 70,92 giây game; Touch dùng RAF ảo, 66,97 giây mô phỏng; đúng một lần rơi chủ động, giữ relay/checkpoint, ảnh kết quả và retry đạt. Lượt PC capture lỗi cũ vẫn giữ NEEDS WORK trong diagnostics; Touch có hash runner trước và review đường điều khiển không đổi. [QA và provenance từng lượt](../qa/ST-21-02b/README.md).
- Orchestrator: 872 test/74 file, lint, format, typecheck/build và docs-check đạt. Reviewer [smoke ngắn 8/8](2026-12-02-station-audio-route-smoke.json); vẫn là lệnh riêng, không đổi thành trọn tuyến.
- Nguồn Kai, model/physics/input/map và bản tập Verdant giữ nguyên. Chưa nghiệm thu G1, điện thoại thật, native tab-hidden hay nghe thử/LUFS. Không suy ra hiệu năng từ thời gian route.
- Tiếp theo: nhận nguồn Kai đúng để tích hợp/review; trước khi nối chiến dịch hoặc chốt cảm giác điều khiển cần quyết định G1. Các phần âm MVP còn lại theo ma trận EP-12, không đánh dấu hoàn tất theo gói này.
