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

## 2026-11-29 17:30 ICT: Gom bản tập Verdant 3D vào vùng QA

- **Nhánh / nền:** exact main `99c196d0`; ứng viên tích lũy 3D, không thay runtime `game/`.
- **Mục tiêu:** giữ bản tập đã thử qua 17:23 trong vùng QA để các phiên tiếp theo không cần xếp các bản vá rời.
- **Đã làm:** mã V-B/V-C/Bramble/V-D, fixture, asset thử và hướng dẫn chạy riêng tại `qa/cyber-verdant-3d-rehearsal/README.md`. Chỉ đổi hai đường test đọc GLB về cùng nguồn đóng gói; không sửa mã trò chơi.
- **Kiểm:** 219/219 test, TypeScript strict và 23 tệp dựng lại khớp bản thử. Main không có tệp nào trùng cây QA mới; Kai giữ đúng dữ liệu đang có. Giữ lịch sử nguyên văn và giới hạn 3 mục mới.
- **Còn dở / tiếp theo:** chưa kiểm trên trình duyệt/điện thoại thật, chưa đổi G1 hoặc các mốc khác; không liên kết bản tập với bản phát hành.

## 2026-11-29 17:23 ICT: Chừa chỗ cho tín hiệu gân ghìm Bramble

- **Nhánh:** bản tập Bramble 3D nối gói 16:56; nền tài liệu exact main `99c196d0`.
- **Mục tiêu:** ở màn ngang 600–700 CSS px, giảm chồng giữa bảng trái và VFX báo chỗ bắt đầu cú lao, không dịch camera hoặc thay nhịp tập.
- **Đã làm:** `chargebrace=1&bracehud=1` thu bảng trái từ 340 xuống tối đa 280 px trong dải thử. Trang khác, màn dọc và bản chỉ bật gân ghìm giữ nguyên. Bảng không đổi cỡ khi đòn bắt đầu. Giữ nút, chữ dẫn, camera, thời lượng, va chạm, Kai và mặc định.
- **Kiểm:** 219/219 tổng, TypeScript strict, 23 tệp dựng lại khớp. Nhánh kiểm tập trung 89/89, bản trước 81/89; đối chứng để bảng vẫn rộng chỉ đạt 19/21 kiểm camera. BBOX VFX hở ≥22,52 CSS px khỏi mép bảng ước lượng ở 600×360 trong đủ 30 tick, 0/8 tâm tam giác nằm sau bảng thay vì 8/8 ở mẫu giữa. 5/8 tâm còn thấy sau đối chiếu che khuất của hình 3D.
- **File:** `bramble.html`, `bramble-page.ts`, `rehearsal-route.ts` và test. Studio Master Router → UI/Design/Dev → QA. Chưa sửa log chiến dịch.
- **Còn dở/Tiếp theo:** chưa thử WebGL/CSS/render thật hoặc đọc được nút khi đổi dòng; kiểm ở thiết bị kích thước tương ứng trước khi cân nhắc bật mặc định. Không thay cổng/nghiệm thu.

## 2026-11-29 16:56 ICT: VFX gân ghìm trước đòn lao Bramble

- **Nhánh:** bản tập Bramble 3D cục bộ nối gói 16:23; tài liệu exact main `99c196d0`.
- **Mục tiêu:** cho thấy điểm xuất phát của đòn lao trước khi khối sẵn có rời chỗ, không thêm vùng nguy hiểm.
- **Đã làm:** opt-in `chargebrace=1`. Bốn phiến thấp màu sáng ở trong dấu chân xuất phát; cùng một mesh. Phiến nhô lên đúng 30 bước cảnh báo đang có, tắt khi khối lao. Giảm chuyển động giữ một dáng tĩnh.
- **File:** `bramble-charge-brace.ts`, điểm vào Bramble, getter chỉ đọc, tuyến tuỳ chọn và test. Không đổi Kai, campaign, mặc định, va chạm hay nhịp tập.
- **Kiểm:** 206/206 tổng, TypeScript strict, rebuild khớp; 61/61 mục tiêu so với 58/61 bản trước, cộng 15 đối chiếu camera CPU. Pause, reset, toggle giảm chuyển động và vé CP3 vẫn đúng. Studio Master Router → Asset/Design/Dev → QA.
- **Còn dở/Tiếp theo:** mẫu CPU cho thấy HUD ước lượng che cả 8 tâm tam giác ở 600×360, hở 3/8 ở 640×360; giữ tuỳ chọn thử, cần kiểm WebGL/HUD thật trước khi chọn mặc định. Không đổi bố cục trong lượt này.
