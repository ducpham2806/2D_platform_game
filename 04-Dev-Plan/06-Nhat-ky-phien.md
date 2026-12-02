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

## 2026-12-02: Rà kế hoạch, âm Trạm phản lực và hồi quy trọn tuyến

- **Nhánh / nền:** `codex/owr-station-audio-route-20261202`, main `e46b92b`; âm `36019b7`, route `b1ce8c5`.
- **Mục tiêu:** đọc lại kế hoạch và làm tiếp bằng Game Studio Agents/OWR, không đợi nguồn Kai để dừng toàn dự án.
- **Phân công:** Director rà phạm vi; Audio và Engineering chạy song song; Reviewer kiểm độc lập; Orchestrator tích hợp. [Bảng OWR](owr/2026-12-02-station-audio-route.md).
- **ST-12-03a DONE:** chín cue Trạm phản lực, dữ liệu/parser và classifier thuần sau từng fixed-step; không dựa vào clip/input. Âm về đích sống qua idle, dừng khi retry/ẩn tab/mute.
- **ST-21-02b DONE:** lệnh `npm run route -- all` riêng với smoke; đi hết tuyến, relay/checkpoint, pause, một lần rơi/hồi sinh, lướt, màn kết quả và retry.
- **Lỗi harness:** PC clock ảo tới đích nhưng compositor treo capture; giữ nguyên lượt lỗi. PC cuối dùng RAF tự nhiên và observer chỉ đọc trước input; Touch giữ clock ảo đã đạt, không sửa game để ép test.
- **Kế hoạch:** sửa trạng thái M12/audio.json, mốc lịch sử GDD12 và ST-14-08 DONE logic15/11; HUD3D và AudioService MVP đầy đủ vẫn chưa nghiệm thu.
- **File chính:** audio.json/config, station-feedback, main/VerdantAudio và test; route-check/package; Story/Epic/CONTEXT/QA và điểm bắt đầu.
- **Kiểm:** 872 test/74 file, lint, format, typecheck/build, docs-check đạt; Reviewer smoke8/8. PC cuối70,92 giây game, Touch66,97 giây mô phỏng; ảnh kết quả/retry đạt, hash runner từng lượt được ghi riêng.
- **Âm độc lập:** native app PC/cảm ứng, 13 ca Web Audio service, mapping đủ chín cue và bản ghi thực; chưa thay duyệt nghe/LUFS.
- **Giữ nguyên:** Kai/model, physics/input/map và bản tập Verdant khóa checksum. Kai thân gọn/giáp xanh vẫn BLOCKED chờ nguồn đúng.
- **Còn dở:** G1/G2/G3, máy thật, native tab-hidden, âm MVP đầy đủ; thời gian route không phải phép đo hiệu năng.
- **Tiếp theo:** nhận worktree/nhánh/file Kai đúng để tích hợp/review; quyết định G1 trước việc nối chiến dịch và chốt cảm giác điều khiển, các lát cắt âm độc lập theo EP-12.

## 2026-12-02: Game Studio Agents OWR, asset Verdant và rà lại nguồn Kai

- **Nhánh / nền:** `codex/owr-3d-batch-20261202`, nền main `4f16cfc`.
- **Mục tiêu:** tiếp tục dự án bằng Game Studio Agents/OWR, giao các bộ phận song song, ưu tiên asset 3D.
- **Quy trình:** đọc Hub `4bb7c55`, router/orchestrator/asset/GLTF/QA; Director chia phạm vi, ba Worker chạy song song, Reviewer kiểm độc lập, Orchestrator tích hợp. [Bảng OWR](owr/2026-12-02-assets-3d.md).
- **Đã làm ST-22-32:** thêm CableTray/JunctionCabinet/ServiceSupport vào nguồn Blender và GLB, nối lối kỹ thuật phía đông qua dữ liệu. Tăng 1.132 tam giác/64.200 byte; 28 node và pivot cũ giữ nguyên.
- **Đã làm ST-21-02:** smoke 3D PC/cảm ứng, Playwright ghim phiên bản, favicon, job CI riêng không chặn và giữ artifact. Không đổi vật lý để ép test đạt.
- **Sửa phạm vi Kai:** chủ dự án yêu cầu thân gọn/giáp xanh. Bản Worker chỉnh theo giáp sáng bị loại trước commit; các file Kai trả nguyên byte về main. Không dùng kiểm rig đạt để nghiệm thu mẫu sai.
- **Rà nguồn Kai:** một worktree game trong Cloud, 12 nhánh nguồn, 15 PR head và 1.298 blob mã lịch sử; chỉ thấy GLB giáp sáng. Tìm được prompt 2D cũ mô tả lean/navy/cyan. [Báo cáo](qa/kai-provenance-2026-12-02.md).
- **File chính:** builder/scenery GLB/Blender, config đặt cảnh/parser, smoke/favicon/CI, manifest, Story, tài liệu và QA.
- **Kiểm:** 858/858 test, lint, format, build, docs-check, kiểm LAN cục bộ; smoke Reviewer 8/8. Ảnh PC/Pixel 7 ngang, cảnh báo boss, hai ca GLB lỗi và thử lại đều đạt cho phần môi trường.
- **Quyết định:** ST-22-32 và ST-21-02 DONE phạm vi prototype/smoke. ST-22-31 BLOCKED chờ worktree/nhánh/file đúng; worktree chưa đồng bộ trên máy chủ dự án không truy cập được từ Cloud.
- **Còn dở:** tạo hình Kai đúng, trọn tuyến cảm ứng tự động, thiết bị thật và G1/G2/G3 chưa nghiệm thu. Giữ bản tập Verdant khóa checksum.
- **Tiếp theo:** nhận đường dẫn/nguồn chứa Kai thân gọn giáp xanh, xác minh ứng viên rồi tích hợp và review; không dựng tiếp từ mẫu giáp sáng bị từ chối.

## 2026-12-02: Rà soát tiến độ và gộp toàn bộ lịch sử nhánh

- **Nhánh / nền:** `codex/review-and-merge-all-20261202`, main `6cc38d3`; đích `main` theo yêu cầu chủ dự án.
- **Mục tiêu:** kiểm tiến độ thực tế, kiểm mã và gộp tất cả nhánh còn lại.
- **Đã làm:** kiểm 12 nhánh remote; 10 đã có trên main, hai nhánh 2D dùng chung 12 commit và thêm một bản sửa hướng dẫn (tổng 13 commit thiếu).
- **Quyết định:** PR #9 xung đột 36 file với hướng 3D. Nối lịch sử bằng `ours`, giữ runtime hiện tại và lưu nguyên cây nguồn PR trong `qa/legacy-2d-pr9/source.tar.gz`, đối chiếu byte và SHA-256.
- **File chính:** [báo cáo](qa/2026-12-02-ra-soat-main.md), gói tham khảo, điểm bắt đầu, kế hoạch, CONTEXT, EP-21 và nhật ký.
- **Kiểm:** 858 test game, lint, format, build, docs-check và kiểm LAN cục bộ đạt. Bản tập riêng đạt 219 test, kiểu strict, build và 23 checksum.
- **Trình duyệt:** bàn phím về đích 64,4 giây; giao diện hai phòng, âm thanh, tạm dừng, chơi lại và khối xám đạt trên PC/Pixel 7 ngang giả lập. Có 404 favicon; runner đi tuyến cảm ứng chưa đạt, rơi ở bục A/B.
- **Tiến độ:** prototype 3D có phòng Trạm phản lực và Thorna cùng asset tới ST-22-30. Tuyến chiến dịch và G1/G2/G3 còn chưa hoàn tất.
- **Còn dở:** không coi gộp lịch sử là đã chuyển tính năng EP-21. Giữ nguyên trạng thái hoãn đo máy thật và lựa chọn kênh đo ADR-002.
- **Đối chiếu Kai:** bản GLB mới nhất trong toàn bộ nhánh repo là `f10bba9` (23/11/2026), đã có trên main và được cả hai phòng 3D nạp. Bản tập riêng trùng byte; 2.020 tam giác, 11 xương, bảy clip; manifest vẫn ghi prototype.
- **Tiếp theo:** rà runner cảm ứng, hoàn thành lượt G1 rồi nối tuyến chiến dịch 3D theo EP-16.
