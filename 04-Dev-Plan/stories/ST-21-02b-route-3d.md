# ST-21-02b · Hồi quy trọn tuyến Trạm phản lực

- **Epic:** EP-21; **Ưu tiên:** P1; **Trạng thái:** DONE (02/12/2026, hồi quy chức năng).
- **Loại:** Integration, công cụ QA; **Engine:** Three.js r170, Playwright đã có.
- **Phụ thuộc:** ST-21-02 smoke ngắn và runtime ST-22-06 đã hoàn tất.
- **Bằng chứng:** đi tới kết quả bằng bàn phím/CDP cảm ứng, báo cáo và ảnh/hash bản build.

## Mục tiêu và giới hạn

Người phát triển có lệnh kiểm trọn tuyến chơi hiện tại, tách khỏi smoke ngắn tám ca. Runner cũ có thao tác nhả toàn bộ ngón và thời gian game vẫn chạy giữa lệnh đọc state/layout; cần kiểm điều khiển tự động ổn định, không chỉnh game để ép đạt.

Cho phép đồng hồ RAF được Playwright điều khiển để dừng thời gian giữa các lệnh và bước thời gian xác định. Input vẫn đi qua listener thật, state chỉ đọc qua cv3d. Nếu dùng cách này phải ghi rõ kiểm chức năng bằng thời gian mô phỏng; không được báo đó là FPS/độ trễ/tải máy thật. Không teleport, đổi vị trí hoặc sửa physics/map/camera.

## Files

- game/scripts/route-check.mjs; thêm một script riêng trong game/package.json.
- 04-Dev-Plan/qa/ST-21-02b/; Epic/kế hoạch/nhật ký do Orchestrator cập nhật.

## Tiêu chí nghiệm thu

- [x] Có lựa chọn pc/touch/all, thư mục kết quả; timeout hữu hạn, lỗi trả exit code khác 0.
- [x] Đi trọn tuyến bằng input thật: nhảy dãy bục, bắn mở relay, qua checkpoint, lướt, về đích và thử lại.
- [x] Có ca rơi/hồi sinh chứng minh relay và checkpoint giữ đúng; kiểm tạm dừng không tăng đồng hồ.
- [x] Kiểm trạng thái/hành vi thật, không đổi source gameplay hay điểm đến để làm test đạt; báo rõ chế độ clock.
- [x] Không lỗi JS/tài nguyên bất ngờ; lưu ảnh, báo cáo và hash bản build; Reviewer chạy lại độc lập.

## Review

- **Reviewed by:** studio_reviewer — PASS PC RAF tự nhiên 70,92 giây game; cảm ứng RAF ảo 66,97 giây, đủ ảnh kết quả và retry. Hash runner từng lượt và đối chiếu nhánh Touch giữ nguyên trong gói QA.
- **Không thay thế:** short smoke, người chơi thật, G1 hoặc số đo hiệu năng.
