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

## 2026-12-03: Tìm thấy tờ concept Kai / Unit-K trong gói bàn giao

- **Nguồn:** GitHub main `953ec98`, gói review nhập từ `24592fa`.
- **Tìm được:** concept trước/sau và ảnh đối chiếu mesh v1. Đã mở ảnh và đối chiếu hai SHA-256.
- **Phân biệt:** đây là mẫu trắng sứ/xanh dầu. Mục tiêu giáp xanh navy của ST-22-31 vẫn dùng sprite/prompt lịch sử để đối chiếu.
- **Bổ sung:** đã xem nguồn lưu, đầu nhánh mới và 72 blob Git không còn gắn ref. [Báo cáo truy nguồn](qa/kai-provenance-2026-12-02.md).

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
