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

## 2026-12-03: Chuẩn bị bốn góc Unit-K và VFX thử

- **Mẫu:** ảnh Kai / Unit-K trắng sứ pha xanh dầu do chủ dự án chọn cho đợt này.
- **Ảnh đầu vào:** tạo trước, sau và hai bên, cùng tư thế A nhẹ. Đã tách bốn PNG 512 × 855 để nạp Multi-View.
- **VFX thử:** hai GLB có clip chớp nòng cyan và vệt lướt. Kiểm cấu trúc và xem ảnh Blender. Chờ thử với rig đã xuất.
- **Tripo:** tab Studio chờ chủ dự án đăng nhập. Chưa nạp ảnh hay gửi lệnh tạo mesh/rig/clip.
- **Bàn giao:** nguồn và checksum ở `/workspace/work/kai-unit-k-tripo/` trong Cloud.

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
