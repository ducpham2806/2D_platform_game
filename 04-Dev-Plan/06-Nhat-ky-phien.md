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

## 2026-12-03: Rà toàn bộ nhánh và gộp Verdant

- **Nền:** GitHub main `68540f8`, nhánh Verdant `d63e18f` (PR #16).
- **Kiểm kê:** 15 nhánh GitHub, 6 nhánh local, 16 đầu PR và 2 worktree. Nhánh Verdant có 11 commit chưa vào main. QB-93 đã có khi fetch.
- **Tích hợp:** gộp bằng hai cha, tái xuất Blender/GLB với đủ 52 module, 10 pivot và 14.812 tam giác. So hình học với cả hai đầu nhánh.
- **Bố trí:** bỏ một bản nền trùng và dịch cụm soi mẫu sang tấm nền kế bên để tránh máng cáp. Giữ cấu hình va chạm và đòn boss của hai nhánh.
- **Tài liệu:** giữ mã 31–33 của main, cấp 41–43 cho vách/giàn ươm/bồn hoa từ PR và 44 cho mái che/biển cửa kỹ thuật.
- **Kiểm:** 877 Vitest, 17 Node, 5 GLB, lint, format, build, docs-check, LAN loopback hai phòng, Reviewer 3/3 và smoke 8/8. [Báo cáo tích hợp](qa/2026-12-03-gop-verdant/README.md).
- **Tiếp theo:** lượt G1 vẫn cần người chơi thật. Kai thân gọn, giáp xanh vẫn chờ đúng nguồn.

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
