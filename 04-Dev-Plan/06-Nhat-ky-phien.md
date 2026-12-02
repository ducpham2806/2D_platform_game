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

## 2026-12-03: Gom nguồn thử Cyber và sửa lỗi định dạng CI

- **Nhánh / nền:** `codex/cyber-handoff-20261203`, main `49c4385`.
- **Mục tiêu:** đưa nguồn đã bàn giao vào repo để tiếp tục làm, giữ thay đổi Verdant mới.
- **Mỹ thuật:** khôi phục bản gốc Kai, asset 3D rời và Bramble vào thư mục review. Không thay model Kai mặc định, không dùng mẫu Tripo hay nhánh 2D/2.5D.
- **Runtime:** chặn Enter lặp, báo đúng điểm hồi sinh, báo khóa ngắm lõi, đứng yên hiệu ứng cổng khi tạm dừng và nhắc né lúc Thorna đổi pha. Đối chiếu thêm các bản vá giờ trước cho input, HUD, báo cáo và âm thanh; giữ G1, khóa xoay màn hình QB-93 và khí hậu Verdant mới.
- **CI:** Prettier chỉ bỏ qua đúng JSON báo cáo asset do CI sinh. Kiểm nguồn khác và upload artifact giữ nguyên.
- **Kiểm tra:** Blender 35 nguồn mở được; 33 GLB qua kiểm cấu trúc. Runtime mô phỏng 84/84 Enter, 30/30 hồi sinh, 32/32 khóa ngắm, 26/26 hiệu ứng cổng và 46/46 chỉ dẫn đổi pha; test 886/886, asset 17/17, typecheck, build và lint đạt. Prettier đỏ→xanh đúng một JSON.
- **Còn dở:** chưa có model Kai giáp xanh navy đúng đích. Xung đột gói cũ được tích hợp theo hành vi, không thay các tài liệu kế hoạch mới. Không coi kiểm cục bộ là nghiệm thu thiết bị.
- **Tiếp theo:** mở nguồn trong thư mục review; đối chiếu từng thay đổi cũ có xung đột với thiết kế hiện tại trước khi tích hợp.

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
