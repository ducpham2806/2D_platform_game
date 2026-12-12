# EP-21: Chuyển phần còn giá trị của PR #9

- **Phạm vi:** Các phần dùng lại được của PR #9 cho hướng dẫn, âm thanh, hiệu ứng và bản địa hóa.
- **Đích triển khai:** Story độc lập theo đặc tả hiện hành của game 3D.
- **Nguồn:** commit trong PR #9 ghi ở từng Story; xem bằng `git show <commit>` (lịch sử đã gộp ngày 02/12/2026; nguyên cây mã 2D lưu trong [gói tham khảo](../../qa/legacy-2d-pr9/README.md)).

| Mã | Tên | Nguồn PR #9 | Đích | Chờ | Cỡ | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| ST-21-01 | Chuỗi hướng dẫn khi chơi lại (QB-88) | `bc49696` | `tutorial-manager.ts` | — | 0,5 phiên | DONE (14/11/2026) |
| ST-21-02 | [Smoke ngắn hai phòng 3D, job CI không chặn](ST-21-02-smoke-3d.md) | `040901c`, `4cc3468` (ý tưởng) | `game/scripts/`, CI | — | 1 phiên | DONE (02/12/2026, smoke ngắn hai phòng) |
| ST-21-02b | [Hồi quy trọn tuyến 3D PC/cảm ứng](ST-21-02b-route-3d.md) | Kịch bản ST-22-06 và ST-21-02 | `game/scripts/`, QA | — | 1 phiên | DONE (02/12/2026, hồi quy chức năng) |
| ST-21-02c | [OhMyGame Studio và snapshot QA](ST-21-02c-ohmygame.md) | Yêu cầu dùng OhMyGame; nối công cụ QA hiện có | canvas, project settings, snapshot | — | 1 phiên | DONE phần tích hợp (03/12/2026), Tripo chờ nhà cung cấp |
| ST-21-03 | Âm thanh tổng hợp làm bộ âm tạm cho EP-12 | `038bf62` (`sfx-player.ts`, `feedback.json`) | EP-12 ST-12-01…03 | tuyến 3D phù hợp | gộp vào EP-12 | Một phần: Thorna/môi trường đã có, ST-12-03a đã có chín cue Trạm phản lực; danh mục MVP chưa đủ |
| ST-21-04 | Hiệu ứng phản hồi: hạt, co giãn hình Kai | `038bf62` (`logic/feel/*`) | lớp scene | quyết định G1 (đụng cảm giác) | 1 phiên | Chưa |
| ST-21-06 | Bảng chuỗi vi/en cho HUD, tạm dừng, hội thoại, Kết quả | `af4daff` (`strings.json`, `logic/i18n.ts`) | EP-14 (i18n nền) | tuyến 3D phù hợp | gộp vào EP-14 | Chưa |

Không chuyển: `07-Danh-gia-ke-hoach.md`, `08-Viec-cho-nguoi-dung.md` của PR #9 (đã thay bằng `01-Ke-hoach-lam-viec.md`, `00-Bat-dau.md`).

## ST-21-01: Chuỗi hướng dẫn khi chơi lại (QB-88)

**Bối cảnh (nhúng):**
- `tutorial.json`: S08 (`on: bossGate`, hiện 6 s) → S09 (`after: S08`, chờ `bossPhase`) → S10 (`after: S09`, chờ `bossDefeated`). Bước xong được lưu ngay (`tutorial.done`).
- Lỗi (PR #9 tìm ra, nhánh này cũng có): thoát hoặc tải lại trang giữa trận Thorna rồi vào lại màn thì bước nối sau hiện ngay đầu màn ("Nó đang dồn sức. Giữ nhịp né." khi chưa thấy boss) và nằm đó tới khi hạ boss.

**Quyết định:** PR #9 sửa bằng cách chỉ nối chuỗi theo bước xong trong lượt; như vậy người vào lại mất luôn S09, S10 (mất gợi ý né đòn boss). Bản ở đây giữ cách đó và thêm: bước đã lưu mà điều kiện kích hoạt xảy ra lại (vào lại phòng boss) thì tính xong trong lượt, không hiện lại lời, nên phần còn dở của chuỗi chạy tiếp đúng chỗ. Luật QB-88.

**Tiêu chí nghiệm thu:**
1. Đã lưu S08, S09: đầu màn không hiện gì; vào phòng boss thì S10 hiện; hạ boss thì S13. Test QB-88.
2. Đã lưu S08: đầu màn không hiện gì; vào phòng boss thì S09 hiện (không lặp S08); đổi pha thì S10. Test QB-88.
3. Test cũ của chuỗi trận boss và `cancelOn` đạt nguyên.
4. Chạy thử Chromium phòng Thorna với bản lưu đã xong S01–S09: trước khi sửa S10 hiện đầu màn; sau khi sửa không hiện, vào lại phòng boss mới hiện. Đưa kịch bản này vào hồi quy khi tích hợp phòng boss 3D.

**File:** `src/logic/tutorial/tutorial-manager.ts`, `tests/tutorial.test.ts`, `01-GDD/17-Quy-tac-bien.md` (QB-88).

## Ghi chú cho các Story còn lại (viết đủ khi mở)

- **ST-21-02:** đã chuyển sang smoke ngắn Trạm phản lực/Thorna với PC/cảm ứng và khối xám. Kiểm độc lập, giới hạn trọn tuyến và bằng chứng ở [QA](../qa/ST-21-02/README.md). Khi có chiến dịch 3D tích hợp mới mở rộng kiểm luồng chiến dịch.
- **ST-21-03:** PR #9 dùng `feedback.json` và `sfx-player.ts`; GDD `12-Am-thanh.md` dùng `audio.json`, AudioService có bus `alert`, dừng khi ẩn tab (QB-140…146). Lấy cách tổng hợp âm của PR #9 làm âm tạm cho từng id âm trong `12`, không giữ cấu trúc cũ.
- **ST-21-06:** `docs-check` đang để `strings.vi/en.json` trong danh sách file dự kiến; PR #9 dùng một file `strings.json`. Chốt tên file khi mở EP-14.
