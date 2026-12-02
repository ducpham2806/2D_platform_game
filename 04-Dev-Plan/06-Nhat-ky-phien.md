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

## 2026-12-03: Bổ sung biểu mẫu phản hồi G1

- **Nền:** main `c26db74`. Commit biểu mẫu `7b9f1e5`.
- **Mục tiêu:** thu câu trả lời G1 ngay trong Trạm phản lực theo EP-11.
- **OWR:** Director đối chiếu G1/QB-93. Worker đo lường và giao diện thực hiện song song. Reviewer kiểm bản build từng phạm vi.
- **ST-22-07a:** ghi cách điều khiển, điểm Nhảy/Lướt/Bắn 1–5 và ý muốn chơi tiếp. Câu bỏ qua không sinh điểm.
- **Báo cáo:** giữ định dạng v1, mã gửi của bản cũ chưa đổi và biểu mẫu riêng của Thorna.
- **Sửa lỗi:** gõ P hoặc đóng bằng Esc trong bảng Kết quả đo giữ trận tạm dừng.
- **Kiểm:** 875 test, lint, format, build và docs-check. Kiểm LAN loopback hai phòng. Reviewer đạt ba ca gồm lưu/mở lại/gửi, bản v1 và lọc trường Thorna. [QA](qa/ST-22-07a/README.md).
- **Nhánh QB-93:** ST-14-02a tự tạm dừng khi xoay dọc trên cảm ứng, giữ bản nháp và đợi bấm Tiếp tục sau khi xoay ngang. Reviewer đạt hai phòng và PC cửa sổ hẹp. [QA](qa/ST-14-02a/README.md). Nhánh chờ tích hợp sau lượt G1 theo EP-14.
- **Tiếp theo:** thu đủ lượt G1 trên cùng build. Kai thân gọn giáp xanh chờ đúng nguồn.

## 2026-12-02: Cổng asset GLB và bảng Âm thanh tiếp cận

- **Nhánh / nền:** `codex/owr-asset-gate-audio-access-20261202`, main `77c681a`; asset `8a82ec4`, UI `6dc8ca2`.
- **Mục tiêu:** tiếp tục theo yêu cầu “tiếp tục đi e”, ưu tiên chất lượng pipeline model và một lát cắt giao diện độc lập G1/Kai.
- **OWR:** Director chọn phạm vi; Worker 3D và Engineering chạy song song; Reviewer độc lập; Orchestrator giữ manifest/CI/kế hoạch. [Bàn giao](owr/2026-12-02-asset-gate-audio-access.md).
- **ST-22-33 DONE kỹ thuật:** cổng Node kiểm đủ năm GLB từ manifest, không cần Blender; clip/socket/module reachable/material binding/pivot đúng cha, số liệu và checksum. Nối test/gate vào CI trước build và giữ JSON artifact.
- **ST-12-07a DONE:** thêm mười nút −/+ theo config, chặn biên giữ focus, giá trị hỗ trợ đọc và live feedback; núm28px, vùng chạm48px/chữ16px, cuộn và header Đóng cố định, mẹo iOS/Bluetooth.
- **Giữ phần đã đúng:** native dialog/Tab/Esc/focus restore, toggle tên ổn định cùng aria-pressed; thông báo lỗi lưu vẫn áp dụng cài đặt trong phiên. Không gọi các phần native có sẵn là lỗi.
- **Kiểm logic/tooling:** 872 test/74 file, lint, format, TypeScript/build và docs-check đạt; 17 Node test và năm GLB đạt; Reviewer thêm12 fixture lỗi độc lập trên bản sao GLB thực.
- **Kiểm UI:** Worker5/5 (PC, Pixel7 ngang visible/fullscreen, lỗi lưu và config `sliderSteps=5`); Reviewer PASS PC/Pixel7 ngang, fixture20 bước và lỗi lưu; xác minh source.stop khi Esc đóng bảng; smoke cuối8/8 đạt trên cùng source/build.
- **AX:** Chromium CDP đọc numeric value/min/max nhưng không phản ánh nguyên chuỗi aria-valuetext; lưu cả AX và DOM, không suy ra câu đọc của screen reader thực.
- **File chính:** asset-check/helper/test, manifest/package/CI; index/audio-panel/CSS, QA/Story/Epic/README/CONTEXT và kế hoạch.
- **Giữ nguyên:** mọi GLB/Blender/Kai, logic/physics/input/map/runtime âm và bản tập Verdant. Gate đạt không duyệt tạo hình Kai giáp sáng.
- **Chưa nghiệm thu:** Kai thân gọn/giáp xanh vẫn chờ nguồn; G1/G2/G3, thiết bị thật, gamepad/screen reader thực, iOS/Bluetooth và âm MVP đầy đủ.
- **Tiếp theo:** nhận đúng nguồn Kai để tích hợp/review; gameplay/chiến dịch theo G1, các lát cắt âm/UI độc lập theo Epic hiện trạng.

## 2026-12-02: Rà kế hoạch, âm Trạm phản lực và hồi quy trọn tuyến

- **Nhánh / nền:** `codex/owr-station-audio-route-20261202`, main `e46b92b`; âm `36019b7`, route `b1ce8c5`.
- **Mục tiêu:** đọc lại kế hoạch và làm tiếp bằng Game Studio Agents/OWR, không đợi nguồn Kai để dừng toàn dự án.
- **Phân công:** Director rà phạm vi; Audio và Engineering chạy song song; Reviewer kiểm độc lập; Orchestrator tích hợp. [Bảng OWR](owr/2026-12-02-station-audio-route.md).
- **ST-12-03a DONE:** chín cue Trạm phản lực, dữ liệu/parser và classifier thuần sau từng fixed-step; không dựa vào clip/input. Âm về đích sống qua idle, dừng khi retry/ẩn tab/mute.
- **ST-21-02b DONE:** lệnh `npm run route -- all` riêng với smoke; đi hết tuyến, relay/checkpoint, pause, một lần rơi/hồi sinh, lướt, màn kết quả và retry.
- **Lỗi harness:** PC clock ảo tới đích nhưng compositor treo capture; giữ nguyên lượt lỗi. PC cuối dùng RAF tự nhiên và observer chỉ đọc trước input; Touch giữ clock ảo đã đạt, không sửa game để ép test.
- **Kế hoạch:** sửa trạng thái M12/audio.json, mốc lịch sử GDD12 và ST-14-08 DONE logic15/11; HUD3D và AudioService MVP đầy đủ vẫn chưa nghiệm thu.
- **File chính:** audio.json/config, station-feedback, main/VerdantAudio và test; route-check/package; Story/Epic/CONTEXT/QA và điểm bắt đầu.
- **Kiểm:** 872 test/74 file, lint, format, typecheck/build, docs-check đạt; Reviewer smoke8/8. PC cuối70,92 giây game, Touch66,97 giây mô phỏng; ảnh kết quả/retry đạt, hash runner từng lượt được ghi riêng.
- **Âm độc lập:** native app PC/cảm ứng, 13 ca Web Audio service, mapping đủ chín cue và bản ghi thực; chưa thay duyệt nghe/LUFS.
- **Giữ nguyên:** Kai/model, physics/input/map và bản tập Verdant khóa checksum. Kai thân gọn/giáp xanh vẫn BLOCKED chờ nguồn đúng.
- **Còn dở:** G1/G2/G3, máy thật, native tab-hidden, âm MVP đầy đủ; thời gian route không phải phép đo hiệu năng.
- **Tiếp theo:** nhận worktree/nhánh/file Kai đúng để tích hợp/review; quyết định G1 trước việc nối chiến dịch và chốt cảm giác điều khiển, các lát cắt âm độc lập theo EP-12.
