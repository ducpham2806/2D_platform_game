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

## 2026-12-03: Rà ảnh tham chiếu Kai

- **Nền:** main `49c4385`. Đối chiếu checkout Cloud, hai worktree, lịch sử Git và đầu PR.
- **Tìm được:** [sprite đứng nhìn ngang](https://github.com/ducpham2806/2D_platform_game/blob/7254af45e45d56b149e1a27d2b5826fedbea124c/game/public/assets/sprites/kai/kai_idle.png) và [chân dung](https://github.com/ducpham2806/2D_platform_game/blob/7254af45e45d56b149e1a27d2b5826fedbea124c/game/public/assets/ui/portrait_kai.png) là ảnh pixel 2D vẽ bằng mã, thể hiện giáp navy và điểm cyan.
- **Tờ thiết kế:** [prompt lịch sử](https://github.com/ducpham2806/2D_platform_game/blob/7254af45e45d56b149e1a27d2b5826fedbea124c/05-Assets/02-Prompt-asset.md#L30-L44) mô tả thân gọn và góc trước/ngang/sau. Chưa thấy ảnh tờ thiết kế hoàn chỉnh trong nguồn đã rà.
- **Tiếp theo:** giữ sprite và prompt làm nguồn đối chiếu khi tìm đúng model ST-22-31.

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
