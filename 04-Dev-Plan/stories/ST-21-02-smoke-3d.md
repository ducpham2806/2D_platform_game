# ST-21-02 · Smoke check cho hai phòng 3D

- **Epic:** EP-21; **Ưu tiên:** P1; **Trạng thái:** DONE (02/12/2026, phạm vi prototype/smoke).
- **Loại:** Integration, UI, công cụ QA; **Engine:** Three.js r170.
- **Phụ thuộc:** runtime ST-22-06/ST-22-08 đã có; không phụ thuộc quyết định G1.
- **Bằng chứng bắt buộc:** Chromium PC và Pixel 7 ngang giả lập, console/tài nguyên, snapshot và báo cáo có hash bản build.

## Mô tả và bối cảnh

Người phát triển cần kiểm nhanh bản build mở được, nhận điều khiển và đặt lại đúng trạng thái trước khi chơi thử. EP-21 chuyển ý tưởng smoke từ PR #9 sang runtime 3D hiện hành theo ADR-003 đã chốt. Kiểm Trạm phản lực và Thorna bằng bàn phím/cảm ứng, cả GLB và khối xám. Quyết định phạm vi: đây là smoke ngắn, không phải robot đi trọn chiến dịch hoặc nghiệm thu G1.

Runner ST-22-06 cũ có hai lượt rơi A/B trong đợt rà soát. Cần ghi nguyên nhân quan sát, không thay vật lý để ép kiểm đạt. Nguồn chỉ số gameplay vẫn là dữ liệu phòng.

## Files

- `game/scripts/smoke-check.mjs`, `game/package.json`, `game/package-lock.json`.
- `game/public/favicon.svg`, link icon trong `game/index.html`.
- `.github/workflows/ci.yml`: job smoke riêng không chặn CI chính, tải bằng chứng khi kết thúc.
- `game/README.md`, EP-21 và `04-Dev-Plan/qa/ST-21-02/`: hướng dẫn và bằng chứng.

## Tiêu chí nghiệm thu

- [x] `npm run smoke` chạy từ khai báo dependency; chọn `pc`, `touch`, `all`, thư mục kết quả và Chromium qua cấu hình.
- [x] Hai phòng và khối xám mở được; kiểm điều hướng, nhảy khi giữ cần, bắn, lướt, tạm dừng/tiếp tục/chơi lại bằng input thật cho phòng GLB.
- [x] Không lỗi JavaScript, console error hoặc tài nguyên thiếu; ghi JSON trạng thái và ảnh, lỗi trả exit code khác 0.
- [x] Favicon trả 200; test/lint/format/build/docs-check đạt; Reviewer chạy lại độc lập.
- [x] CI có job riêng `continue-on-error`, giữ artifact kết quả; trạng thái CI từ xa ghi riêng với kiểm local.

## Ngoài phạm vi

Không đổi vật lý/màn chơi, chứng nhận trọn tuyến cảm ứng, FPS máy thật, G1 hoặc chiến dịch chưa được tích hợp.

## Bằng chứng và review

- **Bằng chứng:** `04-Dev-Plan/qa/ST-21-02/`; Worker và Reviewer đã bàn giao PASS.
- **Reviewed by:** studio_reviewer — PASS phạm vi được giao; không nghiệm thu G1 hoặc tạo hình Kai.
- **Chơi thử người thật:** DEFERRED, chưa đo trên máy thật.
