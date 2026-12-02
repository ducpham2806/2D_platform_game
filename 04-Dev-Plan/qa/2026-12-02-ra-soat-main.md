# Rà soát tiến độ và gộp nhánh · 02/12/2026

## Phạm vi

Repo `ducpham2806/2D_platform_game`, main ban đầu `6cc38d35734875d1c23aa13904c88824a3f3b481` (30/11/2026). Đối chiếu README, CONTEXT, kế hoạch sprint, G1/G3, EP-21, EP-22, bản tập Verdant và toàn bộ nhánh remote. GitHub có một PR mở (#9), không có issue mở tại thời điểm rà soát.

## Tiến độ thực tế

| Phần | Trạng thái và giới hạn |
| --- | --- |
| Runtime chính | Prototype 3D Three.js + TypeScript + Vite; trang gốc là Trạm phản lực, `?arena=thorna` là trận tập Verdant. |
| Trạm phản lực | Có camera 3/4, di chuyển X/Z, nhảy/lướt/bắn, relay, checkpoint, vòng thoát, bàn phím và cần cảm ứng. |
| Thorna | Bốn đòn, ba pha, tín hiệu báo, model/hoạt ảnh, âm chiến đấu và kết quả; vẫn là phòng tập riêng. |
| Asset Verdant | ST-22-10…30 có bản thử trong game: địa hình, cảnh quan nhà kính, vòng nước động, cửa, âm thanh, nhạc ba lớp, lối kỹ thuật, cây tầng thấp và mái sau. |
| Bản tập V-B/V-C/Bramble/V-D | Đã có nguồn và QA riêng trong `qa/cyber-verdant-3d-rehearsal`; chưa nối vào chiến dịch hay bản build chính. |
| Nền hệ thống | Có logic/test cho RPG, nâng cấp, lưu, độ khó, hướng dẫn và phần Stage 2–4. Trạng thái “xong logic” không tương đương đã tích hợp vào trải nghiệm 3D chính. |
| G1 | Chưa chốt: bảng kết quả năm người chơi thật còn trống; ít nhất ba người cảm ứng. Đo điện thoại thật đang tạm hoãn. |
| Vertical slice/MVP | Chưa hoàn tất tuyến chiến dịch 3D Prologue + Stage 1, còn G2, Stage 2–4 trên bản đồ, giao diện/RPG/nhiệm vụ nối vào 3D, QA máy thật và G3. |
| Đo lường | Lõi xuất dữ liệu có sẵn; kênh gửi theo ADR-002 còn chờ lựa chọn. |

Không gán phần trăm hoàn thành: khối lượng logic cũ, phòng tập độc lập và nghiệm thu chiến dịch 3D khác nhau.

## Kiểm kê nhánh trước khi gộp

| Nhánh | Commit đầu | Commit chưa nằm trong main |
| --- | --- | ---: |
| ccr-0afa36c6-vbizeu | 7254af4 | 12 |
| ccr-46aec4fd-2h8tkt | 24208e0 | 0 |
| ccr-93d525c1-j97gfr | 26c72d6 | 0 |
| ccr-9de01342-2046rb | 83f6d6b | 0 |
| ccr-b2db3ef4-uu41jr | 81fd0ab | 0 |
| claude/condense-plan-archive-logs-kqnyvb | 999c840 | 0 |
| claude/peaceful-mccarthy-13m5ah (PR #9) | bc49696 | 13 |
| codex/integrate-asset-3d | a41e698 | 0 |
| codex/lumen-practice-main-20261125 | 2973752 | 0 |
| codex/session-cyber-20261125-af15bb5 | aad265b | 0 |
| codex/stage-2-4-integration | 48b5b53 | 0 |
| codex/verified-verdant-qa-20261129 | 5f0e2e8 | 0 |

Mười nhánh đã là tổ tiên của main. Hai nhánh còn lại dùng chung 12 commit cũ; tổng số commit độc lập còn thiếu là 13, không phải 25.

## Cách gộp PR #9

Merge thử thông thường báo 36 xung đột, gồm các file khởi động 2D đã xóa, cấu hình, scene, hướng dẫn, test và kế hoạch. EP-21 và nhật ký 30/11 quy định chuyển tính năng theo kiến trúc 3D. Ghi nhận yêu cầu mới “merge hết tất cả lên main”, phiên này nối lịch sử PR bằng chiến lược `ours`, giữ cây runtime hiện hành và thêm [nguyên gói mã 2D](../../qa/legacy-2d-pr9/README.md). Không đánh dấu các Story chuyển tính năng còn lại là DONE.

Sau gộp, cả 12 nhánh nguồn đều phải là tổ tiên của main; giữ nhánh nguồn, không force-push. Trước push kiểm tra lại remote để phát hiện thay đổi đồng thời.

## Kết quả kiểm trên main ban đầu

- `npm test`: 858/858, 72 file.
- `npm run lint`, `npm run format:check`, `npm run build` (bao gồm TypeScript): đạt.
- `npm run docs-check`: đạt, không cảnh báo.
- `node scripts/prototype3d-lan.mjs --check`: đạt kiểm trang, dữ liệu, GLB và nhận báo cáo HTTP; chưa đo Wi-Fi hay điện thoại thật.
- Bản tập riêng: `bash verify.sh` đạt 219/219 test, TypeScript strict, build và 23 checksum của bản đã khóa trùng khớp.
- Chromium bàn phím: đi hết tuyến 64,4 giây, không rơi, relay/checkpoint/lướt/kết quả/khối xám đạt. Runner kết thúc mã 1 vì hai lỗi console 404 của `favicon.ico`, không phải lỗi đi tuyến. [Log nguyên bản](2026-12-02/pc.log), [ảnh kết quả](2026-12-02/pc-ket-qua.png).
- Chromium Pixel 7 ngang giả lập: kịch bản đi trọn tuyến chưa đạt, lượt đầu rơi ở bục B, chạy lại riêng rơi ở bục A. Chưa kết luận là lỗi game hay nhịp thao tác của runner; cần tái hiện tương tác và rà kịch bản trước khi dùng để nghiệm thu. [Lượt đầu](2026-12-02/touch.log), [chạy lại](2026-12-02/touch-retry.log).
- Smoke giao diện trên PC và Pixel 7 ngang giả lập: cả Trạm phản lực, Thorna và Thorna khối xám mở được; bảng âm thanh, bắt đầu, tạm dừng (thời gian đứng yên) và chơi lại đạt, không có lỗi JavaScript. Có console 404 `favicon.ico`. [Log](2026-12-02/ui.log), [ảnh Thorna cảm ứng](2026-12-02/touch-thorna.png).
- Dùng Chromium hệ thống và Playwright cài riêng ngoài repo; bản sao runner ST-22-06 chỉ đổi đường nạp Playwright và nơi ghi ảnh, không sửa logic đi tuyến. Không thay dependency hay mã runtime để làm kiểm tra đạt.
- Sau chuẩn bị merge, xác nhận `game/src`, trang vào, cấu hình build/dependency, `game/public`, `03-Data` và workflow trùng main đã kiểm. Chỉ thêm gói tham khảo, báo cáo, bằng chứng và cập nhật tài liệu.

## Ưu tiên tiếp theo

1. Rà lại kịch bản cảm ứng ST-22-06 và bổ sung favicon; sau đó hoàn thành lượt G1 và ghi quyết định theo cổng Prototype; giữ trạng thái tạm hoãn đo máy thật nếu chưa có yêu cầu tiếp tục.
2. Sau G1, nối các phòng và hệ thống vào tuyến chiến dịch Prologue + Stage 1 thay vì coi các phòng tập là chiến dịch hoàn chỉnh.
3. Chuyển các phần EP-21 còn giá trị thành chức năng 3D, bổ sung smoke check phù hợp runtime mới; chọn kênh đo lường ADR-002.
4. Theo G2 rồi mới triển khai đầy đủ Stage 2–4 và nghiệm thu MVP.
