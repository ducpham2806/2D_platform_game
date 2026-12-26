# Nhật ký phiên: lưu trữ

Các mục cũ chuyển từ `04-Dev-Plan/06-Nhat-ky-phien.md`, mới nhất ở trên. Không cần đọc đầu phiên; chỉ tra khi cần lịch sử một quyết định hoặc lỗi.

---

## 2026-12-22 · ST-22-163 · Góc nòng súng Unit-K

- Nền sạch eb1422a trên feat/ohmygame-studio-integration. Kế hoạch 453df95.
- [QA163](qa/ST-22-163/README.md) bảy lần bắn sau Dash đều mất 5 bước để góc lệch xuống dưới 10°. Clip Shoot riêng vẫn lệch khoảng 57° lúc bắn. Giữ runtime, GLB và G1.
- Worker viết test, Reviewer độc lập kiểm 84 mẫu. Hai lượt khớp từng byte. 901 test game, 32 test asset, 3 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử nâng tay sớm hơn trong Shoot nháp, so góc lúc bắn và chuyển động khi hòa trộn sau Dash.

## 2026-12-21 · ST-22-162 · Chớp lửa sau Dash

- Nền sạch 431d3e0 trên feat/ohmygame-studio-integration. Kế hoạch 2b69f4a.
- [QA162](qa/ST-22-162/README.md) 36 khung WebGL. Súng Unit-K nháp còn chĩa xuống khi đạn bay ngang. Bước 13 có 96 pixel thay đổi kể cả khi ẩn đạn. Giữ runtime, GLB và G1.
- Worker dựng bảng, Reviewer độc lập kiểm nhánh có đạn. Orchestrator kiểm thêm nhánh ẩn đạn. 901 test game, 32 test asset, 2 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo đo trục nòng súng Unit-K so với hướng đạn và thời điểm nâng tay sau Dash.

## 2026-12-21 · ST-22-161 · Bắn sau Dash

- Nền sạch dfa0a23 trên feat/ohmygame-studio-integration. Kế hoạch bcce4fe.
- [QA161](qa/ST-22-161/README.md) chớp lửa bám Muzzle ở 14 ca Kai và Unit-K nháp. Đạn hiển thị trùng logic từ bước thứ 5. Chưa render, giữ runtime, GLB và G1.
- Worker viết ba test. Reviewer độc lập kiểm 84 mẫu. Orchestrator thêm test nội suy. 901 test game, 32 test asset, 4 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo dựng hình bắn ở bước 13, 14 và 19 sau Dash. Bước 14 có ba clip cùng tác động, chưa kết luận lỗi.

## 2026-12-21 · ST-22-160 · Unit-K nháp khi thoát Dash

- Nền sạch 661a9a9 trên feat/ohmygame-studio-integration. Kế hoạch 68b416e.
- [QA160](qa/ST-22-160/README.md) video 7 giây. Smoothstep 85 ms giảm đỉnh dịch chuyển chân phải nhưng tăng ở nòng súng và hông. Giữ bản thử ngoài runtime, không đổi GLB và G1.
- Worker dựng bảng. Reviewer độc lập xác nhận 420 khung, 16 mẫu ST159 và năm mốc. 901 test game, 32 test asset, 2 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo kiểm nòng súng và VFX khi bắn ở bước 13–19 sau lệnh Dash, gồm trường hợp ngắt hòa trộn.

## 2026-12-21 · ST-22-159 · Thử smoothstep khi thoát Dash

- Nền sạch 54eedf3 trên feat/ohmygame-studio-integration. Kế hoạch aa75d4f.
- [QA159](qa/ST-22-159/README.md) 900 lượt. Hai bản thử làm tăng đỉnh dịch chuyển giày Kai. Giữ runtime, GLB và G1. Unit-K nháp cải thiện cả hai đỉnh với 85 ms, chưa xem hình.
- Worker viết 3 test QA. Reviewer độc lập tính lại 6 thống kê. 901 test game, 32 test asset, 3 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo so hình toàn thân Unit-K nháp giữa tuyến tính và smoothstep 85 ms khi Dash → Jump, gồm cả bước 19.

## 2026-12-21 · ST-22-158 · Chuyển từ Dash về Jump

- Nền sạch cf513ae trên feat/ohmygame-studio-integration. Kế hoạch 9419f15.
- [QA158](qa/ST-22-158/README.md) 300 cặp trên Kai và Unit-K nháp đều về Jump bước 13, đủ trọng số ở bước 18. Giữ runtime, GLB và G1.
- Worker phát hiện phép đo ghi 1 cho Dash chưa chạy. Đã sửa và chạy lại. Reviewer độc lập xác nhận 12 thống kê và 14 mẫu ST157. 901 test game, 32 test asset, 3 test QA, lint, format, docs-check, build và studio:check đạt. Vite cảnh báo gói vượt 700 kB.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử đường cong hòa trộn Dash → Jump trong QA, kiểm cả bước 13–18 và thời điểm đủ trọng số.

## 2026-12-21 · ST-22-157 · Phát lại Dash

- Nền sạch 91e706d trên feat/ohmygame-studio-integration. Kế hoạch 8d7433a.
- [QA157](qa/ST-22-157/README.md) video 7 giây, 420 khung ở 60 fps. Bước 5–6 vẫn là Dash. Bước 13 trở về Jump, tâm giày dịch 216 mm. Chưa kết luận lỗi gameplay, giữ runtime, GLB và G1.
- Worker dựng bảng hình. Reviewer độc lập kiểm 120 mẫu và bốn khung giải mã ở hai tốc độ. 20 mẫu khớp ST156. 901 test game, 32 test asset, lint, format, build, docs-check và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo đo Dash → Jump bước 13–18 với nhiều tiền tố trên Kai và Unit-K nháp.

## 2026-12-21 · ST-22-156 · Xem từng bước lướt trên không

- Nền sạch b46c61a trên feat/ohmygame-studio-integration. Kế hoạch cc17ea3.
- [QA156](qa/ST-22-156/README.md) so 20 khung Kai. Chân phải đảo hướng ở bước 1, giảm từ 209,4 xuống 15,9 mm mỗi bước khi chuyển 5 → 6. Chưa kết luận lỗi gameplay, giữ runtime, GLB và G1.
- Worker dựng bảng hình. Reviewer độc lập xem ảnh và kiểm 20 mẫu, bốn đỉnh khớp ST155. 901 test game, 32 test asset, lint, format, build, docs-check và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo xem Dash ở tốc độ thực và quay chậm, tập trung bước 5–6 sau 1 Run, 1 Idle và 5 Jump.

## 2026-12-21 · ST-22-155 · Chân phải khi ngắt Jump

- Nền sạch 67224cc trên feat/ohmygame-studio-integration. Kế hoạch 9cddad4.
- [QA155](qa/ST-22-155/README.md) đo 900 lượt. Kai tăng đỉnh biến thiên vận tốc chân trong 300/300 cặp. Unit-K nháp tăng 178/300. Chưa đánh giá hình ảnh, giữ runtime, GLB và G1.
- Worker viết phép đo và 4 test. Reviewer độc lập xác nhận 8 thống kê. Hai lượt khớp từng byte. 901 test game, 32 test asset, 4 test QA, lint, format, build, docs-check và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo xem từng khung Dash của Kai sau 1 Run, 1 Idle và 5 Jump, so với tiếp tục nhảy.

## 2026-12-21 · ST-22-154 · Thoát Jump qua đầu vào

- Nền sạch d6e0a1b trên feat/ohmygame-studio-integration. Kế hoạch e3008ee.
- [QA154](qa/ST-22-154/README.md) cả 600 ca thả phím hoặc di chuyển vẫn giữ Jump. Shoot và Dash ngắt được Jump. Giữ nguyên runtime, GLB và G1.
- Worker thêm 6 test Vitest. Reviewer độc lập xác nhận 1.500 chuỗi. 901 test game, 32 test asset, 2 test QA, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo đo chuyển động Jump → Shoot và Jump → Dash trên hai GLB bằng các chuỗi đầu vào đã xác minh.

## 2026-12-21 · ST-22-153 · Ngắt Jump sớm

- Nền sạch 7c01227 trên feat/ohmygame-studio-integration. Kế hoạch db9528a.
- [QA153](qa/ST-22-153/README.md) khôi phục từng trọng số sửa 500 ca phát lại trong bản thử. Còn 260/600 chuỗi ngắt sớm vượt ngưỡng chuyển động. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. Reviewer độc lập xác nhận 720 chuỗi. 895 test game, 32 test asset, 5 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo kiểm tra thời điểm có thể thoát Jump bằng đầu vào trong PrototypeRoom trước khi chỉnh các ca chuyển sang Run.

## 2026-12-21 · ST-22-152 · Hòa trộn Jump và phát lại

- Nền sạch 6997bd9 trên feat/ohmygame-studio-integration. Kế hoạch 221ab34.
- [QA152](qa/ST-22-152/README.md) sửa 50 ca phát lại thiếu trọng số trong bản thử. Kai còn trượt 18/30 và Unit-K nháp 10/30 khi chuyển động. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm chuẩn bị và test. Reviewer độc lập xác nhận 60 chuỗi và nhóm 13 ca ST151. 895 test game, 32 test asset, 6 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo kiểm tra ngắt Jump sau 1–5 bước khi chưa hòa trộn xong.

## 2026-12-21 · ST-22-151 · Vận tốc giày trước Jump

- Nền sạch 09e4ca4 trên feat/ohmygame-studio-integration. Kế hoạch d79f8d1.
- [QA151](qa/ST-22-151/README.md) ghép vận tốc trước Jump của KaiActor đưa 99/117 phép đo khung đầu về ngưỡng. Chỉ chẩn đoán, giữ nguyên runtime, GLB và G1.
- Worker viết phép tính và test. Reviewer độc lập xác nhận 13 chuỗi và 117 phép thử. 895 test game, 32 test asset, 7 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo giữ cách nhả Run của KaiActor đến hết Idle rồi thử chuyển trọng số khi nhảy trên cả hai mẫu.

## 2026-12-21 · ST-22-150 · Giảm tốc Run một phần

- Nền sạch ece62b5 trên feat/ohmygame-studio-integration. Kế hoạch 4655e94.
- [QA150](qa/ST-22-150/README.md) giảm 25–62,5% rồi bù ở bước 2 còn 20/30 ca Kai và 10/30 ca Unit-K nháp trượt. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. Reviewer độc lập xác nhận 540 kết quả và 120 đối chứng. 895 test game, 32 test asset, 11 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo đối chiếu tư thế và trọng số KaiActor ở 13 chuỗi luôn vượt biến thiên vận tốc ngay khung Jump đầu.

## 2026-12-21 · ST-22-149 · Bù thời gian Run

- Nền sạch 10b544d trên feat/ohmygame-studio-integration. Kế hoạch d16c5c9.
- [QA149](qa/ST-22-149/README.md) bù khung 2 xử lý 2/3 ca Unit-K nháp nhưng thêm 4 ca Kai trượt so với giữ không bù. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. Reviewer độc lập xác nhận 300 kết quả và 120 đối chứng. 895 test game, 32 test asset, 5 test QA, lint, build và studio:check đạt. Hai lượt khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo giảm một phần tốc độ Run khung đầu và bù phần thiếu ở khung 2.

## 2026-12-20 · ST-22-148 · Tách đồng hồ Run và Idle

- Nền sạch a9d159d trên feat/ohmygame-studio-integration. Kế hoạch 907fcba.
- [QA148](qa/ST-22-148/README.md) giữ Run một bước giảm số ca trượt Kai từ 22 xuống 15 nhưng Unit-K nháp tăng từ 10 lên 13. Cả ba ca mới vượt ở khung 3. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. Reviewer độc lập xác nhận 240 phép so sánh và 60 đối chứng. 895 test game, 32 test asset, 6 test QA, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử bù thời gian Run ở khung 2–3 sau khi giữ khung đầu.

## 2026-12-20 · ST-22-147 · Giảm tốc cuối đoạn Jump

- Nền sạch 00aa793 trên feat/ohmygame-studio-integration. Kế hoạch eece218.
- [QA147](qa/ST-22-147/README.md) thử bốn mức giảm tốc. Riêng khung đầu đã làm 22/30 chuỗi Kai vượt ngưỡng. Dừng chỉnh riêng đoạn cuối. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. Reviewer độc lập xác nhận 300 phép so sánh và 60 đối chứng. 895 test game, 32 test asset, 5 test QA, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo giữ riêng Run hoặc Idle ở tư thế trước Jump để đo ảnh hưởng lên biến thiên vận tốc khung đầu.

## 2026-12-20 · ST-22-146 · Trọng số Jump ban đầu

- Nền sạch c2be830 trên feat/ohmygame-studio-integration. Kế hoạch a962923.
- [QA146](qa/ST-22-146/README.md) thử bốn mức giảm. Tất cả tăng số ca trượt trên Kai và Unit-K nháp. Ở c = 1, Kai đạt đỉnh dịch chuyển tại khung 5 trong 30/30 chuỗi. Giữ nguyên runtime, GLB và G1.
- Worker viết hàm và test. 895 test game, 32 test asset, 4 test trọng số, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử giảm tốc ở cuối đoạn hòa trộn và kiểm tra đỉnh khung 5–6.

## 2026-12-20 · ST-22-145 · Đỉnh chuyển động giày Kai

- Nền sạch fba4b22 trên feat/ohmygame-studio-integration. Kế hoạch 5d6e217.
- [QA145](qa/ST-22-145/README.md) đo 30 chuỗi. Hai bản thử đạt đỉnh ở khung Jump đầu ngay cả khi giữ clip tại t = 0. KaiActor hiện tại đạt đỉnh dịch chuyển ở khung 1–4. Giữ nguyên runtime, GLB và G1.
- Worker viết phép đo, Reviewer độc lập xác nhận. 895 test game, 32 test asset, 3 test đo, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử giảm trọng số Jump khung đầu và kiểm đỉnh ở các khung sau.

## 2026-12-20 · ST-22-144 · Tỷ lệ Run và Idle lúc nhảy

- Nền sạch 5f476d4 trên feat/ohmygame-studio-integration. Kế hoạch 09da1e7.
- [QA144](qa/ST-22-144/README.md) thử chuyển trọng số Run sang Idle. Với a = 0 và b = 1, Unit-K nháp giảm 5 ca trượt, Kai vẫn trượt 22/30 và đỉnh dịch chuyển tăng. Giữ nguyên GLB, runtime và G1.
- Worker viết hàm và 4 test. Reviewer độc lập xác nhận 120 dòng đối chứng. 895 test game, 32 test asset, 4 test trọng số, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo xác định khung tạo đỉnh dịch chuyển trên Kai và tách ảnh hưởng tư thế đầu Jump.

## 2026-12-20 · ST-22-143 · Pha Idle trước Jump

- Nền sạch 3e26a6d trên feat/ohmygame-studio-integration. Kế hoạch 536e9a6.
- [QA143](qa/ST-22-143/README.md) đặt lại pha không khắc phục ca nào. Giữ pha và dùng fade của Three.js còn 31/60 ca trượt ở mỗi hệ số. Giữ nguyên GLB và runtime. G1 chưa đạt.
- Worker viết phép so sánh, Reviewer độc lập kiểm 480 kết quả. 3 test so sánh, 895 test game, 32 test asset, lint, build và studio:check đạt. Chạy lại khớp từng byte.
- OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử thay đổi tỷ lệ Run và Idle khi chuyển sang Jump sau hai khung Idle.

## 2026-12-18 · ST-22-142 · Số khung Idle trước Jump

- Nền sạch a3f57d1 trên feat/ohmygame-studio-integration. Kế hoạch ab0a0c9.
- [QA142](qa/ST-22-142/README.md) cả hai hệ số trượt cùng 32/60 ca. Sau sáu khung Idle vẫn có hai ca tăng chênh vận tốc. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo, Reviewer độc lập kiểm lại các ca trượt. 4 test khoảng đo, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử đối chứng đặt lại pha Idle khi nhả.

## 2026-12-18 · ST-22-141 · Nhả Run rồi Jump hoặc Dash

- Nền sạch d0dde4a trên feat/ohmygame-studio-integration. Kế hoạch f177432.
- [QA141](qa/ST-22-141/README.md) thử năm hệ số ở 60 Hz. Hệ số 0,25 còn 10/30 ca xấu đi. Giữ GLB, runtime và G1 mở.
- Worker viết hàm trọng số và test, Reviewer độc lập kiểm lại danh sách trượt. 2 test trọng số, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thay đổi số khung Idle trước Jump để đo ảnh hưởng của thời điểm ngắt.

## 2026-12-18 · ST-22-140 · Pha Idle và tốc độ nhả Run

- Nền sạch b857ad0 trên feat/ohmygame-studio-integration. Kế hoạch 9be17be.
- [QA140](qa/ST-22-140/README.md) thử năm cách nhả Run. Giữ pha và giảm tuyến tính đủ 85 ms vẫn có 3/10 ca tăng một chỉ số. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo, Reviewer độc lập rà tĩnh bốn tổ hợp chính. 5 test vectơ, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử giảm tốc bước đầu khi nhả và kiểm tra ngắt bằng Jump, Dash.

## 2026-12-18 · ST-22-139 · Nhả chạy khi hòa trộn

- Nền sạch 122abf2 trên feat/ohmygame-studio-integration. Kế hoạch 36bc463.
- [QA139](qa/ST-22-139/README.md) tái hiện trọng số Run tăng từ 19,61% lên 80,39% khi nhả sau một khung. Bản thử đảo chiều còn tăng dịch chuyển ở một số nhịp. Giữ GLB, runtime và G1 mở.
- Worker viết hàm và test, Reviewer độc lập rà mã. 3 test hòa trộn, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo tách ảnh hưởng của pha clip và tốc độ đảo chiều lên vận tốc khi nhả.

## 2026-12-18 · ST-22-138 · Chân phải qua năm lần nối vòng Run

- Nền sạch da6cf5f trên feat/ohmygame-studio-integration. Kế hoạch bc45c1b.
- [QA138](qa/ST-22-138/README.md) ba pha 60 Hz giả lập, lệch ST128 và 8-16 dưới 0,001 pixel ở chân phải. Chưa xác minh trong phòng chơi. Giữ GLB, runtime và G1 mở.
- Worker viết phép đo bước, Reviewer độc lập rà tĩnh. 4 test bước, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo kiểm tra chuyển tiếp Idle → Run → Idle trên KaiActor.

## 2026-12-18 · ST-22-137 · Quay chậm Unit-K Run

- Nền sạch 199c3ae trên feat/ohmygame-studio-integration. Kế hoạch 7badfb4.
- [Video QA137](qa/ST-22-137/README.md) 205 khung, chênh ST128 và 8-16 tối đa 14,65 µm trên tập mẫu. Không đủ để chọn bằng mắt. Giữ GLB, runtime và G1 mở.
- Worker viết bộ vẽ, Reviewer độc lập giải mã và kiểm tra số đo. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo đo chân qua nhiều vòng ở tốc độ và góc máy gameplay.

## 2026-12-18 · ST-22-136 · Thời lượng chỉnh hai đầu vòng Run

- Nền sạch 1b6834d trên feat/ohmygame-studio-integration. Kế hoạch b883d72.
- [QA136](qa/ST-22-136/README.md) cả 9 cặp giữ tiếp đất trên 4.609 mẫu. Năm cặp giảm cực đại đều làm chênh vận tốc cổ chân tăng. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà mã. 2 test thời lượng, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo dựng đoạn xem chậm so ST112, ST128 và 8-16 ở cùng góc máy.

## 2026-12-17 · ST-22-135 · Kiểm tra toàn vòng Run

- Nền sạch 860a55a trên feat/ohmygame-studio-integration. Kế hoạch 13f22eb.
- [QA135](qa/ST-22-135/README.md) bước 10,24 giảm 16 lượt vượt, giữ tiếp đất trên 4.609 mẫu nhưng cổ chân xấu hơn ST128. Cả 12 phép đo chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết bộ chọn, Reviewer độc lập rà tĩnh. Đã đối chiếu lại cổ chân giữa hai lần chạy. 2 test chọn bước, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử thời lượng hiệu chỉnh hai đầu vòng và so cổ chân với ST128.

## 2026-12-17 · ST-22-134 · Hướng giảm chung ở điểm nối Run

- Nền sạch 327d5b0 trên feat/ohmygame-studio-integration. Kế hoạch 6603b32.
- [QA134](qa/ST-22-134/README.md) đo trực tiếp cả 2.551 lượt vượt ngưỡng đều giảm, không thêm lượt mới. Cả 12 phép đo vẫn chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra góc, Reviewer độc lập rà phép đo. 4 test góc, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo tăng dần bước theo hướng đã đo và kiểm tra lại toàn vòng.

## 2026-12-17 · ST-22-133 · Đo riêng đùi và cẳng chân phải

- Nền sạch 6401817 trên feat/ohmygame-studio-integration. Kế hoạch 88eb574.
- [QA133](qa/ST-22-133/README.md) xác nhận hai tác động trái dấu tại đỉnh tăng mạnh nhất của từng phép đo. Cả 12 phép đo phối hợp vẫn chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết phép chiếu, Reviewer độc lập chạy lại trùng từng byte. 3 test vectơ, 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo đo độ nhạy quanh trọng số ST128 trên từng đỉnh vượt ngưỡng.

## 2026-12-17 · ST-22-132 · Nối trơn cục bộ

- Nền sạch a323b82 trên feat/ohmygame-studio-integration. Kế hoạch bc505b3.
- [QA132](qa/ST-22-132/README.md) giữ tiếp đất nhưng tăng chênh vận tốc tới 120,50 mm/s so với ST112. Loại bản thử, giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra đường cong, Reviewer độc lập rà mã đo. Kiểm tra đường cong, 895 test game, 32 test asset, lint, build và studio:check đạt. Cả 12 phép đo chặn tích hợp.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo giữ đường nâng gốc và đo hướng thay đổi vận tốc khi chỉnh riêng từng khớp.

## 2026-12-17 · ST-22-131 · Thử nâng bàn chân phải bậc năm

- Nền sạch 606decc trên feat/ohmygame-studio-integration. Kế hoạch f27a269.
- [QA131](qa/ST-22-131/README.md) giữ tiếp đất nhưng tăng chênh vận tốc tới 1.917,51 mm/s so với ST112. Loại bản thử, giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà mã đo. Kiểm tra đường cong, 895 test game, 32 test asset, lint, build và studio:check đạt. Cả 12 phép đo chặn tích hợp.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử nối trơn cục bộ sát 1 mm và giữ phần còn lại của đường bậc ba.

## 2026-12-17 · ST-22-130 · Vận tốc nền trước và sau IK

- Nền sạch ad69001 trên feat/ohmygame-studio-integration. Kế hoạch c88fa0f.
- [QA130](qa/ST-22-130/README.md) ở 64 bước lấy mẫu trong, thay nền phía cuối giảm số đỉnh vượt ngưỡng từ 762 xuống 295. Riêng end3 không có độ nâng. Chỉ chẩn đoán, giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà mã đo. JSON và CSV trùng byte khi phát lại. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử đường nâng chân liên tục tới đạo hàm bậc hai tại biên 1 mm và đo lại tiếp đất cùng 12 phép đo điểm nối.

## 2026-12-17 · ST-22-129 · Tách ảnh hưởng bước đo Run

- Nền sạch c2f9a20 trên feat/ohmygame-studio-integration. Kế hoạch ee98443.
- [QA129](qa/ST-22-129/README.md) đổi suy giảm tại từng mẫu không đổi tập đỉnh vượt ngưỡng khi giữ bước đo. Chỉ 53 đỉnh chung giữa hai phép đo mẫu trong. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà phép thử chéo. Tái lập CSV và JSONL trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo so vận tốc nền trước và sau IK ở 64 bước, tập trung mẫu thứ ba phía cuối clip.

## 2026-12-17 · ST-22-128 · Tổng biên độ chỉnh chân

- Nền sạch 6999cd5 trên feat/ohmygame-studio-integration. Kế hoạch 0659388.
- [QA128](qa/ST-22-128/README.md) thử 21 mức. Tâm 21,5% giữ tiếp đất, giảm từ 160 xuống 156 đỉnh ở 2048 bước. Vẫn bị chặn ở cả 12 phép đo. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra sàng lọc, Reviewer độc lập rà mã. Hai lần sàng lọc trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo so tập đỉnh ở 64 và 2048 bước theo cửa sổ hiệu chỉnh.

## 2026-12-17 · ST-22-127 · Bảy đỉnh mới trong Run

- Nền sạch 5224cf5 trên feat/ohmygame-studio-integration. Kế hoạch 50b15d3.
- [QA127](qa/ST-22-127/README.md) đo 14 tỷ lệ trung gian và ba đối chứng. Bảy đỉnh mới tại k=25 thuộc hai nhóm trùng vị trí cục bộ. Không chọn được tỷ lệ theo kế hoạch. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập rà mã. Đã đối chiếu chỉ số và xương trong sources.json. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thay đổi tổng biên độ quanh k=11, theo dõi hai nhóm và toàn lưới.

## 2026-12-16 · ST-22-126 · Phân bổ biên độ hai khớp

- Nền sạch 706ec69 trên feat/ohmygame-studio-integration. Kế hoạch 5e41954.
- [QA126](qa/ST-22-126/README.md) thử 9 tỷ lệ. Hai bản qua sàng lọc giữ tiếp đất nhưng vẫn bị chặn ở 12 phép đo. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra, Reviewer độc lập đọc mã. Bổ sung phần dư góc ngoài vùng chỉnh và đo dịch XZ. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo kiểm bảy đỉnh mới và thử tỷ lệ trung gian giữa k=10 và k=25.

## 2026-12-16 · ST-22-125 · Đối chiếu vector ở điểm nối Run

- Nền sạch 0c146bb trên feat/ohmygame-studio-integration. Kế hoạch bb83707.
- [QA125](qa/ST-22-125/README.md) xác nhận trùng 164 đỉnh ở 2048 bước. 153 đỉnh có tích vô hướng dương trong cả hai phép đo. Đã sửa thứ tự lấy mẫu LoopOnce của công cụ mới. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra CSV, Reviewer độc lập đọc mã. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử tỷ lệ chỉnh đùi và cẳng chân khác nhau quanh 25%, kiểm hướng ở 153 đỉnh và đo toàn lưới.

## 2026-12-16 · ST-22-124 · Bù xoay theo nghiệm 0%

- Nền sạch 008f567 trên feat/ohmygame-studio-integration. Kế hoạch 3970894.
- [QA124](qa/ST-22-124/README.md) tái tạo chính xác ST112 ở 0%. Mức 25% giữ tiếp đất nhưng cả 12 phép đo chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. Đã bổ sung kiểm tra tổng sai số IK. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo so chỉ số và hướng thay đổi vận tốc của 164 đỉnh vượt ngưỡng trong hai phép đo 2048 bước.

## 2026-12-16 · ST-22-123 · Đối chứng Run ở 0%

- Nền sạch bfdbfb4 trên feat/ohmygame-studio-integration. Kế hoạch d420afa.
- [QA123](qa/ST-22-123/README.md) kiểm bù hướng và giữ Y riêng rồi kết hợp. Ở 2048 bước, q0 tăng tối đa 29,977 mm/s khi dùng điểm nối và 0,001398 mm/s với mẫu trong. Giữ tiếp đất. Không thay GLB, runtime hay G1.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã đo. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử dùng chênh lệch xoay so với nghiệm 0% để tái tạo ST112 ở biên độ 0 trước khi thử 25%.

## 2026-12-16 · ST-22-122 · Giảm biên độ chỉnh hai khớp

- Nền sạch 9e86bb8 trên feat/ohmygame-studio-integration. Kế hoạch 558c8d6.
- [QA122](qa/ST-22-122/README.md) thử 25%, 50%, 75%. Mẫu trong 2048 bước ở 25% còn 164 đỉnh xấu hơn ST112 so với 180 ở 100%. Giữ tiếp đất nhưng cả ba bản bị chặn. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. Hai lần đo trùng byte. 895 test game, 32 test asset, lint, build và studio:check đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử 0% có giữ Y và bù hướng để tách ảnh hưởng của giải IK.

## 2026-12-16 · ST-22-121 · Tách chỉnh đùi và cẳng chân

- Nền sạch 713e1e0 trên feat/ohmygame-studio-integration. Kế hoạch 6c6615f.
- [QA121](qa/ST-22-121/README.md) thử riêng từng khớp trước IK. Ở mẫu trong 2048 bước, chỉnh đùi có 1.222 đỉnh xấu hơn ST112, chỉnh cẳng chân có 896, phối hợp ST120 có 180.
- Giữ tiếp đất nhưng cả hai bản thử đều bị chặn ở 12 phép đo. Giữ nguyên GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã đo. Bổ sung đếm phần giao theo nhóm xương. 895 test game và 32 test asset đạt, lint và build đạt.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Tiếp theo thử giảm đồng thời biên độ hai khớp khi giữ Y, đo lại từng đỉnh.

## 2026-12-16 · ST-22-120 · Giữ cao độ cổ chân phải

- Nền sạch 55eef56 trên feat/ohmygame-studio-integration. Kế hoạch bbdf280.
- [QA120](qa/ST-22-120/README.md) giữ đúng tiếp đất. Mẫu trong 2048 bước giảm đỉnh chênh vận tốc bàn chân phải từ 612,54 xuống 503,47 mm/s nhưng 180 đỉnh đùi và cẳng chân xấu hơn ST112.
- Hai lần đo trùng byte, đối chứng ST118 đạt. Cả 12 phép đo chặn tích hợp. Giữ GLB, runtime và G1 mở.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã IK. OhMyGame 43110 từ chối kết nối. Không gửi job.
- Tiếp theo thử chỉnh riêng đùi và cẳng chân khi giữ Y, so các nhóm đỉnh tăng chênh vận tốc.

## 2026-12-15 · ST-22-119 · Tách vận tốc bàn chân phải

- Nền sạch 97694ce trên feat/ohmygame-studio-integration. Kế hoạch 8dddfc6.
- [QA119](qa/ST-22-119/README.md) tách dịch tâm cổ chân, xoay và phần dư trên 302 đỉnh. Đối chiếu 48 trường hợp với ST118 đạt.
- Bản bù toàn phần, mẫu trong 2048 bước, chênh vận tốc Y tâm trước IK là −1465,73 mm/s. IK chỉ cộng 1,99 mm/s theo Y ở phép đo này.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo thử giữ cao độ cổ chân gốc trong lúc chỉnh hai khớp và bù hướng bàn chân. Đo lại cả chu kỳ, tiếp đất và vận tốc từng đỉnh.

## 2026-12-15 · ST-22-118 · Bù hướng bàn chân phải

- Nền sạch 3535b3f trên feat/ohmygame-studio-integration. Kế hoạch 1608e7d.
- [QA118](qa/ST-22-118/README.md) bù hướng thế giới 50% và 100% sau chỉnh hai khớp. Không xuyên ở 4.609 mẫu nhưng chân phải chạm sớm lần lượt một và hai mẫu.
- Bù 100% đạt dung sai góc. Chênh vận tốc bàn chân ở lưới 2048 phía trong giảm từ 3366 xuống 1628 mm/s, vẫn cao hơn 613 mm/s của ST112. Chưa tích hợp.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo đo riêng chuyển động tâm cổ chân và chuyển động do xoay bàn chân qua biên, xác định thành phần gây sai lệch trước khi chỉnh tiếp.

## 2026-12-15 · ST-22-117 · Xoay chân phải trước IK

- Nền sạch 4178349 trên feat/ohmygame-studio-integration. Kế hoạch 32f53dd.
- [QA117](qa/ST-22-117/README.md) thử đùi, cẳng chân và cả hai. Chỉ bản phối hợp giữ tiếp đất trên 4.609 mẫu. Không bản nào đạt vận tốc từng đỉnh.
- Tái hiện sai lệch ép IK khi chân trên không của ST116. Đối chứng không chỉnh khớp ST112. Worker viết kiểm tra và Reviewer độc lập đọc mã.
- OhMyGame 43110 từ chối kết nối. Không gửi job. Giữ GLB và G1 mở.
- Tiếp theo thử bù hướng bàn chân trong hệ thế giới sau chỉnh hai khớp, trước IK. Đo lại tiếp đất và chênh vận tốc bàn chân.

## 2026-12-14 · ST-22-116 · Độ nhạy điểm nối Run

- Nền sạch 033f13b trên feat/ohmygame-studio-integration. Kế hoạch 3f29609.
- [QA116](qa/ST-22-116/README.md) xác nhận trên 11 phép đo tuyến tính quanh ST112, mọi hướng X/Z/gối khác 0 đều tăng chênh vận tốc tại ít nhất một đỉnh.
- Loại phép đo mẫu trong 64 bước do ép IK khi chân trên không làm lệch đối chứng 0,26949 mm/s. Reviewer độc lập kiểm lại, Worker viết tìm tổ hợp lồi.
- OhMyGame 43110 từ chối kết nối, không gửi job. Giữ GLB và G1 mở.
- Tiếp theo thử làm mượt trực tiếp vận tốc xoay đùi và cẳng chân qua điểm nối trước IK. Kiểm riêng sai số khi bật IK trên không, rồi kiểm tiếp đất.

## 2026-12-14 · ST-22-115 · Hướng gập gối phải

- Nền sạch bb41a91 trên feat/ohmygame-studio-integration. Kế hoạch fc5d9e3.
- [QA115](qa/ST-22-115/README.md) thử tám tốc độ xoay gối cùng XZ. Giữ tiếp đất và không xuyên trên 4.609 mẫu. Chưa bản nào đạt vận tốc từng đỉnh.
- Mức −1 rad/s đứng đầu theo cực đại của 12 phép đo, nhưng ở 2048 bước phía trong có 184 đỉnh tăng, so với 181 của XZ.
- Worker viết kiểm tra Python, Reviewer độc lập đọc mã. OhMyGame 43110 từ chối kết nối, không gửi job. GLB và G1 giữ nguyên.
- Tiếp theo kiểm tra độ nhạy từng đỉnh theo X, Z và góc gối để tìm hướng điều chỉnh khả thi trước khi thử thêm.

## 2026-12-14 · ST-22-114 · Khớp vận tốc ngang cổ chân Run

- Nền sạch b8f98c8 trên feat/ohmygame-studio-integration. Kế hoạch f2557a0.
- [QA114](qa/ST-22-114/README.md) thử XZ, X và Z. Cùng tiếp đất và không xuyên ở 4.609 mẫu.
- Chưa tích hợp. Ở 2048 bước, mẫu trong XZ tăng chênh vận tốc tại 39 đỉnh đùi và 142 đỉnh cẳng chân phải.
- Worker kiểm đối chứng Python, Reviewer độc lập đọc mã. Catalog OhMyGame 43110 từ chối kết nối, không gửi job. GLB và G1 giữ nguyên.
- Tiếp theo thử điều chỉnh hướng gập gối đồng thời với XZ để giảm chênh vận tốc tại đùi và cẳng chân phải.

## 2026-12-14 · ST-22-113 · Khớp vận tốc cổ chân Run

- Nền sạch 75bce11 trên feat/ohmygame-studio-integration. Kế hoạch e3f9895.
- [QA113](qa/ST-22-113/README.md) dùng mẫu trong để giảm độ nhạy của phép đo nền. Khớp vận tốc cổ chân phải trong bộ nhớ, đối chiếu với ST112.
- Loại bản thử vì xuyên 0,0058 mm, chân phải chạm sớm một mẫu và 73 đỉnh tăng chênh vận tốc ở bước 1/2048.
- Worker viết phép đo, Reviewer độc lập đọc mã. Đã lọc từng đỉnh tiếp đất. OhMyGame 43110 từ chối kết nối. Không gửi job. G1 mở.
- Tiếp theo thử chỉ khớp XZ, giữ mục tiêu Y của ST112, đối chiếu tiếp đất và vận tốc từng đỉnh.

## 2026-12-14 · ST-22-112 · IK hai khớp cho Run

- Nền sạch 8d634fc trên feat/ohmygame-studio-integration. Kế hoạch 2ec4608.
- [QA112](qa/ST-22-112/README.md) hết xuyên tại 4.609 mẫu, giữ tiếp đất và chiều dài chân trong dung sai 0,001 mm.
- Chưa tích hợp. Chênh vận tốc chân phải ở biên tăng trên lưới 64, giảm trên lưới 128 nhưng 143 đỉnh toàn thân vẫn tăng.
- OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo thử khớp vận tốc mục tiêu cổ chân qua biên, kiểm từng đỉnh và trượt chân.

## 2026-12-14 · ST-22-111 · Thử chống xuyên sàn Run

- Nền sạch c50a5fa trên feat/ohmygame-studio-integration. Kế hoạch 4f74bb7.
- [QA111](qa/ST-22-111/README.md) nâng riêng Foot trong bộ nhớ. Hết xuyên ở 4.609 mẫu, giữ thời điểm tiếp đất nhưng thay đổi chiều dài cẳng chân tới 4,43 mm.
- Loại bản thử vì chênh vận tốc chân phải ở biên tăng từ 617 lên 1.492 mm/s. Reviewer độc lập lưu ý cực đại toàn thân che hồi quy. Đã đo từng chân và đỉnh.
- OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo thử IK hai khớp giữ chiều dài chân với mục tiêu nâng trơn qua biên, so lại cùng chỉ số.

## 2026-12-14 · ST-22-110 · Kiểm cả chu kỳ Run

- Nền sạch d06aa5a trên feat/ohmygame-studio-integration. Kế hoạch a42a64a.
- [QA110](qa/ST-22-110/README.md) phát lại ST109 trong bộ nhớ trên 2.305 và 4.609 mẫu. Cùng tiếp đất với ST103. Xuyên sàn gốc 4,54 mm còn nguyên.
- Đã xem 10 tư thế WebGL khóa 22–26. Tọa độ CPU Chromium và Node trùng nhau. Reviewer OWR độc lập đọc mã, chưa duyệt art.
- OhMyGame 43110 từ chối kết nối. Không gửi job, giữ GLB và G1 mở.
- Tiếp theo đo xuyên sàn theo pha chống chân và thử hiệu chỉnh trong bộ nhớ, kiểm lại biên vòng lặp.

## 2026-12-14 · ST-22-109 · Phân bổ chuyển động chân Run

- Nền sạch a2b624f trên feat/ohmygame-studio-integration. Kế hoạch 65770bc.
- [QA109](qa/ST-22-109/README.md) so ba bản thử với ST103 và ST107. Chọn 12,5/25/12,5% trong bộ nhớ. Cực đại toàn thân giảm 4,3% và đế giảm 12,4% so với ST107. Cả hai tăng ở khóa 22 và 26.
- Báo cáo trùng byte. Python kiểm lại đối chứng, RMS, cực đại và lựa chọn. Chưa ghi GLB.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối, không gửi job. G1 mở.
- Tiếp theo phát lại cả Run với thông số đã chọn, kiểm tiếp đất và so hình ảnh khóa 22–26.

## 2026-12-13 · ST-22-108 · Run toàn thân và ảnh đối chiếu

- Nền sạch e4c5ab5 trên feat/ohmygame-studio-integration. Kế hoạch 7140fb1.
- [QA108](qa/ST-22-108/README.md) đối chiếu 6.995 đỉnh và 10 tư thế ST103 với ST107. Chênh vận tốc cực đại giảm 10,5%, RMS giảm 6,0% nhưng tăng ở khóa 23 và 25.
- Hai lưới cùng kết luận. Chênh tọa độ trình duyệt và Node dưới 10⁻⁹ m. Cánh tay che một phần chân phải. Chưa ghi GLB.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job. G1 mở.
- Tiếp theo thử phân bổ điều chỉnh trên 23–25, kiểm cả 22 và 26 cùng tiếp đất.

## 2026-12-13 · ST-22-107 · Phối hợp chân phải Run

- Nền sạch a096d7a trên feat/ohmygame-studio-integration. Kế hoạch 266c6a4.
- [QA107](qa/ST-22-107/README.md) thử ba khớp ở khóa 24 trong bộ nhớ. Chênh vận tốc đế giảm 26,4% tại 24 nhưng tăng ở 23 và 25. Cực đại cả đoạn giảm 6,3%.
- Lưới 2.305 và 4.609 mẫu giữ nguyên tiếp đất. Python kiểm lại quaternion, cực đại và RMS. Chưa ghi GLB.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối, không gửi job. G1 mở.
- Tiếp theo so hình ảnh và chuyển động toàn thân quanh khóa 23–25 với ST103 bằng thông số phối hợp đã lưu.

## 2026-12-13 · ST-22-106 · Tiếp xúc chân Run

- Nền sạch ea3f091 trên feat/ohmygame-studio-integration. Kế hoạch b1654d1.
- [QA106](qa/ST-22-106/README.md) kiểm 2.305 mẫu mỗi bản. 302 đỉnh mỗi chân ứng với 300 ID nguồn. Hai lượt khớp byte.
- Loại thử nghiệm Shin.R 25% vì chân phải xuyên mặt phẳng sâu hơn (4,54 → 15,95 mm), dịch 30,58 mm khi tiếp đất và chênh vận tốc đế tăng.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job. GLB giữ nguyên, G1 mở.
- Tiếp theo giữ tư thế tiếp đất và thử phối hợp ba khớp chân phải trong pha trên không quanh khóa 24.

## 2026-12-13 · ST-22-105 · Vận tốc qua biên vòng lặp

- Nền sạch 7d77763 trên feat/ohmygame-studio-integration. Kế hoạch 8e27446.
- [QA105](qa/ST-22-105/README.md) kiểm Idle, Run, Fall. 18 lần LoopRepeat đúng pha, sự kiện, vị trí đỉnh và gốc Muzzle.
- Shin.R khi Run chênh 24,9113 rad/s ở biên và 26,2719 rad/s tại khóa 24. Python kiểm lại 13 kênh quay. Hai báo cáo trùng byte.
- OWR tự review. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, không sửa GLB, G1 còn mở.
- Tiếp theo kiểm tiếp xúc bàn chân và tư thế Run quanh biên và khóa 24 trước khi thử chỉnh.

## 2026-12-13 · ST-22-104 · Hồi quy 11 clip Unit-K

- Nền sạch 4da23f1 trên feat/ohmygame-studio-integration. Chốt kế hoạch 1f98e3d.
- [QA104](qa/ST-22-104/README.md) kiểm 402 mẫu ở 60 Hz, phát lại 517 mẫu cũ trên ST103. Chỉ 10 mẫu khác ST91 trong vùng sửa.
- 13 điểm nối giữ độ lệch cũ. Cả 26 lần so với rig mới khớp. Hai báo cáo trùng byte, phép thử sai bước thời gian bị phát hiện.
- OWR tự review. Catalog OhMyGame cổng 43110 từ chối kết nối. Không gửi job. GLB vẫn nháp, G1 mở.
- Tiếp theo kiểm LoopRepeat và vận tốc khi Idle, Run, Fall qua biên vòng lặp.

## 2026-12-13 · ST-22-103 · GLB nháp Pose_Check

- Nền sạch 762d4ea trên feat/ohmygame-studio-integration. Kế hoạch 13d398f.
- [QA103](qa/ST-22-103/README.md) kiểm 250 thời điểm. Cực đại giảm từ 1,414249 xuống 0,003884 mm trên toàn tập. Gốc Muzzle giữ nguyên.
- Hai báo cáo thử và báo cáo đọc GLB trùng byte. Kiểm 18 tiếp tuyến, preflight và hai ảnh trực giao đạt. Đã thêm tham chiếu OhMyGame.
- OWR tự review. Catalog cổng 43110 từ chối kết nối. Không gửi job. Hợp đồng runtime, art và G1 còn mở.
- Tiếp theo kiểm hồi quy 11 clip và các điểm chuyển trên GLB ST103, giữ nguyên các bản cũ.

## 2026-12-13 · ST-22-102 · Pose_Check Thigh.L

- Nền sạch e7a64da trên feat/ohmygame-studio-integration. Kế hoạch dcecb8d.
- [QA102](qa/ST-22-102/README.md) thử chín cặp tiếp tuyến khóa 65–68 và 167–171 trong bộ nhớ. Cực đại góc trên 900 mẫu giảm từ 0,094320° xuống 0,000027°.
- 55 mẫu cải thiện, 845 giữ nguyên. Hai báo cáo trùng byte. Python kiểm chéo tiếp tuyến, vận tốc và Hermite đạt.
- OWR tự review, chưa có review độc lập. Catalog OhMyGame 43110 từ chối kết nối. Không gửi job, không đổi GLB hay G1.
- Tiếp theo kiểm mesh và Muzzle với trialValues ST102 trên GLB ST101 tại mẫu mới, gồm khoảng 64–65 và 166–167.

## 2026-12-13 · ST-22-101 · GLB nháp Land Arm.L

- Nền sạch 8ca53ad, kế hoạch 808d5a9, nhánh feat/ohmygame-studio-integration.
- [QA101](qa/ST-22-101/README.md) kiểm 177 thời điểm. Trên 45 mẫu mới trong vùng, cực đại giảm từ 0,790 xuống 0,00993 mm. Gốc Muzzle giữ nguyên.
- Chuẩn hóa dấu số 0 khi so JSON. Hai lượt thử và lượt đọc GLB nháp trùng báo cáo. Kiểm byte và preflight đạt. Cập nhật canvas OhMyGame.
- OWR tự review, chưa có review độc lập. Catalog 43110 từ chối kết nối, không gửi job. Runtime, art và G1 mở.
- Tiếp theo kiểm Pose_Check Thigh.L tại 68–69 và 171–172 trên bản sao, giữ các GLB cũ.

## 2026-12-13 · ST-22-100 · Land Arm.L

- Nền sạch c77d40c trên feat/ohmygame-studio-integration. Chốt phép đầu ở 87a6656 và phép bổ sung ở 5480b2f.
- [QA100](qa/ST-22-100/README.md) cho thấy điều kiện đổi dấu của Jump bỏ sót khóa 31–38. Thử riêng hướng tiếp tuyến trong bộ nhớ.
- Cả 45 mẫu trong vùng giảm sai số, 595 ngoài vùng giữ nguyên. Hai lượt mỗi chế độ trùng byte. Kiểm chéo Hermite và vận tốc đạt.
- OWR tự review. OhMyGame catalog 43110 từ chối kết nối, chưa xác minh credit. Không gửi job. G1 mở.
- Tiếp theo kiểm mesh và Muzzle trên nền ST99 với trialValues từ direction.json. Chưa lưu GLB Land.

## 2026-12-12 · ST-22-99 · GLB nháp Jump Thigh.R

- Nền sạch 88f5304, chốt kế hoạch dcae7c5 trên feat/ohmygame-studio-integration.
- [QA99](qa/ST-22-99/README.md) kiểm 6.995 đỉnh trên 90 thời điểm Jump. Hai lượt thử và lượt đọc GLB riêng cho báo cáo trùng byte.
- Trên 25 mẫu mới trong vùng sửa, cực đại 16,44 → 0,2092 mm. Gốc Muzzle giữ nguyên cả 90 mẫu. Đổi ảnh sang trực giao để so cùng góc.
- Đạt 895 test game, 15 animation, 17 asset, lint, build, assets-check. Đã thêm hai tham chiếu OhMyGame.
- OWR tuần tự, tự review. Catalog 43110 từ chối kết nối, chưa xác minh credit. Không gửi job. Hợp đồng runtime, art và G1 mở.
- Tiếp theo kiểm Land Arm.L khóa 38–39, giữ nguyên các bản nháp. Chờ review độc lập.

## 2026-12-12 · ST-22-98 · Đối chiếu toàn kênh Jump Thigh.R

- Bắt đầu sạch tại `3f25c75` trên nhánh `feat/ohmygame-studio-integration`. [Kế hoạch](qa/ST-22-98/plan.md) chốt ở `2a3677d`.
- [Kết quả](qa/ST-22-98/README.md) so 29 khóa. Trong 11 khóa đổi dấu, chỉ khóa 8–11 có cả hai tiếp tuyến ngược hướng với Blender và đủ điều kiện thử.
- Thử đồng bộ trong bộ nhớ giảm sai số góc lớn nhất từ 1,207398° xuống 0,008808° trên 140 mẫu. Cả 25 mẫu chịu tác động cải thiện, 115 mẫu khác giữ nguyên. Không thêm bước nhảy vận tốc. GLB nháp và runtime giữ nguyên, G1 mở.
- Hai lượt JSON trùng từng byte. Python kiểm 280 góc và 54 độ nhảy. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo dùng trialValues ST98 để kiểm toàn mesh và Muzzle ở khoảng 7–12, hai khoảng kề và mẫu hồi quy trước khi tạo GLB nháp mới.

## 2026-12-12 · ST-22-97 · Hướng tiếp tuyến Jump tại khóa 10–11

- Bắt đầu sạch tại `e5e87fd` trên nhánh `feat/ohmygame-studio-integration`. [Kế hoạch](qa/ST-22-97/plan.md) chốt ở `73fffd1`.
- [Kết quả](qa/ST-22-97/README.md) cho thấy cả out10 và in11 sau phép chiếu đều gần như ngược hướng so với Blender. Chỉ bỏ thành phần dọc vẫn lệch tới 11,484 mm trên 10 mẫu mới.
- Thay cả hai trong bộ nhớ giảm cực đại từ 12,374 xuống 0,124 mm nhưng tạo bước nhảy vận tốc ở hai khóa. Giữ nguyên GLB nháp, runtime và G1.
- Hai lượt JSON trùng từng byte. Python kiểm lại độ dài quaternion, 90 góc và 12 bước nhảy. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo đối chiếu hướng tiếp tuyến toàn kênh Jump Thigh.R với các khóa đã đổi dấu ST91 trước khi thử sửa đồng bộ.

## 2026-12-12 · ST-22-96 · Vận tốc Blender và tiếp tuyến chung của Jump

- Bắt đầu sạch tại `5cf6194` trên nhánh `feat/ohmygame-studio-integration`. [Kế hoạch](qa/ST-22-96/plan.md) chốt ở `89543bb` và `1d1998f` trước khi đo.
- [Kết quả](qa/ST-22-96/README.md) đo hai phía khóa 11 và 12, chênh lệch lớn nhất 0,00271 rad/s. Tiếp tuyến chung trong bộ nhớ loại bỏ bước nhảy vận tốc ở hai khóa.
- Trên 15 mẫu mới, cả 5 mẫu giữa hai khóa tốt hơn nhưng 8 mẫu bên cạnh xấu hơn. Cực đại khoảng 10–11 tăng từ 12,111 lên 13,951 mm. Giữ nguyên GLB nháp, runtime và G1.
- Hai lượt JSON trùng từng byte, 26 đối chứng khớp ST95. Python kiểm lại vận tốc và tiếp tuyến. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo so out10 với Blender và đo độ dài quaternion trước chuẩn hóa trên khoảng 10–11.

## 2026-12-12 · ST-22-95 · Kiểm tra độ liên tục của Jump

- Bắt đầu sạch tại `236ab3e` trên nhánh `feat/ohmygame-studio-integration`. Chốt [kế hoạch](qa/ST-22-95/plan.md) ở `f0eeac2`.
- [Kết quả](qa/ST-22-95/README.md) so 5 cấu hình tại 26 thời điểm. Thay riêng out11 giảm cực đại trên 8 mẫu mới trong khoảng từ 16,729 xuống 0,124 mm nhưng gây bước nhảy vận tốc góc 17,34 rad/s tại khóa 11.
- Thay cả hai giảm còn 0,103 mm nhưng vẫn gây bước nhảy. Sáu mẫu ngoài khoảng không đổi. Giữ nguyên GLB nháp và runtime, G1 mở.
- Hai lượt cho JSON giống từng byte. Python đọc GLB xác nhận cả 10 bước nhảy. OWR tuần tự, tra Graphify và tự review. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- Tiếp theo đo vận tốc Blender hai phía khóa 11 và 12. Nếu nguồn trơn, thử đạo hàm chung trên cả ba khoảng từ khóa 10 đến 13.

## 2026-12-12 · ST-22-94 · Tiếp tuyến Jump của Unit-K

- Bắt đầu sạch tại `eb0fdf8` trên nhánh `feat/ohmygame-studio-integration`. Chốt [kế hoạch](qa/ST-22-94/plan.md) trước khi đo ở `bd7d9b8`.
- Tiếp tuyến ra khóa 11 của Thigh.R trên bản đổi dấu gần như ngược hướng với ước lượng Blender sau phép chiếu.
- [Thử nghiệm](qa/ST-22-94/README.md) thay hai tiếp tuyến trong bộ nhớ giảm sai số đỉnh lớn nhất trên 7 mẫu mới từ 16,363 xuống 0,107 mm. Cả 5 mẫu cũ cũng cải thiện.
- Hai lượt cho JSON giống từng byte. Kiểm lại 24 góc bằng Hermite và 5 đối chứng ST93. Không ghi GLB hoặc thay runtime. G1 mở.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- OWR tuần tự, tra Graphify rồi kiểm mã nguồn. Tự review, chưa xác nhận credit cho review độc lập. Catalog 43110 không kết nối được. Không gửi job hoặc mua gói.
- Tiếp theo thử riêng từng tiếp tuyến, đo hai phía khóa 11–12 và kiểm tra tính liên tục trước khi sửa asset.

## 2026-12-12 · ST-22-93 · Cô lập sai lệch Jump của Unit-K

- Bắt đầu từ nhánh sạch `feat/ohmygame-studio-integration` tại `1652d7d`. Kế hoạch chốt ở `555a24c`.
- [Báo cáo và mã đo](qa/ST-22-93/README.md) so góc quay cục bộ Thigh.R và Pelvis tại năm thời điểm giữa khóa 11–12.
- Ở 95,75 ms, Thigh.R lệch 0,9981° trên bản đổi dấu. Thay riêng góc này trong bộ nhớ làm sai số đỉnh lớn nhất giảm từ 13,75957 xuống 0,06144 mm. Thay Pelvis vẫn lệch 13,75959 mm.
- Hai lượt độc lập về tiến trình cho JSON giống từng byte. Cả 10 đối chứng khớp ST92. Hai GLB nháp, nguồn và runtime nguyên trạng. G1 còn mở.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB và OhMyGame project, preview, canvas.
- OWR tuần tự theo Game Studio Agent, tra đồ thị Graphify đã xuất rồi đối chiếu nguồn. Tự kiểm tra, chờ xác nhận credit cho review độc lập. Catalog cổng 43110 không kết nối được. Không gửi job hoặc mua gói.
- Tiếp theo đối chiếu giá trị và tiếp tuyến quaternion Thigh.R ở hai khóa với Blender, kiểm tra nội suy trên mẫu mới trước khi sửa asset.

## 2026-12-12 · ST-22-92 · Đo giữa các khóa của Unit-K

- Bắt đầu từ nhánh sạch `feat/ohmygame-studio-integration` tại `8f39ecb`. Chốt [kế hoạch](qa/ST-22-92/plan.md) ở `4b0010f`.
- Đo 25 mẫu mới trong năm khoảng đổi dấu của Jump, Land và Pose_Check. Dùng hai GLB ST91 nguyên trạng, không xuất lại.
- [Kết quả](qa/ST-22-92/README.md) cho thấy sai số đỉnh lớn nhất trên tập mới giảm từ 1,735 m xuống 13,76 mm. Mức 0,581 µm chỉ đúng với tập cũ.
- Hai lượt Blender và Three r170 cho JSON giống từng byte. Cảnh báo enum hiển thị của Blender vẫn còn. Không đổi runtime hay VFX.
- Đạt 895 kiểm thử game, 15 animation, 17 asset, lint, build, kiểm tra GLB hiện hành và OhMyGame project, preview, canvas.
- OWR tuần tự, tự kiểm tra. Review độc lập chờ xác nhận credit. Catalog cổng 43110 không kết nối được. Không gửi job hoặc mua gói.
- Hai GLB vẫn là bản nháp. Chưa duyệt art, hợp đồng runtime hay G1.
- Tiếp theo so góc quay cục bộ Thigh.R và khớp cha của Jump quanh khóa 11–12, ưu tiên thời điểm 95,75 ms.

## 2026-12-12: Lượt giờ · ST-22-91 full action bundle study

- Nhánh `feat/ohmygame-studio-integration` bắt đầu sạch tại `5121bd4`. Kế hoạch `f39dd86` được chốt trước khi xuất. PR #18 vẫn là bản nháp.
- Em kiểm tra bộ lọc trong bộ nhớ, giữ 11 bản sao và loại 12 action nguồn. Dữ liệu trở về trạng thái ban đầu sau khi dọn.
- Blender xuất một GLB đủ 11 clip, dùng Shoot ZeroTangent. Em tạo thêm một bản thử đổi dấu quaternion. Không lưu lại nguồn hoặc xuất lần hai.
- Hai bản giữ 6.995 đỉnh xuất tương ứng 6.832 ID nguồn, 3.626 tam giác, 13 khớp và 6 vật liệu. Bản thử đổi 2.520 bit dấu trên 210 khóa của 4 kênh.
- Trên 75 dòng ở 74 thời điểm phân theo clip, sai số đỉnh lớn nhất giảm từ 1,342 m xuống 0,581 µm. Sai số vị trí Muzzle lớn nhất của bản thử là 0,630 µm.
- Shoot có 45 dòng. Mỗi clip khác chỉ đo đầu, giữa và cuối. Năm khoảng đổi dấu trong Jump, Land và Pose_Check chưa được đo bên trong.
- Hai lượt chỉ đọc khớp 10 báo cáo. Ba ảnh Three r170 cho thấy tư thế Shoot, Run và Land. Cả hai GLB vẫn là bản nháp.
- Canvas thêm 2 tham chiếu, tổng cộng 211 nút trên 3 bảng và 128 asset. Giữ nguyên runtime, VFX, nguồn và 3.995 tệp được bảo vệ. Đã lưu trữ nguyên mục ST-22-88.
- Đạt 895 kiểm thử game, 15 kiểm thử animation, 17 kiểm thử asset, lint, format, build, kiểm tra 5 GLB hiện hành, tài liệu và bộ kiểm tra OhMyGame.
- OWR thực hiện tuần tự và tự kiểm tra. Review độc lập ST-22-89 đến 91 còn chờ xác nhận credit. Catalog cục bộ không kết nối được. Không gửi job hay mua gói.
- [Hồ sơ QA](qa/ST-22-91/README.md) và [hai GLB nháp](../05-Assets/prototype-3d/review/kai-unit-k/full-animation-bundle-study/README.md) lưu kết quả và giới hạn.
- Tiếp theo, chốt mẫu giữa và sát biên cho năm khoảng còn thiếu, rồi đo chỉ đọc. Còn phải kiểm rig, socket, controller, VFX, hai phòng, art và G1 trước khi tích hợp.

## 2026-12-12: Lượt giờ · ST-22-90 animation export preflight

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `4988f5b`; Git sạch/fetch0:0/root-only; plan `8180464` trước implementation, PR18 DRAFT.
- **Mục tiêu/OWR:** công cụ kiểm export chỉ đọc; serial root method/implementation/self-QA. Independent review89/90 NOT_VERIFIED do agent credit, không retry/thay agent/refill/purchase.
- **Đã làm:** CLI `assets:animation-check FILE [--require-kai-clips]`, lib/test và npm commands; stdout JSON/exit0/1/2, không --out hoặc sửa asset.
- **Data/policy:** reused protected GLB parser; shape/count/type/time/refs/duplicate bindings/nonzero keys. Chỉ CUBIC rotation middle values dot<0 được báo; không nhầm tangent/signed-zero/LINEAR/STEP, không auto-normalize/repair.
- **Tên clip:** optional đọc7Kai names từ manifest, cho clip phụ; norm deviation báo số/không tolerance. PASS hẹp không là full rig/socket/Khronos/quality contract.
- **Regression thật:** ST88→2Arm.R findings; ST89 sign PASS nhưng thiếu6clip khi yêu cầu Kai names; original11/shippedKai PASS hẹp, không hồi tố art/parity approval.
- **Tái lập:**2freshCLI passes/5realcases/6JSON byteexact, input hash nguyên;15Node tests mới và existing asset tests đạt. Root không là reviewer độc lập.
- **Lỗi setup:**lần tạo/launch test đầu sai cwd/testfile chưa có; initialcanvas check trước QAREADME tồn tại. Sửa đường dẫn/hoàn tất README, final15tests/nativecheck đạt; logs giữ, không product/source asset mutation.
- **Bảo toàn:**3948othertrackedpaths gồm immutableplan, oldQA89/candidate/source/productionGLB/manifest/lock/runtime/VFX giữ;0export/sourceSave/provider generation.
- **Canvas:**append2QA/policy refs,3boards/128assets/209motionnodes; oldnodes/assets/jobs/index/edges/layout giữ, ST87 archive nguyên nội dung.
- **Kiểm tra:**895tests/78files,15animation tests,existingasset tests,lint/build/5GLBgate đạt; format/docs0cảnhbáo/native OhMyGame project-preview-canvas cuối đều đạt; không CI/newgameplay/UI/visual playtest/G1 acceptance.
- **File chính:**3scripts/package/README/policy/QA90/Story90/start/plan/CONTEXT/canonical/sourceindex/canvas/nhật ký; không dependency hoặc engine upgrade.
- **Chặn:**agent credit; localmodelcatalog/provider login/credit/jobs NOT_VERIFIED, không activation/uncertain retry/refill/mua gói. Model/art DRAFT,0human approvals/G1 mở.
- **Tiếp:**review độc lập frozen89/preflight khi có credit; predeclare full Kai bundle/export sign policy riêng, rồi full asset contract/hai phòng/art/G1 trước runtime.

## 2026-12-12: Lượt giờ · ST-22-89 Shoot sign-only counterfactual

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `be2e7d9`; Git sạch/fetch0:0/root-only; plan `8d5d068` trước asset write, PR18 DRAFT.
- **OWR:** serial root method/implementation/self-QA theo router; independent review NOT_VERIFIED vì credit chưa có bằng chứng phục hồi. Không retry/thay agent/refill/purchase.
- **Đã làm:** một GLB copy6134a5ea…/446136bytes từ frozen88, chỉ72byte sign-bit XOR0x80 ở Arm.R CUBICSPLINE keys1..6/all in-value-out tuples; zero tangents giữ numerical0.
- **Bảo toàn byte:** JSON/header/length/keytimes/otherchannels/mesh/rig/material/skin/weights/ID dữ liệu nguyên; không normalize/resample/fitting/retime/export/SaveAs/overwrite nguồn.
- **Kiểm hữu hạn:**45logicalrows/44actualclocks,314775pairs/variant; source86B1 và baseline88 full numeric rows/summary exact, collision04/05 giữ.
- **Kết quả:**vertex max1,341719566m→0,357465604µm; max-rowRMS0,107250949µm (row22), pooledRMS0,091079628µm; Muzzle max1,261706748m→0,330754832µm.
- **Diễn giải:**controlled sign contribution ở r170/grid này; chưa exporter historical root mechanism/fullcurve/C1/target aim/contact/PBR/performance hoặc production quality proof.
- **Tái lập:**creator CLI thành công, hai readonly runs/10JSON byteexact,9exact creator/lifecycle khác đúng1write→0;0failedcalls/0export/sourceSaves,90freshnative rigs/run.
- **Ảnh:**hai actual r170/installed Chromium tại baseline worst row03 và explicit84clock; root technical observations DRAFT, chưa human/art approval hoặc worst counter row22 capture.
- **Nguồn/Git:**3881othertrackedpaths gồm immutableplan giữ; candidate/old QA88/assets/animation/VFX/runtime nguyên; asset mới Shoot-only/debugID DRAFT,0human/art approvals/G1 mở.
- **Canvas:**append2file refs/3boards/128assets/207motionnodes;oldnodes/assets/jobs/index/edges/layout giữ;ST86 archive nguyên nội dung.
- **Kiểm tra:**895tests/78files,lint/build/original5GLBgate đạt; format/docs0cảnhbáo/native OhMyGame project-preview-canvas đạt; không CI/gameplay playtest mới/G1 acceptance.
- **File chính:**QA89/Story89/sign-only GLB/provenance/start/plan/CONTEXT/canonical/sourceindex/canvas/nhật ký. Không sửa artifact88 hoặc ghi đè lịch sử NEEDS WORK.
- **Chặn/tiếp:**review độc lập do agent credit; provider login/credit/jobs NOT_VERIFIED, không generation/uncertain retry/mua gói. Review frozen89/chốt export sign policy/fullKai bundle riêng, asset contract/hai phòng/art/G1 trước runtime.

## 2026-12-12: Lượt giờ · ST-22-88 Shoot GLB diagnostic

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `35b4adb`; Git sạch/fetch0:0, root-only; plan `0ac0fab` trước export, PR18 DRAFT.
- **Mục tiêu/OWR:** một GLB Shoot-only chẩn đoán riêng; serial method/implementation/self-QA trong root. Independent review NOT_VERIFIED vì workspace-agent credit, không retry/thay agent/refill/purchase.
- **Đã làm:** probe memory-only vertex ID6832/triangles3626 và rollback; một actual export446136bytes/SHA b097c109…, không SaveAs/overwrite nguồn.
- **Cấu trúc đạt:**6995 exported corners phủ đủ6832 IDs,3626triangles/13joints/6materials/weights exact; 37STEP+2CUBICSPLINE, chỉ Shoot.
- **Parity NEEDS WORK:**45logicalrows/44actualclocks, vertex max1,341719566m (row03), max-row RMS0,182725874m (row40), pooledRMS0,047395418m/314775pairs; Muzzle max1,261706748m.
- **Bảo toàn:**45source Bpy rows/clocks/Muzzle exact86; full authoring/12actions/IDs/refs cleanup đạt;3793oldtrackedpaths giữ, nguồn/runtime không đổi.
- **Tái lập:**hai root readonly runs/5JSON trùng byte, creator metric report exact; tự kiểm không là review độc lập. Hai ảnh actual r170/Chromium chỉ technical visibility.
- **Lỗi harness:**hai readonly calls lỗi settings NameError sau cleanup; sửa report init và thêm selection readback assertion. Creator code/raw receipts giữ nguyên, không claim full creator rerun/selection assertion hồi tố.
- **Quan sát:**Arm.R raw quaternion adjacent dots âm ở segments0/6, tangents vẫn0; chưa cô lập nguyên nhân. Không flip/normalize/tune flags/re-export.
- **Artifact:**cách ly DRAFT NEEDS WORK trong shoot-glb-roundtrip-study; không fullKai/runtime/art acceptance,0human approvals/G1 mở.
- **Canvas:**chỉ append2file refs,3boards/128assets/205motionnodes; oldnodes/assets/jobs/index/edges/layout giữ; ST85 archive nguyên nội dung.
- **Kiểm tra:**895tests/78files,lint/build/original5GLBgate đạt; format/docs0cảnhbáo/native OhMyGame project-preview-canvas đạt. Không CI/gameplay playtest mới/human/art/G1 acceptance.
- **File chính:**QA88/Story88/GLB diagnostic/provenance/start/plan/CONTEXT/canonical/sourceindex/canvas/nhật ký.
- **Chặn/tiếp:**agent credit; provider login/credit/jobs NOT_VERIFIED, không generation/uncertain retry/mua gói. Predeclare sign-continuity counterfactual trên bản sao frozen b097c109…; review độc lập/full asset contract/hai phòng trước runtime.
## 2026-12-11: Lượt giờ · ST-22-87 clip mapping/export preflight

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `344e8e2`; Git sạch/fetch0:0, root-only trước phân công; PR18 DRAFT.
- **Mục tiêu:** chuẩn bị clipmap/exportGLB từ candidate86; thu hẹp về readonlypreflight khi Worker bịcreditblock.
- **OWR/chặn:** export_worker87 lỗi “Your workspace is out of credits. Ask your workspace owner to refill in order to continue.”; dir trống/khônghandoff. Khôngretry/thayagent/refill/purchase; independentreview NOT_VERIFIED.
- **Đã làm:** explicit11clipmaprows, selectedShoot→persistedDraftAction; originalShoot không chọn/không sửa,10mappingrows cho fullbundle tươnglai.
- **Preflight:**19proposedRNAoptions được kiểm type/enum bằng actualBlender4.3.2/exporter4.3.47; ACTIVE_ACTIONS/mergednameShoot chưaápdụng, newaction vẫnunassigned.
- **Kết quả:**2freshreadonlyruns/5JSONbyteexact;12action fingerprints/context/fakeuser/rawusers1/zeroRefs exact86;3751othertrackedfiles/sourcecandidate/glb nguyên.
- **Self-review:**rootASTboundary/sourcepreservation/staticcodechecks+tái lập; không gọi root làindependentreviewer, không artifact/export/parityapproval.
- **Lỗi harness:**StringProperty.is_array vàdynamicexport_format enumcallback; sửa metadatareadout trướcfreeze, khôngsource/action/frame/export mutation.
- **Chưa làm:**0export/SaveAs/pose/actionassignment; vertexcorrespondence,interpolation,roundtrip/fullKaiassetcontract/hai phòng chờ review/predeclare riêng.
- **Canvas:**append1QAfilenode,3boards/128assets/203motionnodes;oldnodes/assets/jobs/index/edges/layout/viewport nguyên.
- **Kiểm tra:**895tests/78files,lint/build/assets đạt; format/docs0warnings/nativeOhMyGameproject-preview-canvas đạt; không CI/newgameplayUIplaytest/human/art/G1.
- **File chính:**QA87/preflight/clipmap/settings/README/Story87/start/plan/CONTEXT/canonical/sourceindex/canvas/nhật ký; ST84archive nguyên nộidung.
- **Provider:**catalogcurl7/HTTP000,Tripo login/credit/jobs NOT_VERIFIED; khôngactivation/generation/uncertainjobretry/refill/purchase.
- **Tiếp:**reviewđộc lập mapping/options/correspondence trướcpredeclare mộtShootGLBnháp/roundtrip; candidate/model/art DRAFT,0humanapprovals,G1 mở.
## 2026-12-11: Lượt giờ · ST-22-86 persisted Shoot candidate

- **Nhánh/nền:** `feat/ohmygame-studio-integration`, `b80c65a`; Git sạch/fetch0:0, root-only trước phân công; PR18 DRAFT.
- **Mục tiêu:** Save As một .blend DRAFT riêng bằng policy84/85, fresh reopen/fixed-grid parity trước export.
- **OWR:** root; candidate_worker86 external-only; candidate_method86 method-only; fresh reviewer sau freeze, write sets tách.
- **Predeclare:** plan commit `57f8705`/method-only READY_WITH_REQUIREMENTS trước build; source GLB/blend và QA85/grid giữ nguyên.
- **Candidate:** original11actions nguyên + một action `Unit-K.Shoot.ZeroTangent.DRAFT` fakeuser, không assignment/NLAref; saved reference frame0/noactiveaction/NLAmuted.
- **Policy:** giữ nguyên8curves/64handles FREE, co/122others/metadata nguyên; không fitting/retime/normalize/GLBexport/runtime promotion.
- **Kết quả:** onecandidate SaveAs3.942.552bytes/SHA8dc90067…, freshreadonly135Bpy/45native states exact85/45rows/44clocks;12actions/source-minus-new inventory/fakeuser/metadata/45rollback exact; chưa export/art/G1.
- **Review/tái lập:** freshcandidate_reviewer86 PASS boundedsource-minus-new/7ownbackendprobes/180rawstreams;744numeric/5767exactchecks,17oneULP(max6,94e−18)reductions; parent5Worker+5ReviewerJSONbyteexact; finalfullcreateCLI vẫnNOT_VERIFIED; root không là independent reviewer thứhai.
- **Bảo toàn:** 3657othertrackedfiles gồm immutableplan; source/model/runtime cũ không đổi; candidate là bản sao DRAFT riêng.
- **Canvas:** chỉ append2file references(candidate+QA), không sửa oldnodes/assets/jobs/index/edges/layout/viewport.
- **Kiểm tra:**895tests/78files,lint/build/assets đạt; format/docs0warnings/nativeOhMyGameproject-preview-canvas đạt; không CI/art/human/G1 hoặc gameplay/UI playtest mới.
- **File chính:**QA86/Story86/candidatefolder/start/plan/CONTEXT/canonicaldoc/sourceindex/canvas/nhật ký; ST83archive nguyên nội dung.
- **Chặn:**catalogcurl7/HTTP000,Tripo login/credit/jobs NOT_VERIFIED; không activation/generation/uncertainjobretry/refill/purchase.
- **Tiếp:** Tiếp theo chốt clip mapping và export GLB nháp riêng, kiểm roundtrip/asset contract/hai phòng trước runtime.; candidate/model/art DRAFT,0human/artapprovals,G1 mở; export/hai phòng/assetcontract trước runtime.
## 2026-12-11: Lượt giờ · ST-22-85 fixed finite Shoot sweep

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `6db35ef`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** kiểm nguyên policy84 trên fixed Shoot samples/keys/segments trước candidate; không source repair/export.
- **Predeclare:** plan+grid commit `ba52b37` trước poserun, immutable; method-only review riêng, không runtime approval.
- **OWR:** root điều phối; shoot_sweep_worker85; shoot_sweep_method85 plan-only; fresh runtime reviewer sau freeze, write sets tách.
- **Grid:**47aliases/45logicalrequested rows,19phase+8keys+7midsegments+12near-key+control84; dedupF64requested only,44actualgroups đã readback; collision04/05 giữ logicalweight.
- **Policy/controls:** onecopy patchonce,8curves/64co/122others/original11actions giữ; B0/B1/B2 mỗirow reset, Nativefreshperrow/endpointclampcache; B2allcoords/Muzzle exactB0 bắtbuộc.
- **Kết quả:** max baseline40,157683mm→residual0,355298µm; maxrowRMS0,114898µm(row25), pooledRMS0,108300µm;45rollbackexact/control84exact.
- **Coverage/summary:** actualclocks/collisions/12sides phải ghi; maxrowRMS táchpooledRMS307440logicalpairs/effect, không timeintegral/independentclock estimate/fullcurveproof.
- **Reviewer:** freshshoot_sweep_runtime85 PASS hữuhạn: ownrawdecoder/all180streams,744numeric/5700exactchecks;17oneULP(max6,94e−18)reductiondifferences, ties/digests/controls exact;7ownbackendprobes; parent5reviewreportsbyteexact.
- **Parent:** 5stableJSONbyteexact, cảhai backendexit0; không tính root là reviewer độc lập thứ hai.
- **Bảo toàn:**3577othertrackedfiles gồm plan+grid; tám docs/canvas paths được phép cập nhật, nguồn/model/animation/VFX/runtime nguyên.
- **Canvas:** chỉ append một QAfile,3boards/128assets/200motionnodes, oldnodes/assets/edges/layout/index/jobs nguyên.
- **Kiểm tra:**895tests/78files,lint/format/build/assets đạt; docs0cảnhbáo/native OhMyGameproject-preview-canvas đạt, không CI/art/human/G1 hoặc gameplay/UI playtest mới.
- **File chính:**QA85/Story85/start/plan/CONTEXT/canonicaldoc/sourceindex/canvas/nhật ký; ST82 archive nguyên nội dung.
- **Chặn/tiếp:**catalogcurl7/HTTP000,Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase/uncertainjobretry. Tiếp theo Save As một candidate .blend DRAFT riêng với policy đã giữ nguyên, rồi reopen và kiểm parity trên fixed grid trước export; nguồn gốc giữ nguyên, asset gate/hai phòng trước runtime.; diagnostic/art DRAFT,G1 mở,candidate qua assetgate/hai phòng.
## 2026-12-11: Lượt giờ · ST-22-84 zero-tangent handle counterfactual

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `3a28185`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** thử source-zero-tangent handle policy tại một matched timestamp Shoot5/34 sau83, không sửa source/export.
- **Predeclare:** [plan84](qa/ST-22-84/plan.md) commit `9db491f` trước poserun; method-only review/static preflight riêng, không runtime approval.
- **OWR:** root điều phối; tangent_worker84 triển khai scratch; tangent_method_reviewer84 plan-only; fresh runtime reviewer sau freeze, write sets tách.
- **Static:** 64keyvalues/64frames packedF32 exact, tám curves/mỗi8keys, signs toàn+1;32source4Dtangents đều0, không normalize derivative hoặc fit pose.
- **Can thiệp:** chỉ copied action trong bộ nhớ,8curves/64keys handles FREE theo saved-frame thirds/sourceΔt; co/122othercurves/originalaction nguyên, B0/B1/B2 cùngclock, cleanup/remove ownedcopy.
- **Kết quả:** max vertex40,157683mm→0,279963µm; RMS5,198420mm→0,107796µm; Muzzle residual0,214883µm, B2rollback exact, source-specific onecase chưafullcurve/repair.
- **Controls:** native/B0 fullcoordinate digests/Muzzle exact82, B2 rollback exactB0; source/model/weights/triangles/tool pins; actualF32handles/u_source/u_Bpy giữ.
- **Reviewer:** fresh bounded-runtime PASS, ownallmetrics/digests/selectedcoords/Muzzle/controls exact,177criticalfiles giữ; parent3coreJSON exact/preservation JSONequal(keyorderbyteskhác).
- **Parent:** hai subprocess exit0; report/native/bpy/pins/preservation nguyên byte; không tính parent là reviewer độc lập thứ hai.
- **Bảo toàn:** 3515 other tracked files gồm plan84; tám docs/canvas paths được phép cập nhật, source/model/animation/VFX/runtime nguyên.
- **Canvas:** chỉ append một QA file,3boards/128assets/199motionnodes; oldnodes/assets/edges/layout/index/jobs giữ.
- **Kiểm tra:**895tests/78files,lint/format/build/assets đạt; docs0cảnh báo/native OhMyGame đạt; không CI/art/human/G1 hoặc gameplay/UI playtest mới.
- **File chính:**QA84/Story84/start/plan/CONTEXT/canonicaldoc/sourceindex/canvas/nhật ký; ST81 archive nguyên nội dung.
- **Chặn/tiếp:**catalogcurl7/HTTP000,Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase/uncertainjobretry. fixed Shoot sample/key/segment validation trước Save As candidate; diagnostic/art DRAFT,G1 mở,candidate qua hợp đồng/hai phòng.
## 2026-12-11: Lượt giờ · ST-22-83 joint affine diagnostic

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `938ae68`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** khoanh vùng sai khác theo joint tại một matched timestamp Shoot5/34 sau clock82; chưa sửa curve/export.
- **Predeclare:** [plan83](qa/ST-22-83/plan.md) commit `d5a8477` trước posed measurement; static method review có trước chạy, không runtime approval.
- **OWR:** root điều phối; joint_worker83 triển khai scratch; joint_method_reviewer83 plan-only; fresh runtime reviewer sau freeze, write sets riêng.
- **Phương pháp:** default-reference-normalized AFFINE; fixedK từ native default/Bpy edit-rest, virtual parent cho Pelvis; raw TRS khác basis ghi riêng, không angle/TRS parity.
- **Reference:** default hierarchy không exact inverse-bind; K có scale/shear/translation. Static reconstruction bằng0 do công thức, không chứng minh parity.
- **Kết quả:** 13rows; local linear maxArm.R0,062873/kếForearm.R0,036964, world normalized-origin maxForearm.R10,934641mm; không mixedunit/angles/vertex/causeclaim.
- **Source clue:** current importer CUBICSPLINE bỏ tangent và tạo BEZIER/AUTO handles; pin/hash/call path, chỉ static behavior, chưa chứng minh nguyên nhân hoặc original79pipeline.
- **Reviewer:** fresh runtime PASS finite-with-limits, all13rows + own native/Bpy4joints/reference+pose exact; lower nearzero rank roundoff ghi rõ, không blocker; parent3reviewJSON exact.
- **Parent:** hai subprocess exit0; report/native/bpy/pins/preservation nguyên byte; không tính root là reviewer độc lập thứ hai.
- **Bảo toàn:** 3458 other tracked files gồm plan83; tám docs/canvas paths được phép cập nhật, nguồn/model/GLB/blend/animation/VFX/runtime nguyên.
- **Canvas:** chỉ thêm một QA file, 3 boards/128 assets/198 motion nodes; old nodes/assets/edges/layout/index/jobs giữ.
- **Kiểm tra:** 895 tests/78 files, lint/format/build/assets đạt; docs0cảnh báo/native OhMyGame đạt; không CI/human/G1 claim hoặc gameplay/UI playtest mới.
- **File chính:** QA83/Story83/start/plan/CONTEXT/canonicaldoc/source index/canvas/nhật ký; ST80 archive nguyên nội dung.
- **Chặn/tiếp:** catalog curl7/HTTP000, Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase hoặc gửi lại uncertain jobs. thử tangent-handling counterfactual cho hai CUBIC channels trên scratch trước source repair/export; diagnostic/art DRAFT, G1 mở, candidate qua hợp đồng/hai phòng trước runtime.
## 2026-12-11: Lượt giờ · ST-22-82 native clock substitution

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `ca801ef`; Git sạch/fetch0:0, không agent cũ đang chạy; PR #18 DRAFT.
- **Mục tiêu:** kiểm riêng clock substitution tại witness Shoot 5/34 của ST81 trước sửa curve/export; không mở rộng grid hay đặt quality threshold.
- **Predeclare:** [plan82](qa/ST-22-82/plan.md) commit `2c1e477` trước implementation/measurement; giữ nguyên byte.
- **OWR:** root điều phối; `clock_worker82` đo scratch riêng; fresh reviewer sau freeze, không tính parent là reviewer độc lập thứ hai.
- **Đã làm/kết quả:** packet9file/30.584byte; requested/actual lệch1,169ns, native response max7,145nm, remaining40,157683mm; baseline mới khớp ST81, chưa cô lập nguyên nhân.
- **Bằng chứng:** fresh Bpy actual frame/fps, native hai clock, đủ 6832 ordinal vertices và Muzzle origin; baseline digests phải khớp ST81.
- **Phạm vi:** một native-clock counterfactual; chưa phân rã importer/curve/FP/backend hoặc tổng quát hóa full curve/clock error bound.
- **Reviewer:** fresh reviewer PASS, 6832×3 reductions/0ULP + own native10points/two clocks; 0 open findings; parent vendored audit.json nguyên byte.
- **Parent:** hai subprocess exit0; summary/pins/preservation nguyên byte trong cùng môi trường.
- **Bảo toàn:** 3413 old tracked files được ghim, gồm plan82; tám đường dẫn docs/canvas được phép cập nhật; nguồn model/GLB/blend/animation/VFX/runtime nguyên.
- **Canvas:** chỉ thêm một QA file node, 3 boards/128 assets/197 motion nodes; old nodes/edges/layout/index/jobs giữ.
- **Kiểm tra:** 895 tests/78 files, lint/format/build/assets đạt; docs0cảnh báo/native OhMyGame đạt. Không gameplay/UI thay đổi cần playtest mới, không khẳng định CI.
- **File chính:** QA82/Story82/start/plan/CONTEXT/canonicaldoc/source index/canvas/nhật ký; ST79 chuyển archive nguyên nội dung.
- **Chặn:** catalog local curl7/HTTP000; Tripo login/credit/jobs chưa xác minh. Không activation/generation/refill/purchase hoặc gửi lại uncertain jobs.
- **Tiếp:** đối chiếu local TRS theo joint/channel tại cùng timestamp trước sửa curve/export; diagnostic/model/art vẫn DRAFT, human/G1 chưa duyệt; candidate qua hợp đồng asset/hai phòng trước runtime.
## 2026-12-11: Lượt giờ · ST-22-81 diagnostic GLB/Blender hữu hạn

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `02d4b9e`; Git sạch/fetch trước triển khai, PR #18 DRAFT, không chạy chồng công việc cũ.
- **Mục tiêu:** đo chênh lệch posed vertices GLB native/Blender import trước authoring/export; không tự duyệt full curve/art/runtime.
- **Môi trường:** exec transport mất kết nối/timeout 45 s đã phục hồi; đọc lại Git sạch trước local writes. Trong outage chỉ đọc GitHub/làm plan, không remote API writes.
- **Predeclare:** ba file plan/review/record commit `a488c25` trước triển khai/đo; 11 clip × 19 phase = 209 mẫu, bảy nhóm làm rõ đã tích hợp.
- **OWR:** root điều phối; `sampling_plan_reviewer81` review plan; `import_diagnostic_worker81` triển khai; fresh `import_diagnostic_reviewer81` review sau freeze, write sets riêng.
- **Đã làm:** packet V2 37 file với sampler, metrics/witness/coverage/heatmap; 209/209 mẫu vertex và Muzzle origin hợp lệ, không sửa model/clip/VFX/runtime.
- **Mapping/clock:** explicit importer ordinals, all weights/triangle multisets, native LoopOnce/clamp và Bpy direct action/reset/NLA muted/depsgraph; không best fit/nearest-neighbor.
- **Kết quả:** max vertex distance 40,157676 mm tại Shoot 5/34, primitive 1/local 1776/global 3934; max Muzzle-origin distance 38,008824 mm. Chưa cô lập nguyên nhân hoặc có quality threshold.
- **Coverage/ảnh:** 31 exact-key rows; 282 STEP boundaries/145 adjacent vector changes ở sampler endpoint, chưa kiểm hai phía đầy đủ. Heatmap thực mở, nhãn 0.000 có thể là số dương nhỏ.
- **Lỗi đã sửa:** LOW-01 số dòng chỉ dẫn importer; V2 tìm exact source statement, bốn core reports và PNG nguyên byte; reviewer kiểm đóng lỗi, không sửa sampling/metrics.
- **Review/tái lập:** fresh review PASS tính đúng phép đo hữu hạn, 209 rows + 5 backend rows/49 vertex pairs/actual PNG, 0 lỗi mở; vendored audit khớp 10 JSON; root tái lập V2 khớp bốn core reports, không tính root là reviewer thứ hai hay human approval.
- **Bảo toàn:** 756 old files/6 Git roots gồm ba predeclared files; source79/QA80 nguyên. Canvas chỉ append một plot + hai file nodes, 3 boards/128 assets/196 motion nodes.
- **Kiểm tra:** 895 tests/78 files, lint/format/build/assets/docs 0 cảnh báo/native OhMyGame đạt; nguồn/runtime/G1 giữ, không khẳng định CI.
- **File chính:** diagnostic packet/QA81/Story81/start/plan/CONTEXT/canvas/nhật ký; chuyển mục ST78 sang archive nguyên nội dung.
- **Chặn/tiếp:** catalog curl7/HTTP000, Tripo login/credit/jobs chưa xác minh; không activation/generation/refill/purchase. Cô lập nguyên nhân tại Shoot 5/34 trước sửa curve/export; art/tay/tỉ lệ/full curve/contact/PBR/roundtrip/runtime/human/G1 còn chờ, asset candidate qua hợp đồng/hai phòng.
## 2026-12-11: Lượt giờ · ST-22-80 review frozen DCC79

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `66b2a9c`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không agent/công việc cũ chạy chồng.
- **Mục tiêu:** hoàn tất independent review79 trước asset mới, không dùng partial18PASS/parentfallback làm OWR approval.
- **OWR:** giữ frozen Worker79; fresh `dcc79_fresh_reviewer80` review trong scratch riêng; root tích hợp/reproduce/docs/canvas/check/nhật ký.
- **Nguồn:**13file/2.852.698byte, SHA-list0a06…/blend92ab…/originalGLBc036…; nguyên cả source/QA79/story79 và nhãn blocked lịch sử.
- **Đã làm:** freshReviewer80 kết luận finite technical/evidence PASS:18CLIgroups/0needs-work, owncorroboration/audit0additivegroups, finalstamp/receipt/bundle20files; model/clip/VFX/runtime không đổi hoặc export/generate mới.
- **Phạm vi:** mesh/rig/helper/action/NLA/reference display/extras/clock/socket/sourcepins/guards/selected-action/reset và actual images, không fullcurve/neutral/art/PBR/roundtrip acceptance.
- **Số liệu giữ:**6832vertices/3626triangles/13bones/6materials/11actions130Fcurves; helperIcosphere42/80 không tính model;1,542µm coordinate residual là diagnostic,10µm bound chọn sau đo.
- **Ảnh:** Reviewer thực mở3PNG,1visualreceiptDRAFT; root mởfreshPNG; Workbench warnings/metadata variation được giữ, không GPU/pixel guarantee hoặc human acceptance.
- **Parent:** vendored2commands exit0,5stableJSON byte-identical; technicalreport chỉkhácPNGhash,RGBA khớp cặp; root không được tính reviewer độc lập thứ hai.
- **Bảo toàn:**705oldfiles/6Gitroots được ghim; canvas chỉ thêm QAfile, giữ127assets/oldnodes/layout/viewport/index/jobs; nguồn model/helper/clip/VFX/runtime nguyên.
- **Kiểm tra:** 895tests/78files,lint/format/build/assets/docs0cảnhbáo/nativeproject-preview-canvas đạt;0human/art approvals,G1 mở, không khẳng định CI.
- **File chính:** QA/ST-22-80, Story80/start/plan/CONTEXT/canonicaldoc/index/canvasQA; chuyển mục ST77 sang lưu trữ nguyên nội dung.
- **Chặn:**catalog localcurl7/HTTP000;Tripo login/credit/job mới NOT VERIFIED; không activation retry/generation/balance/refill/purchase. Priorcreditblocked79 là lịch sử, fresh80 đã hoàn tất finite review.
- **Tiếp theo:** họa sĩ chốt tay/tỉ lệ; fullcurve/event/PBR/neutral/roundtrip còn kiểm riêng; model/motion/VFX/PR DRAFT,assetgate/hai phòng trước mọi runtime candidate,art/human/G1 chưa duyệt.
## 2026-12-11: Lượt giờ · ST-22-79 bàn giao DCC Unit-K

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `56b204c`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không agent/công việc cũ chạy chồng.
- **Mục tiêu:** source GLB11clip thiếu bản Blender tương ứng để tiếp tục chỉnh; tạo imported editable DRAFT, không khôi phục authoring history/control rig gốc.
- **OWR:** `dcc_worker79` dựng scratch; fresh studio_qa sau freeze; root tích hợp/tái lập/canvas/docs/check; write sets tách.
- **Đã làm:** gói13file/2,85MB với .blend editable,3script/inventory/sourcepins/2PNG/manifest; chưa xuất GLB production hoặc thay asset/runtime.
- **Import:** Blender4.3.2/importer4.3.47; source1mesh/6primitives→1modelmesh6832vertices/3626triangles,13bones/6materials; custom-shape Icosphere tách khỏi model count.
- **Action:**11clip map tên action/NLA rõ,130Fcurves/action khác39GLTFchannels; CUBICSPLINE/linear quaternion qua importer không được gọi lossless.
- **Display:** reference/rest display không active action và NLA muted; không rest-apply/repair, không tự neutral/Tpose/bind pose hoặc art approval.
- **Ảnh / reopen:** root mở2PNG nguồn+freshfallback,6832/6832front và624/624handband trong khung; inspector khớp1report nguyên byte; DCC render không thay nghiệm thu trong game/asset gate.
- **Reviewer:** fresh agent hết workspace credit sau partial18automatedgroups; independent review NOT VERIFIED. Parent serial fallback18PASS,4stableJSON exact; không OWR/human approval.
- **Bảo toàn:**642oldfiles/6roots ghim; model/source78/helper/clip/VFX/runtime/build config nguyên, canvas chỉ append; không job/provider generation mới.
- **Kiểm tra:**895tests/78files,lint/format/build/assets đạt;docs0 cảnh báo/native project-preview-canvas đạt;0human/art approvals,G1 mở.
- **File chính:** `dcc-review-handoff/`, QA/ST-22-79, Story79/start/plan/CONTEXT/canvas; chuyển mục ST76 sang lưu trữ nguyên nội dung.
- **Chặn:**agent credit hết (không refill), catalog local curl7/HTTP000; Tripo login/credit/job mới NOT VERIFIED, không activation retry/balance/refill/purchase. Model/motion/VFX/PR vẫn DRAFT.
- **Tiếp theo:** ưu tiên fresh independent review frozen79 khi credit sẵn, rồi họa sĩ chốt tay/tỉ lệ; nếu xuất ứng viên mới vẫn cần taskID/hash/hợp đồng asset/hai phòng trước runtime; full curve parity/art/contact/profile/performance/human/G1 chưa duyệt.
## 2026-12-11: Lượt giờ · ST-22-78 Idle@0 và cận tay trái

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `bad781e`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không công việc cũ chạy chồng.
- **Mục tiêu:** bổ sung ảnh cho ART77-06/07; Idle tại 0 s không tự là neutral/T-pose/bind pose hoặc duyệt art.
- **OWR:** `idle_hand_worker78` triển khai scratch; fresh `idle_hand_reviewer78` kiểm sau freeze; root tích hợp/tái lập/canvas/docs/check, write sets tách.
- **Đã làm:** gói 17 file/6 PNG gốc: 4 góc toàn thân và 2 góc cận cẳng/bàn tay trái; 2 follow-up mới chờ người review, findings77 giữ nguyên.
- **Capture:** clone từ GLB gốc, một owned rig/mixer/action native Idle@0, weight1; không wall-time advance/overlay/FX hoặc sửa/export model/material/clip.
- **Framing:** 6.832 vertices toàn thân; Forearm.L weight>0,5 có842 vertices, dải thấp45%Y có624 vertices; heuristic lấy khung, không phân đoạn ngón/occlusion proof.
- **Worker / parent:**7 nhóm self/guard/manifest; parent tái chạy9 outputs byte-identical cùng môi trường,0errors/externals; đã mở cả6ảnh.
- **Reviewer:** 9 kỹ thuật PASS/0 product defects trong phạm vi; 3 nhóm quan sát DRAFT/12ảnh mở; parent khớp6JSON+3PNG, không human approval.
- **Quan sát:** cổ tay sáng/khối tay tối/các khối ngón rõ hơn nhưng còn bóng/che khuất; tỉ lệ, cấu tạo tay, palette và art acceptance chưa xác minh.
- **Bảo toàn:**582 file cũ/6 roots được ghim; source77/76/model/helper/clip/VFX/runtime/build config giữ; canvas chỉ thêm3media+3file,3boards/125assets/187nodes.
- **Kiểm tra:**895 tests/78 files,lint/format/build/assets đạt; docs0 cảnh báo/native project-preview-canvas đạt. Không có human/art approvals, G1 mở.
- **File chính:** `idle-hand-review/`, QA/ST-22-78, Story78/start/plan/CONTEXT/canvas; chuyển mục ST75 sang lưu trữ nguyên nội dung.
- **Chặn:**agent credit hết (không refill), catalog local curl7/HTTP000; Tripo login/credit/job mới NOT VERIFIED; không activation retry/job/balance/purchase. Model/motion/VFX/packet/PR DRAFT.
- **Tiếp theo:** người review dùng concept và ảnh mới chốt tạo hình; nếu cần pose trung tính phải định nghĩa/xác minh riêng, rồi assetgate và hai phòng trước runtime; chưa art/profile/performance/human/G1 acceptance.

## 2026-12-11: Lượt giờ · ST-22-77 gói ghi nhận tạo hình

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `ff92f52`, PR #18 DRAFT; Git sạch/fetch0:0, không công việc/agent cũ chạy chồng.
- **Mục tiêu:** dùng góc76 để thu ghi nhận tạo hình theo concept, chưa sửa/tạo model hoặc tự duyệt art/profile.
- **OWR:** `art_packet_worker77` capture/inventory/findings; fresh `art_packet_reviewer77` thách thức từng ID; root tích hợp/tái lập/canvas/check/nhật ký, scratch writes tách.
- **Đã làm:** gói16file/6PNG nguyên bản,8ghi nhận AI có ref/hash/vùng/quan sát/câu hỏi/giới hạn/action;6DRAFT+2NOTVERIFIED(hand/neutralproportions),0human/art approvals.
- **Capture:** source76 giữ nguyên,PC1280×800/frame0/Runphase0,12/zoom1/guideẩn/FXchưaphát; hai variant cùng pose, không là neutralpose hoặc so bridge motion/aim.
- **Inventory:**1rawmesh/6primitives→6SkinnedMeshes,6.832vertices/3.626triangles,13joints;11clips chứa7runtime names,6materials/0textures-images; rawForearm.R→loadedForearmR, không assetgate/art proof.
- **Worker:**6self-checkgroups/4guards,2freshcaptures khớp8outputs; Parent chạy vendoredcapturer khớp8report/inventory/PNG bytes,0errors/externals.
- **Reviewer:** 9evidencePASS(8kỹ thuật+1visual/challenge8ID),0NEEDS WORK sauS3linkfix/2scope ngoàiNOTVERIFIED;47filepins+1Gitblob,3freshPNG/pose/clock/observer76 khớp; Parent tái lập4technicaloutputs byte-identical,0art approvals.
- **Ảnh:** root mở5conceptrefs/6PNG và đọc8mục; mũ/visor/vai/pháo/màu/lưng là quan sát, bàn tay/tỉ lệ trung tính chưa đủ chứng cứ; mọi artAcceptance NOT VERIFIED.
- **Lỗi sửa:** root handoff đếm thiếu cấp link QA77; Reviewer bắtS3, Worker sửa4→5 ../ và README/DELIV/SHA; findings/ảnh/scripts không đổi, giữ backup/fixhistory.
- **Kiểm tra:**895test/78file,lint/format/build/assets đạt;docs0cảnhbáo/nativeproject-preview-canvas đạt;519oldfiles/6roots ghim, nguồn/model/clip/VFX/runtime nguyên.
- **File chính:** `art-review-packet/`, QA/ST-22-77, Story77/start/plan/CONTEXT/canvas; chuyển mục ST74 sang lưu trữ nguyên byte.
- **Chặn:**catalogcụcbộcurl7;Tripo login/credit/job mới NOTVERIFIED; không activationretry/job/balance/purchase. Model/motion/VFX/packet/PR DRAFT,G1 mở.
- **Tiếp theo:** người review chốt câu hỏi tạo hình, bổ sung cận tay/pose trung tính khi cần; giữ assetgate/hai phòng trước runtime và chưa human/performance/G1 acceptance.

## 2026-12-11: Lượt giờ · ST-22-76 góc kiểm Unit-K

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `79582ab`, PR #18 DRAFT; đầu phiên Git sạch/fetch0:0, không agent/công việc cũ chạy chồng.
- **Mục tiêu:** camera toàn thân75 khó xem chi tiết; thêm góc kiểm mũ/pháo trong bản riêng, không chỉnh asset hoặc chọn profile.
- **OWR:** `inspection_worker76` triển khai scratch; fresh `inspection_reviewer76` kiểm độc lập; root build/capture/integrate/canvas/check, write sets tách.
- **Đã làm:** gói9file, staticZIP9file;7preset và zoom0,75–1,50× đồng bộ, resetview; JSON nháp gắn góc/zoom/anchor/camera với frame/scenario/source hashes.
- **Framing:** fixed source control70 frame0/Runphase0,12,6skinnedmeshes/6.832vertices; Helmet/ForearmRweight>0,5; không auto-follow, detail crop/zoom crop khai báo.
- **Bảo toàn:** nguồn75/helper/model/clip/VFX/cue/game/buildconfig giữ;2activeownedrigs/4mixers, source/templates/renderers/guides vẫn giữ, không GPU/GC/performance claim.
- **Worker:**13 nhóm self-check;158manualrows exactfrozen74,21view×zoom camera-only,4góc mới×3frames×2panel fullbodyfrustum ởzoom1;3ảnh mở/0errors.
- **Reviewer:** 18PASS(17kỹ thuật+1quan sát ảnh)/0NEEDS WORK/2scope ngoài NOTVERIFIED;39pins/21filebundle. Tái dựng GLB/projection độc lập residual≤5,56e−16m,30cases exact; Parent tái lập runner:4report/pins/measurement/projection outputs khớp nguyên byte.
- **Ảnh:** root mở bản tích hợp PCmũ/pháo frame0 và Pixel7ngang giả lập góc sau frame13; thấy visor/vỏ/miệngnòng, có nhãn crop; không duyệt art.
- **Kiểm tra:**895test/78file,lint/format/build/assets đạt;docs0cảnhbáo,OhMyGame native project/preview/canvas đạt;440oldfiles/6roots được ghim.
- **Lỗi / quyết định:** không đổi defaultcamera75; giữ ánh sáng nguồn nên góc sau tối hơn. Frustum chỉ hữu hạn, không occlusion/contact/C1 proof.
- **File chính:** `bridge-inspection-room/`, QA/ST-22-76, Story76/start/plan/CONTEXT/canvas; chuyển mục ST73 sang lưu trữ nguyên byte.
- **Chặn:**catalogcurl7;Tripo login/credit/job mới NOT VERIFIED; khôngactivationretry/job/balance/purchase. Model/motion/VFX/công cụ/PR DRAFT,G1 mở.
- **Tiếp theo:** dùng góc mới thu nhận xét art/motion/aim của người review trước profile decision; chưa runtime/performance/máythật/human/G1 acceptance.

## 2026-12-11: Lượt giờ · ST-22-75 phòng đối chiếu Unit-K

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `32bfe1c`, PR #18 DRAFT; đầu phiên Git sạch, không công việc cũ chạy chồng.
- **Mục tiêu:** công cụ review riêng để người xem so art/motion/aim của bridge 0,12 / 0,08 s, chưa chọn profile hoặc đổi game.
- **OWR:** `review_room_worker75` triển khai scratch; fresh `review_room_reviewer75` kiểm độc lập; root build/capture/tích hợp/canvas, write sets tách.
- **Đã làm:** gói 8 file, build static/ZIP riêng; hai panel live cùng camera/timeline 30fps, 11 kịch bản, step/seek/restart/guide và JSON nháp cục bộ gắn nguồn/frame.
- **Nguồn:** cùng frozen helper70/observer71/model/VFX; builder kiểm 10 input pins, Three MIT; không fork helper hoặc tạo asset/job/provider.
- **Tài nguyên:** 2 active character rigs + 2 FX mixers = 4 mixer live; template/material tách panel, source/templates/renderer/guide giữ lại, không GPU/GC/performance claim.
- **Worker:** 19 nhóm self-check; 79 khung × 2 variant khớp frozen74; giữ phân biệt cùng tác giả và review độc lập.
- **Reviewer:** 13 nhóm PASS (12 kỹ thuật + 1 quan sát ảnh)/0 NEEDS WORK/2 scope ngoài NOT VERIFIED; 158 dòng exact, 25 lượt đổi/seek, 5 guard rejects, PC/touch/export và source isolation đạt hữu hạn. Parent tái lập runner: 2 report/pins khớp nguyên byte.
- **Ảnh:** root mở 3 ảnh toàn trang PC/cảm ứng giả lập; fresh Reviewer mở ảnh riêng; concept đúng là toàn thân + chi tiết, không phải bốn full-body views.
- **Lỗi sửa:** parent tìm HTTP404 tài nguyên phụ; thêm favicon inline, build/ảnh/ZIP lại; 0 console/page errors. Worker runner cũ chỉ thu pageerror, final2 bổ sung consoleerror.
- **Kiểm tra:** 895 test/78 file, lint/format/build/assets đạt; docs 0 cảnh báo, OhMyGame native project/preview/canvas đạt; 369 file cũ/6 runtime roots được ghim.
- **File chính:** `bridge-review-room/`, QA/ST-22-75, Story75, plan/CONTEXT/start, canvas thêm 3 ảnh + source/build/QA; chuyển mục ST72 sang lưu trữ nguyên byte.
- **Chặn / còn dở:** catalog curl7; login/credit/job Tripo mới NOT VERIFIED, không retry/generation/balance/purchase. Model/motion/VFX và PR còn DRAFT, G1 mở.
- **Tiếp theo:** dùng room thu ghi nhận art/motion/aim của người review trước profile decision; chưa art/contact/target/C1/runtime/performance/máy thật/human/G1 acceptance.

## 2026-12-11: Lượt giờ · Shorter bridge0,08 · candidate

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `20c163e`, PR #18 DRAFT; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** một candidatepredeclaredT.08 vscontrol70.12, exactconfigclone chỉđổiT; cùnghelper92/GLB/envelope/observer, khônghelperfork/profile/runtime decision.
- **OWR:** `short_bridge_worker74` triển khai/raw; fresh `short_bridge_reviewer74` audit; root Orchestrator render/plot/reproduce/integration; scratchwrites riêng/repo-readonly.
- **Raw:**10profiles×2/23receipts/19seams;76primary+4holdoutstencils mỗi variant,960poses/960metrics;7.784trace/322cues/3.841trajectories/5.346fixed-gridrates.
- **Gain:** rapid samplednativeangle30,194023→23,637725°;tip2mgap1,371627→1,080564m, khôngtarget/range/miss/hit.
- **Cost:** defaultsocket-rateproxy6,889352→10,704197m/s, shifted/recursive cũng tăng;ratefixed1/240không instantaneous/game speed/smoothnessbound.
- **Finite:** rapid.34gap h1/15360 2,0437e−5→2,3627e−5m/s;default/recursivefinest cũng tăng,finerholdoutnonmonotonic;khôngC1/winnerclaim.
- **Bảo toàn:** sampledcutjump0;pairedPelvis/feet/clocks exact;277oldfiles/6runtime roots nguyên,source/model/preview DRAFT.
- **Worker:**11files/cfg088…/CLI/raw/report/schema/SHA,50selfexecutions/8guards; parent2numericoutputs byte-identical.
- **Media:**81rows/74live mỗi variant PC/touch,11PNG/3MP4;control exactfrozen70candidate,body/native/FX/clocks pair exact,4owncuts0,12encodedchecks đạt.
- **Plot:**4panel/10series/680raw-IDrefs từretainedraw đã mở;parentretainedgzip/media/plot rerun khớp bytes; maxpairedsocketpathdeviation165,131mm(default).
- **Review:**28PASS(27reviewerassertions/visual+1sharedCLI),0NEEDS WORK;2scope ngoài reviewNOTVERIFIED;54pins/5portable runners, parent5reports byte-identical.
- **Giới hạn:** nativeGLBtinyweightresidual8,667e−8 giữwitness;guide6primitivesdisposechỉẩn/giữbuffers;sourceAGE khôngdispatchFX,khôngGPU/GC/art/contact/target/G1acceptance.
- **Kiểm tra:**895tests/78files,lint/format/build/assets;docs/native saucậpnhật;canvas113assets/163motionnodes append. [QA74](qa/ST-22-74/README.md).
- **Chặn / tiếp:** catalogcurl7/Tripo login-credit-jobs chưa xácminh,khôngactivationretry/generation/purchase. GiữcảhaiDRAFT,đánhgiáart/motion/aim trướcprofiledecision,khôngpromoteruntime/mergePR.

## 2026-12-11: Lượt giờ · Review độc lập native aim71/72

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `6e9060f`, PR #18 DRAFT; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** đóng phần review kỹ thuật còn thiếu của frozen71/72; không tạo motion/model hoặc sửa runtime.
- **OWR:** fresh `aim_frozen_reviewer73` studio_qa/context mới/repo-readonly; root Orchestrator reproduce/integration. Reviewer mới chạy được, không balance/refill/purchase.
- **Kết quả:**20PASS(18kiểm/quan sát riêng+2supplementalsharedCLI),0NEEDS WORK;2scope ngoài review NOT VERIFIED.
- **Raw71:**7.688rows/7.586live/22variant-profilegroups/322cues tính lại;188reachable/132superseded/2near-equal ties,0exactties, không dispatch.
- **Oracle riêng:** GLBbinary STEP/LINEAR/CUBICSPLINE/FK không dùng71cache/native66; native71matrixresidual≤8,667e−8, metricretained≤8,89e−16.
- **Witness:** mid/sample85/wall.30000000000000004/age5,55e−17/tinyweight normalization khác r170; giữ sai số, không rawGLBexactness/C1claim.
- **Observer:**9groups purity/deepcopy/currentcache/externalnonuniform/staleTRS/sourceimmutability/pause-reset-dispose đạt trên GLB/helper thật.
- **Preview72:**162rows/148live, renderedFloat32/marker/style/NDC/UI, exactfrozen70pose-FX-clockparity;11PNG/3H264MP4/12encodedcomparisons kiểm.
- **Live/visual:** Chromium8selectedframes+clickUI,0errors;2plots/keyPC-touch/decodedcompare/3freshcaptures đã mở; disposeẩn6debugprimitives nhưng giữ buffers/materials.
- **Repro:**25files/43inputpins/4portable runners copynguyênbytes; parent chạy lại4reports byte-identical, không phải reviewer thứ hai.
- **Kiểm tra:**895tests/78files, lint/format/build/assets; docs/native saucậpnhật; canvas109assets/158motionnodes chỉ appendQAfile. [QA73](qa/ST-22-73/README.md).
- **Bảo toàn:**227oldsource/evidencefiles/6runtime roots nguyên; captionsNOTVERIFIED/credit cũ giữ lịch sử, trạng thái review hiện tại ở73.
- **Chặn:** catalogcurl7/Tripo login-credit-jobs chưa xác minh; không activationretry/generation/purchase. Art/contact/target/profile/runtime/performance/human/G1 chưa nghiệm thu.
- **Tiếp theo:** đánh giá motion/aimtrade-off để chọn study độc lập tiếp theo; giữ model/motion/preview DRAFT, không promote runtime hoặc merge PR.

## 2026-12-11: Lượt giờ · Preview native guide3D · self-verified

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `cb18289`, PR #18 DRAFT; Git sạch/fetch0:0, không capture/agent cũ chạy chồng.
- **Mục tiêu:** phần preview nháp độc lập từ frozen71/67/70 trong lúc chờ review, không mở rộng motion/chọnprofile/runtime.
- **OWR:** chỉ parent live; lỗi credit71 chưa có bằng chứng refill, không retryagent/refill/balance. Parent serial fallback, fresh review71+72 **NOT VERIFIED**.
- **Đã làm:** model3D +cyanactual/ambernative +Y guides2m/bốnmarker, sidebar sourceAGE vsactualmanualFX; camera riêngreview.
- **Ngữ nghĩa:** normalizedworldforward, depthtestfalse overlay xuyên sàn;2m không range/target/miss/hit, không auto dispatch.
- **Capture:** mỗi variant79PCframes+2touchrows,74live×14nodes;11PNG/3H264MP4, compare1920×576; hai capture riêng/2mixers mỗi lượt.
- **Tự kiểm:**9groups/rawGLBtopology-TRS FK không gọi71oracle; matrices residual≤4,441e−16, metrics≤1,295e−15.
- **Rendered:** Float32lineendpoint residual≤1,064e−7m; marker≤7,772e−16m, guide/bodyNDC/UItext/button bounds đạt trong mẫu.
- **Bảo toàn:** actor/bone/FX/action/clock receipts khớp exactfrozen70;182oldfiles/6runtime roots giữ; guide không thêm rig/mixer.
- **Lifecycle:** pause giữ guide/pose, FXtiếp/hết hạn; retryreuse/globalclocks, dispose0helpermixers/guideẩn/nullDTO, không GPU/GCclaim.
- **Media:**8still/H264+4hstackhalfcomparisons đạt; parent mởpaused/touchcut/controlearly/postbridge/decodedcomparecut, nguyên ảnh cuối.
- **Repro:** audit từ retainedgzip/PNG/MP4 khớp auditJSON/compareMP4/comparePNG bytes; không drop/round rawrows.
- **Kiểm tra:**895tests/78files, lint/format/build/assets đạt; docs/native saucậpnhật; canvas109assets/157motionnodes append. [QA72](qa/ST-22-72/README.md).
- **Chặn:** catalogcurl7/Tripo login-credit-jobs chưa xácminh; không activationretry/generation/purchase. Source/model/preview DRAFT, G1/PRdraft mở.
- **Tiếp theo:** fresh independent audit71 source/raw/cue/plots và72 source/raw/encoded/visual; chưa chọnprofile hoặc promote runtime.
## 2026-12-11: Lượt giờ · Hướng nòng native / cue · self-verified

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `a44d327`, PR #18 DRAFT; Git sạch/fetch0:0 đầu lượt, gộp hourly trùng và không chạy chồng.
- **Mục tiêu:** diagnostic riêng trên frozen67/70; không sửa motion/GLB/runtime hoặc chọn game policy.
- **OWR bị chặn:** Worker báo workspace hết credit; chỉ recipe và Reviewer scaffold phục hồi, không completed review. Không retry/refill/mua credit.
- **Cách tiếp:** parent serial fallback triển khai/test/self-review; fresh independent review **NOT VERIFIED**.
- **Đã làm:** observer copied native masked FK cùng thời điểm, world Muzzle+Y chuẩn hóa sau transform; không rig/mixer mới trong observer.
- **Raw:**10profiles×2 +manualpause/FX riêng,7.688trace/322cue; giữ command before/after và double gần nhau, cue annotation không dispatch.
- **Kết quả:** rapid maxangle17,621945° pose67 vs30,194023° velocity70; sampled2m tipgap0,808799/1,371627m, không range/target/miss/hit.
- **Biên:** source aim→fire260rows/flashage777rows vàngoàicarry3.218live rows mỗi variant gap0; actualmanualFX167rows có thể trùng carry khác hướng lớn.
- **Sửa:** r170 worldmatrix dirtyflag không đủ làm freshness proof; observer dùng numeric TRS/local/world coherence, rejectdirty/staticchain.
- **Tự kiểm:**10coregroups/5repro-guardgroups;3outputs byte-identical qua2lượt vàretained; native66matrix comparator residual0.
- **Hình:**2PNG+SVG từ raw/12series lineage đã mở, appendnativecanvas106assets/153motionnodes; chưa render model/animatedguide mới.
- **Kiểm tra:**895tests/78files, lint/format/build/assets logs phục hồi trên cùng source; docs/native check sau cập nhật. [QA71](qa/ST-22-71/README.md).
- **Bảo toàn:**142frozenfiles/6runtime roots nguyên; source/manifest/SHA, Story/plan/CONTEXT/canvas vànhật ký cập nhật.
- **Chặn:** catalogcurl7; Tripo login/credit/jobs chưa xác minh; không publicMCPactivationretry/generation/balance/purchase. G1/PRdraft giữ.
- **Tiếp theo:** fresh independent audit frozen71 source/raw/cue/plots khi agent khả dụng; sau đó animatednativeguide và arc/aim trade-off trước chọnprofile/runtime.

## 2026-12-10: Lượt giờ · Velocity carry một rig · candidate

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `d61aacb`, PR #18 DRAFT; Git sạch/fetch0:0 đầu lượt, không tác vụ cũ chạy chồng.
- **Mục tiêu:** candidate riêng sau diagnostic69; giữ source67/69/GLB/runtime và G1 mở.
- **OWR:** Worker helper/config/25categories; Reviewer core/source/raw/media; parent reproduce/render/plot/canvas/integration.
- **Đã làm:** outgoing actualpose+authoredlocalomega từ4Float64samplers; integratedtaper3/quintic0,12s→currentnative, vẫn1character+1FXmixer, không historygrow.
- **Biên:** same-time/adaptive/tinyh/pausedShoot cómetadata; pausegiữauthoredrate, FXtiếp; cache/invalid/read/resetrefs/dispose/source kiểm.
- **Sửa:** review phát hiện nativecontinuation thay historicalleft ngay saucompletedbridge; helper92c0 dùngretainedlastbridge khi offsetâm lọtpreT, khôngthêmmixer/history.
- **Regression:** T/T+1e−8capturerate khớphistoricalleft trong~1e−11rad/s độc lập; trướcfixlệch~2,85e−5/1,91e−5rad/s, sourcecũ khôngđổi.
- **Số:**10profiles/19seams/4h mỗi variant,912pairedposes/metrics+131arcrows; rapid.34gap6,9411→2,0437e−5m/s, recursive.46→2,7994e−5.
- **Đánh đổi:** sampledarcmax145,577mmrapid/120,148mmrecursive; default không cải thiện; hholdout1/61440 nonmonotonic nên chưaC1/art/G1.
- **Repro:** Worker22core+3guards; parent4outputsbyte-identical saufix; controlmetricskhớpfrozen69, ghostcurrentresidual2,78e−17.
- **Media:** capturelạihelperfinal PC/Pixel7mỗivariant79frames/81rows; protected/nativeoutsidebridge/clockgap0,4owncutjump0, pauseFX/retry/dispose đạt;10PNG+3MP4+plot.
- **Review:**23corePASS; 6independentmediaPASS; source/matrix/skin6832/6216protected và finerholdout được kiểm, không performance claim.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native;3boards/104media; warningsVitecũ. [QA ST-22-70](qa/ST-22-70/README.md).
- **Bảo toàn:**91source/evidencefiles+6runtime/data/package roots nguyên; Story/kếhoạch/CONTEXT/canvas/stamp/SHA vànhật ký cập nhật.
- **Chặn / tiếp:** catalogcurl7, Tripo login/credit/jobs chưa xácminh; không activationretry/generation/purchase. Tiếp theo hướng nòng current/native/cue vàarc trade-off trước chọnprofile/runtime; PRdraft/G1mở.

## 2026-12-10: Lượt giờ · Đo vận tốc retrigger một rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `e618fd4`, PR #18 DRAFT; Git sạch/fetch0:0 trước lượt, không chạy chồng.
- **Mục tiêu:** chẩn đoán vận tốc trên frozen67 sau review68, chưa sửa motion hay tích hợp runtime.
- **OWR:** Worker source/recipe/raw; Reviewer audit độc lập; parent reproduce/plots/canvas/integration.
- **Đã đo:**10unpausedprofiles/23triggers/19seams/4h,76six-slotstencils,456pose+456metricrows; pause+FX fixture riêng.
- **Toán:** hai anchor riêng, second-order one-sided derivative; Muzzle/bodymarkers m/s, localArmR/ForearmR spatial-parent rad/s; không jump/h.
- **Kết quả:** cutjump0 trong mẫu nhưng rapid.34 finestgap6,941105953m/s, recursive.46 là5,002395276m/s; chưa C1/art/G1.
- **Default:** gap0,0750373→0,00795399→0,000511096→0,0000321615m/s; không nhận limiting mismatch hoặc C1 counterexample.
- **Nguồn:** nativeRun LEFT/RIGHT/DELTA vectors và key/wrap/fadeflags giữ; rapid.38 có inheritedRun cusp, không quy mọi gap cho carry.
- **Bảo toàn:**58source/evidence files và6runtime/data/package roots nguyên; protectedmarkerpositions max9,993e−16m, không fullskin/contactvelocityclaim.
- **Kiểm tra:** Worker12execution+8guard/repro; parent3outputs byte-identical,3plots mở/đối chiếu raw;895tests/78files, lint/format/build/docs/assets/native.
- **Review:** 17independentgroups PASS; allraw/formula/source/flags và3plots đối chiếu;114finestslot replays residual0.
- **Bàn giao:** diagnosticpackage10files, QA69/PNG+SVG/plotmanifest, Story/kếhoạch/CONTEXT/nhật ký/canvas3boards/101media/checksums.
- **Chặn:** catalogcurl7/connectionrefused, Tripo login/credit/jobs chưa xác minh; không activationretry/generation/balance/purchase.
- **Quyết định:** diagnostic execution PASS; model/motion DRAFT, PRdraft/G1mở; không chọn gameplaypolicy hoặc promote runtime.
- **Tiếp theo:** cân nhắc velocity carry riêng một rig cho early/recur witnesses; giữ sourcebaseline, đo gap và trade-off quỹ đạo trước tích hợp.

## 2026-12-10: Lượt giờ · Review độc lập frozen pose carry

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `afa36f2`, PR #18 DRAFT; Git sạch/fetch0:0 và không có tác vụ cũ chạy chồng.
- **Mục tiêu:** hoàn tất independent review còn thiếu của67; không tạo candidate hoặc bắt đầu velocity trước review.
- **OWR:** fresh `/root/carry_audit_reviewer` audit độc lập; parent Orchestrator reproduce/integration; không Worker implementation mới.
- **Core:**18groups/136poses với raw glTF quaternion/FK/skin oracle; cut0,704750986m control→0 candidate trong fixture cũ.
- **Bảo toàn:**6.216protectedvertices/feet đối chiếu nguồn trong mẫu;616armweightedvertices tách riêng, không contact/art claim.
- **Lifecycle:** dt0×50/recursive24/pause+FX/read/invalid/resetrefs/constructor/dispose/source audit đạt; không thấy defect helper trong phạm vi.
- **Media:**6groups/162pairedrows/148live×14nodes; protected/outsidebridge pairgap0; moviecut0,530338364m→0, fixture khác core.
- **Hình:** reviewer mở9PNG;3MP4×79frames/30fps,7PCstills và10hstackhalves đối chiếu encoded; không recapture/fullplayback/art review.
- **Oracle:** sửa giả định audit tạm một primitive/fade linear thành sáu primitive/quintic theo source; không sửa helper/tăng tolerance.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; parent reproduce18core/6media đạt. [QA ST-22-68](qa/ST-22-68/README.md).
- **Files:** review scripts/reports/manifest/SHA, Story/kế hoạch/CONTEXT/canvas/nhật ký; QA/source67 nguyên byte,3board/98media.
- **Quyết định:** review kỹ thuật hữu hạn PASS; model/motion DRAFT, PR vẫn draft; G1 mở, không promote runtime/model/gamepolicy.
- **Chặn:** catalogcurl7, Tripo login/credit/jobs chưa xác minh; không activationMCP retry/generation/balance/purchase; lỗi agentcredit67 là lịch sử.
- **Giới hạn:** chưa velocity/C1/C2/wholeC0/natural motion/aim/contact/art/runtime/deviceperformance/G1.
- **Tiếp theo:** đo vận tốc/quỹ đạo tại retrigger trên frozen67 bằng trace riêng; không suy kết quả nhiều rig ST59–61 sang một rig.
## 2026-12-10: Lượt giờ · Outgoing pose carry · self-verified

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `abd1798`, PR #18 DRAFT; gộp hourlytrùng, Git sạch/fetch0:0 trước67.
- **Chặn OWR:** Worker báo workspaceagent outofcredits; sau reconnect không phục hồiST67/reviewerartifact, không retryagent/mua credit.
- **Cách tiếp:** parent làm implementation/test/self-review tuần tự theo routerfallback; **independentreview NOT VERIFIED**, không OWRindependentPASS.
- **Đã làm:** fork66 nguyênnguồn, outgoing ArmR/ForearmRpose→currentnative quaquinticbridge0,12s khi interrupt; firstshot giữ66.
- **Cache:** restore native trước validcharupdate rồi capture native/applycarry; rejectinvalid trướcposemutation, tránh PropertyMixer skip-write feedback.
- **Core:**15selfgroups actualGLB: samplecut0,704750986m→0, dt0/recursive/pause/reset/invalid/source/dispose, một mẫu6216skinvertices gap0.
- **Browser:** mỗivariant79frames/81rows PC/Pixel7; moviecut0,530338364m→0 tạiwall0,9; pairedprotected/native ngoài bridge gap0 trong rows.
- **Lifecycle:** bridge/authoredpause, FXtiếp; resetreuse/globalclocks+basephase, disposeownedcache/parent; không GPU/GCclaim.
- **Hình:**2sourcevideo+compare1920×576, retainedstills vàrawbefore/aftercuts; parentmởkeyframes/comparecut, không continuous/artreview.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; cảnh báoVitecũ. [QA ST-22-67](qa/ST-22-67/README.md).
- **Bảo toàn:** GLB/source66/oldweight/runtime/data/scripts/tests/package giữ; không Tripo/model/rig/cadence/G1change.
- **Bàn giao:** helper/recipe/CLI, selfaudit/mediareports, OWRblocker, Story/kếhoạch/CONTEXT/canvas3boards/98media vànhậtký/stamp/SHA.
- **Chặn provider:** catalogcurl7, Tripo login/credit/jobs chưa xácminh; publicMCP khôngactivationretry sauST64appfail; khônggeneration/balance/purchase.
- **Giới hạn:** sampledposecontinuity, không velocity/C1/C2/wholeC0/naturalmotion/aim/contact/art/runtime/perf/G1acceptance.
- **Tiếp theo:** independent code/raw/media review khiagentkhảdụng, rồi đo velocity/đánhđổi trước quyết địnhmotion hoặc tíchhợp.

## 2026-12-10: Lượt giờ · Shoot tay phải trên một rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `15def95`, PR #18 DRAFT; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** Run thân/chân tiếp tục khi mask Shoot trên cùng character mixer, giữ source/runtime/G1.
- **OWR:** Worker helper/recipe/21actualGLBchecks; Reviewer nativequat/skin/resources/media; Orchestrator repro/render/canvas/integration.
- **Đã làm:**3derivedactions37/2/2tracks, bodyRunweight1 và haiArmR/ForearmR quaternion blend Run→Shoot;1character+1FXmixer.
- **Bảo toàn:** protectedbody/feet và6216skinvertices nativeRun gap0 trong mẫu;616armweightedvertices không thuộc claim này.
- **Giới hạn:** explicitretriggerweight1→0 có Muzzlejump0,704750986m ở Workerfixture; Reviewerfixturekhác0,618979009m, không gộpmax/C0/gamepolicy.
- **Lifecycle:** explicitShoot/Burst, pausegiữshot/baseclock/weight–FXtiếp; retryreuse/basephase0,12, disposeownedcache/parent; không GPU/GC claim.
- **Core:** Worker21/Reviewer23checks, source-track/slerp oracle riêng; parent21PASS/checks+numeric samples khớp, UUIDsignatures chỉwithinrun.
- **Preview:**79H264frames30fps/9stills,81receipts/74live×14bone/socketnodes; PC/Pixel7click/tap/Step1/30,0errors.
- **Lỗi/sửa:** beta−1,11e−15 gầnsourceend đượcclamp[0,1] ở66; oldhelper/age/clipgiữ, recapturefull. OracleFloat32→Float64 làsửaphépđo riêng.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; cảnh báo Viteconfig-native/bundle cũ. [QA ST-22-66](qa/ST-22-66/README.md).
- **Nguồn:**2GLB vàweighthelperST56ghimSHA, ST65/runtime/data/scripts/tests/package nguyên; không Tripo/model/rig mới.
- **Bàn giao:** helper/recipe/CLI, source/raw/encoded/sampledreview riêng; Story/CONTEXT/kếhoạch/nhậtký/canvas3boards/96media/stamp/checksum.
- **Chặn:** catalogcurl7, provider/login/credits/jobs mới chưa xácminh; không retryactivationMCP sauST64 appfail hoặc generation/balance/purchase.
- **Tiếp theo:** outgoingarm posecarry khiretrigger trên một rig; chưa retiming/p3/contact/aim/art/runtime/perf/G1.

## 2026-12-10: Lượt giờ · Cảnh thử Kai một rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `b029e51`, PR #18 DRAFT; Git sạch/fetch0:0, không tác vụ cũ chạy.
- **Mục tiêu:** native one-character-rig adapter trong cảnh riêng; giữ runtime/G1/asset contract.
- **OWR:** Worker helper/recipe/22checks; Reviewer native/raw/resources/media; Orchestrator repro/renderer/canvas/integration.
- **Đã làm:** một cloned character hierarchy/mixer +một fittedFX mixer, hai tổng;7native actions, explicit clip/burst/advance/reset/dispose.
- **Phân biệt:** full-body control, không retiming/overlay/taper ST55–63; burst nguồn0,200000003s khác runtimecue0,09s; không fire/cadence/gamepolicy.
- **Lifecycle:** pause giữ character clock/fade, FX tiếp tục; retry reuse/globalclocks giữ và Idle/cue reset; dispose uncache/detach owned refs.
- **Core:** Worker22/Reviewer21actualGLBchecks; nativechar+FX oracle,20reuse cycles, copied read/atomic/terminal/constructor fault proof.
- **Lỗi/sửa:** clone dependency trả object nguồn/parented có thể bị cleanup detach; kiểm ownership trướcassign đã sửa và có faultfixtures.
- **Bảo toàn:** runtime/data/scripts/tests/package và sourceGLB không đổi; sharedgeometry/material không dispose; không GPU/GC/perf claim.
- **Preview:**79H264frames30fps+8stills,81rawreceipts; PC/Pixel7 click/tap/explicitStep kiểm activeburst trong pause/retry/dispose,0errors.
- **Repro:** parent22PASS/checks+numeric samples khớp; wholeaudit khác UUIDsignature theo lượt, before/after từng lượt giữ nguyên.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native; cảnh báo Vite config-native/bundle cũ. [QA ST-22-65](qa/ST-22-65/README.md).
- **Bàn giao:** helper/recipe/CLI, Story/kế hoạch/CONTEXT/nhật ký, canvas3boards/94media, source/hash/stamp và independent review.
- **Chặn:** catalog curl7, provider/login/credit/job mới chưa xác minh; không retryMCP sau ST64 appfail, không generation/balance/purchase.
- **Tiếp theo:** mask Shoot trên một rig trong cảnh thử; model Tripo đúng concept/motion/contact/art, runtime/fullcontroller/perf/G1 còn chờ.
## 2026-12-10: Lượt giờ · Chẩn đoán runtime Kai

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `a67243e`, PR #18 DRAFT; Git sạch/fetch0:0, không chạy chồng.
- **Mục tiêu:** đối chiếu pause/retry/roomlinks với ST63 trước adapter một rig; giữ G1/asset contract.
- **OWR:** Worker snapshot/test; Reviewer runtime/raw/mapping/browser; Orchestrator smoke/OhMyGame/integration.
- **Đã làm:** plain-value `KaiActor.snapshot` → `view.kaiSnapshot` → `cv3d().kaiPose` chỉ debug=1, giữ debug qua roomlinks.
- **Bảo toàn:**33GLB/data/logic/input/bridge byte-identical; không tick/sample/matrix update trong getter, bridge OhMyGame không mở rộng.
- **Quan sát:** pause giữ authored clock/fade, flash/yaw tiếp tục; retry reset Idle/shot nhưng giữ mixer clock; link tạo document mới.
- **Kiểm độc lập:**5test GLB thật +16Reviewerchecks,1.000reads/copy writes/rawpose; chưa GPU/GC/dispose/BFcache claim.
- **Browser:**8/8 PC/Pixel7 ngang ×hai phòng×model/gray;4PC linkhops/newdocument;0JS/console/networkerrors.
- **Phạm vi flash:** browser cue đã tắt trước pause; activeflash decay được kiểm trong actualGLB tests/Node proof.
- **Lỗi/sửa:** harness chờ Idle sau ready để tránh đọc trước frame đầu; không đổi runtime behavior.
- **Kiểm tra:**895tests/78files, lint/format/build/docs/assets/native đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-64](qa/ST-22-64/README.md), Story/CONTEXT/kế hoạch/canvas; source/hash/stamp và review riêng.
- **Chặn:** publicMCP app could not start/canvas nativePASS; catalog không kết nối (curl7), provider/login/credit/task mới chưa xác minh; không generation/balance/purchase.
- **Tiếp theo:** adapter một rig trong cảnh thử riêng; tạo hình đúng concept/contact/motion, fullcontroller/runtimeperf/G1 còn chờ.

## 2026-12-04: Lượt giờ · Vòng đời cảnh review Kai

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `b44744a`, PR #18; Git sạch/fetch0:0, automation trùng gộp cùngST63; envrestart đã chờready và kiểm lại.
- **Mục tiêu:** cancel/reset/dispose owned review state, giữ source/model/runtime/G1.
- **OWR:** Worker session/CLI; Reviewer lifecycle/resource/raw/allrows; Reviewer media; Orchestrator repro/render/canvas/integration, scratch tách.
- **Đã làm:** frozen62/p3 episode +livebase55, FX saucaptures; monotonicclock, generationguard, strictcancel/firetie và terminaldispose rõ.
- **Core:**33Worker/36Reviewergroups,25fixtures/632trace+64fires;19protectedfiles/defaultTRS/tracks giữ hash.
- **Cleanup:** refthật733mixers/224mounts/509roots đã nghỉ cache0/detach/defaults; rapid13→cancel1→dispose0,20resetepochs cùng13active.
- **Failures:** stale/invalidatomic, hai firetiecallorders, Worker5faultpaths/Reviewer4postconstructionfaultfixtures; sharedgeometry/material không dispose, không GPU/GCclaim.
- **Hardcut:** maxfixtureMuzzlejump0,5646178998m defaultflash; rapidmovie0,5616348747m tại0,535s; chưa C0/naturaltransition/gamepolicy.
- **Preview:** một movie676frames/18stills,1.388panelreceipts/1.213livecharacterposes; cancel/reset/replay/dispose có raw/encoded/sampled review.
- **Lỗi/sửa:** renderer đầuFAIL dohaiThreeinstances; staticimport vàrecapture toàn bộ. Replayfirestillwall1,32 localfire+1ULP, không epsilon-bậtflash/exactclaim.
- **Tái lập/kiểm tra:** parent JSON/gzip/ledger/operations byte-exact,12guards;890test/77file, lint/format/build/docs/assets/native/publicMCP đạt, cảnh báoVitecũ.
- **Bàn giao:**[QA ST-22-63](qa/ST-22-63/README.md), Story/kế hoạch/CONTEXT/canvas ba board/92media;stamp/checksum, PR DRAFT.
- **Chặn:** catalog3D0/cloudsign_in_required; chưaTripo model/rig mới, khônggeneration/balance/credit/mua gói.
- **Tiếp theo:** đối chiếu pause/retry/chuyển phòng với lifecycle trước đườngtíchhợpmộtrig; fullcontroller/art/aim/contact/runtime/perf/G1 còn chờ.

## 2026-12-04: Lượt giờ · Đối chiếu Muzzle với native cùng thời điểm

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `57852e6`, PR #18; Git sạch/fetch0:0, không tác vụ cũ chạy chồng.
- **Mục tiêu:** làm rõ remaining arc/aim bằng guides, giữ motion/model/runtime/G1.
- **OWR:** Worker wrapper/CLI; Reviewer raw/allrows; Reviewer media; Orchestrator repro/render/canvas/integration, scratch tách.
- **Đã làm:** candidate frozen61 và native57 coordinator riêng; đo Muzzle world+Y, góc atan2, socket/2mtip separation; reference không oldC0/target.
- **Dữ liệu:**59Worker/57Reviewerchecks,52profiles/19.276trace+112ledger;80effectivefire/3.320flash/100activeaim eventrows kiểm raw.
- **Kết quả:** rapid p3 max22,880° vs constant35,962° so native; allprofile cùng59,927°/socket0,559159m/tip2,548689m tại commoncutB0,72.
- **Lỗi/sửa:** sửa làm tròn góc và tách actual/metric residual; arc vsoldC0 nhỏ hơn không tự là aimđạt; không claim p3 giảm mọimax. Guide2m không range/projectile/target/hit/miss.
- **Native:** ngoài ownbridge/activeaimfire/flash actual-native gap0 trong mẫu; bridge0,12 trướcaim0,13/fire0,18, chưa nghiệm thu hướng tới enemy.
- **Preview:** hai movie1.054frames/41stills,2.190panelposes/7.626states; mọi field motion/feet/FX cũ khớp61, guidesgeometry/encoded/sampledvisual đạt.
- **Precision:** raw position≤9,603e−13m/direction≤3,907e−13; Float32line quantization≤0,132µm tách riêng, guideamber trùngđècyan/tipcóthểsauHUD.
- **Bảo toàn/tái lập:**17protectedfiles/defaultTRS/tracks/năm runtimeGLB giữ hash; parent JSON/gzip/ledger byte-exact,12reproguards đạt.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-62](qa/ST-22-62/README.md), Story/kế hoạch/CONTEXT/canvas ba board/87media, stamp/checksum; PR DRAFT.
- **Chặn:** catalog3D0/cloudsign_in_required; chưa Tripo model/rig mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** rà full-state cancellation/reset và chuẩn bị quyết định motion; art/targetaim/contact/runtime/perf/G1 còn chờ.

## 2026-12-04: Lượt giờ · Giảm rapid Shoot arc bằng prediction taper

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `fc3cea0`, PR #18; Git sạch/fetch0:0; tiếp đúng task đang chạy, không chạy chồng automation.
- **Mục tiêu:** giảm arc rapid ST60, giữ owncut/body/nativeaimfire; source/GLB/runtime/G1 giữ nguyên.
- **OWR:** Worker adapter/CLI; Reviewer core/raw/allrows/integrity; Reviewer media; Orchestrator repro/render/canvas/integration; scratch tách.
- **Đã làm:** tích phân predictionrate(1-u)^p cho p1/p3, bridge0,12s; p3 timecap0,03s, recursive rawq/omega riêng, frozen controls delegate60.
- **Core:**327checks/52profiles/92seams; toàn7.728pose+7.728metric(actual/base)+112ledger đối chiếu; protected/cut/selectedskin/feet/nativegap0 trong mẫu.
- **Kết quả:** raw dense17.836samples, max deviation vsoldC0 345,121→170,308mm (~50,65%); còn192,716mm vsconstant, chưa art/arc acceptance.
- **Velocity:** p3 default2,719e−5m/s, rapidB1,713e−5/C1,352e−5 tại h1/15360; không tốt hơn constant mọi cut/h, chưa universalC1/C2.
- **Precision:** raw joint/socket81,205nm/matrix1,185e−7; aggregatearc residual≤1,209e−13m; actualselectedskin proof tách riêng. **Lỗi/sửa:** giới hạn2,719e−5 chỉ default/rapid hnhỏnhất, đã ghi rõ scope.
- **Preview/VFX:** hai movie mới1.054frames/41stills,2.190panelposes/7.626actorstates; raw/socket/encoded/sampled review; currentactorFX và suppression giữ nguyên.
- **Bảo toàn:** source/defaultTRS/tracks/frozenhelpers/năm runtimeGLB giữ hash; parent byte-exact/12reproguards đạt. Taper thay acceleration, không actualpostblendrate claim.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-61](qa/ST-22-61/README.md), Story/kế hoạch/CONTEXT/canvas ba board/82media; stamp/checksum, PR DRAFT.
- **Chặn:** catalog3D0/cloudsign_in_required; chưa Tripo model/rig mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** kiểm remaining arc/aim trong context trước chọn motion/window/policy; contact/fullstate/perf/mỹ thuật/runtime/G1 còn chờ.

## 2026-12-04: Lượt giờ · Candidate giữ pose và vận tốc góc Shoot

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `7fdb1e3`, PR #18; Git sạch, không agent chạy lúc đầu; fetch origin không lệch.
- **Mục tiêu:** giảm finite velocity mismatch tại cut, giữ body/base/native aim/fire; không đưa vào runtime/G1.
- **OWR:** Worker adapter/CLI/guard, Reviewer raw/core/all rows/integrity, Reviewer media, Orchestrator reproduction/render/canvas/integration; scratch tách.
- **Đã làm:** reuse frozen58 topology/controls và57/56/55/math59; recursive raw pose+omega từ left stencil, adaptive h≤outgoingAge/4, prediction Exp(omega*age) rồi quintic sang native.
- **Core:**288kiểm/55profile/90seam;7.560pose+7.560metric (actual/base),116ledger đối chiếu; cutskin/Muzzle/protected6216/11joint/selected600feet/nativeaimfire0 trong mẫu.
- **Velocity:** default2,735612e−5m/s vsold0,3073; rapidB6,634054e−6/C1,931988e−5 vsold8,2899/1,7352 ở h1/15360; không general C1.
- **Precision:** raw dense joint/socket81,205nm/matrix1,185e−7; finite velocity residual3,874e−11m/s/angular3,617e−11rad/s, khác remaining gap.
- **Đánh đổi:** raw integrity18.809mẫu xác nhận rapid arc lệch oldcontrol345,121mm tạiC/t0,35s; hypotheticalprediction1,73658rad/minunitdot0,912767, chưa art/contact acceptance.
- **VFX/preview:** hai movie mới1.054frame+39still,2.186panelposes/7.610actorstates; raw quaternion/socket/FX/encodedPTS/sampledvisual đạt, flash cũ vẫn tắt.
- **Bảo toàn/tái lập:** source/tracks/defaultTRS/helper cũ/năm GLB giữ hash; parent JSON/hai gzip/ledger byte-exact,12repro/guardchecks.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-60](qa/ST-22-60/README.md), Story/kế hoạch/CONTEXT/canvas ba board/77media; cóstamp/checksum, PR DRAFT.
- **Chặn:** catalog3D0/cloud cần đăng nhập; chưa model/rig Tripo mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** review/giảm rapid arc deviation trong context trước chọn window/policy; fullstate/contact/mỹ thuật/runtime/perf/G1 còn chờ.

## 2026-12-04: Lượt giờ · Đo vận tốc qua Shoot retrigger

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `d03ac1b`, PR #18; Git sạch, không agent chạy lúc đầu, fetch origin không lệch.
- **Mục tiêu:** phân biệt cut pose C0 và vận tốc trên nguyên ST58, không sửa motion/runtime/G1.
- **OWR:** Worker diagnostic/CLI/guard, Reviewer analytic/raw/all rows/plot, Orchestrator reproduction/plots/canvas/integration; scratch riêng.
- **Đã làm:** second-order stencil old/new anchor tách biệt, quaternion log trên bản sao normalize;7h từ1/240 đến1/15360s, marker m/s và local angular rad/s.
- **Dữ liệu:**34profile(24grid+10edge),51seam(32cut/19end);4.284pose+4.284metric rows gồm actual/base,72ledger; skip/boundary/key distance/hiddennominalflash minh bạch.
- **Review:**91kiểm độc lập đạt; toàn trace đối chiếu; raw position1,761e−15m, velocity3,628e−11m/s/angular2,657e−11rad/s, recorded recomputation0.
- **NEEDS WORK:** pose jump0 nhưng Muzzle velocity gap default0,307300m/s, rapidB8,289872/C1,735171m/s ở h nhỏ nhất; chưa giữ vận tốc/C1.
- **Phạm vi:** protected Pelvis/Foot marker position/velocity theo base0; không kiểm toàn skin velocity. Hard jump không chia h để gọi physical velocity.
- **Hình:**3biểu đồ PNG/SVG có input SHA/plot receipt/review ảnh thực; ST58 movie chỉ tham chiếu giữ hash, không fresh3D/rapidmovie.
- **Tái lập:** Worker42kiểm, parent JSON/hai gzip/ledger byte-exact,12repro/guard; source/default TRS/tracks/helper cũ/năm GLB giữ nguyên.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-59](qa/ST-22-59/README.md), Story/kế hoạch/CONTEXT/canvas ba board/72media; PR vẫn DRAFT.
- **Chặn:** catalog3D0/cloud cần đăng nhập; chưa model/rig Tripo mới, không generation/balance/credit/mua gói.
- **Tiếp theo:** thử nối mang pose và vận tốc outgoing, giữ body/base/aim/fire; full-state cancellation/contact/mỹ thuật/runtime/G1 còn chờ.

## 2026-12-04: Lượt giờ · Nối pose tay khi Shoot retrigger

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `09d8784`, PR #18; Git sạch, không có tác vụ chạy lúc đầu, fetch origin không lệch.
- **Mục tiêu:** giữ pose tại cut rồi sang live incoming, không thêm delay kiểu queue hoặc đổi game/G1.
- **OWR:** Worker adapter/CLI/guard, Reviewer core/raw trace, Reviewer media, Orchestrator reproduction/render/canvas/integration; write set scratch riêng.
- **Đã làm:** reuse frozen coordinator57/overlay56/clock55; chỉ hai local quaternion tay, snapshot outgoing đã carry cho bắn dồn, first/gap/end tie không carry.
- **Biên:** same-time bỏ zero interval, last stable ID; replacement-before-fire/ledger/seek/advance giữ nguyên. Bridge0,06/0,12s xong trước aim0,13/fire0,18s.
- **Review:** 126 kiểm/24profile, toàn9532Workerrows+48eventrows kiểm raw độc lập. C0 cut và native identity ở bridge end/aim/fire được đo riêng.
- **Số đo / precision:** candidate cut skin/Muzzle0; hard skin590,110mm/Muzzle559,159mm; protected body/feet0. Raw core joint/socket position81,205nm, CSV Muzzle vector0,496nm; sai số không là C1.
- **VFX:** flash cũ vẫn tắt tại request mới, dù snapshot pose còn đóng góp; chỉ active rig/currentMuzzle và mount mới được hiện.
- **Preview:** 548frame+19still×2, 1134panelpose/3402actorstate được kiểm math/encodedPTS/sampledvisual; có stamp/checksum.
- **Bảo toàn/tái lập:** parent audit/gzip/events byte-exact, verifier reproduction/guards đạt; source/helper cũ/năm GLB runtime giữ hash.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-58](qa/ST-22-58/README.md), Story/kế hoạch/CONTEXT/canvas ba board/69media; PR còn DRAFT.
- **Chặn:** catalog3D0/cloud cần đăng nhập; không generation/balance/credit/mua gói, chưa model/rig Tripo mới đúng concept.
- **Tiếp theo:** đo vận tốc tay tại seam và thử trong context; C0 không bảo đảm vận tốc/C1, mỹ thuật/contact/full-state cancellation/runtime/G1 còn chờ.

## 2026-12-04: Lượt giờ · Shoot retrigger và VFX theo active rig

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `8391027`, PR #18; Git sạch/không có tác vụ chạy lúc đầu, fetch origin không lệch.
- **Mục tiêu:** so restart/queue cho hai request Shoot trong Fall→Land; art review riêng, không mở gameplay phụ thuộc G1.
- **OWR:** Worker planner/adapter, Reviewer core/raw CSV, Reviewer media, Orchestrator reproduction/render/canvas/tích hợp; write set tách scratch.
- **Đã làm:** reuse frozen overlay/clock, clone một base+mỗi request từ defaults nguyên; global clocks, chỉ active rig/mount hiện.
- **Biên/event:** ID/time idempotence/conflict/tie, replacement-before-fire; ledger giữ suppressed, intervals(a,b], seek không dispatch/đổi advance cursor.
- **Core:**88kiểm/16profile;6.648pose riêng và7.064Workerrows+32eventrows kiểm raw độc lập;11joint/600feet theo base,6.216protectedskin tại16cut drift0.
- **Đánh đổi:** restart worst skinjump590,110mm/Muzzle559,159mm tại same-time cut; queuegap0 nhưng B default trễ0,400000024s. Chưa chọn weapon policy.
- **Precision:** raw core maxbone≈29,760nm/matrix≈1,185e−7, không nhầm với actualprotected-base0; CSV maxMuzzle≈0,441nm/foot≈1,624e−15m.
- **Preview:**692frame/11,533333s+19still×2;1.422panelpose/4.266actorstate/socket/FX và encodedPTS/sampledvisual kiểm độc lập; chưa continuous mỹ thuật/contact.
- **Bảo toàn/tái lập:** helper77a7265…24ef/recipe0a3e211…779a; sourceGLB/five runtime giữ hash; parent audit/gzip/events byte-exact,12repro/guardchecks.
- **Kiểm tra:**890test/77file, lint/format/build/docs/assets/native/publicMCP đạt; cảnh báo Vite config-loader/bundle cũ.
- **Bàn giao:**[QA ST-22-57](qa/ST-22-57/README.md), Story/kế hoạch/CONTEXT/canvas ba board/65media; có stamp/checksum. PR vẫn DRAFT.
- **Chặn:** catalog3D0/cloudsign-in-required; không generation/balance/mua gói, chưa model/rig Tripo mới đúng concept.
- **Tiếp theo:** thử nối pose tay hiện tại vào shot mới để giảm restartjump, giữ body/clock/event/VFX; full-state cancellation/contact/nhịp/G1 còn chờ.

## 2026-12-04: Lượt giờ · Shoot tay phải và VFX trên base đang chạy

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `25c1516`, PR #18; Git sạch/không có agent chạy lúc đầu. Lịch lặp đến trong review được gộp cùng task, không mở việc chồng.
- **Mục tiêu:** thử partial-body Shoot interrupt, giữ Fall→Land thân/chân và Muzzle socket; không hủy fullstate/runtime/G1.
- **OWR:** Worker helper/diagnostics; Reviewer core/raw data; Reviewer media; Orchestrator reproduction/render/canvas/tích hợp. Các gói review được đóng lại từ report thực khi lượt lịch ngắt agent.
- **Đã làm:** inject clock ST-22-55, split37trackbase và2rotationArmR/ForearmR; betaquinticin0,06/out0,08s, nguồn tiếp tục chạy sauoverlay.
- **Core:**108 kiểm đạt;36 profile gồm18masked, 11protectedjoint/6.216protectedskin/600footvertices giữ base drift0 trong mẫu seek.
- **Negative control:**fullbody15/18floorfail/worst−16,458405mm, protectedskin lệch tới382,865mm. Đây là diagnostic, không sửa lịch sử thành đạt.
- **Đối chiếu:**21.840 dòng Worker được rawweightedFK/skin kiểm độc lập; maxfootYerror1,256nm. Independentincremental9.564mẫu protectedskingap~1,60e−15m; Workercoveragekhác có nm endpointresidue.
- **Lỗi sửa:** exactglobalfire tại trigger0,54/age0,18 trước bị trừfloat thành0,17999999999999994; nay so globalwindowhalf-open, beta0 tại globalstart/end.
- **VFX:**dùng fit19fe…974f, cloneFit_MuzzleMount sauhelper, offset2mm/+YMuzzle; MuzzleBurst theo fireage, không projectile/damage/audio/controller.
- **Preview:**476frame/7,933333s/60fps+14still×2panel; cùng base/shotclocks. WitnessvideoR−6,012mm fullbody/+32,450mm masked khác globalgridworst. 980pose/event/socket, encoded/PTS và sampled visual đã review; rawformulafooterror18,542nm có ghi precision. Đã xem witness vàburstpeak.
- **Tái lập / kiểm:**parent audit/gzip/events byte-exact, guard/repro đạt;890test/77file/lint/format/build/docs-check/assets-check/native/publicMCP đạt; source/năm runtimeGLB nguyên vẹn.
- **Bàn giao:**[QA ST-22-56](qa/ST-22-56/README.md), Story/kế hoạch/CONTEXT/canvas ba board/61media. Helper/recipe/clock/events/VFX hashes và tracegzip giữ provenance.
- **Điểm chặn:**catalog3D refresh vẫn0; không generation/balance/mua gói, model Tripo mới đúng concept vẫn chờ provider. Đây chưa là nghiệm thu aim/contact/mỹ thuật/G1.
- **Tiếp theo:**duyệt pose/nhịp và repeated/retrigger/full-state cancellation trong context, trước khi chọn policy runtime.

## 2026-12-04: Lượt giờ · Retiming Land sau fade dài

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `f3eabd0`, PR #18; môi trường khởi động lại đã sẵn sàng, Git sạch/không có agent chạy lúc bắt đầu.
- **Mục tiêu:** xử lý tám ca dip/overlap plant bằng target clock riêng; không sửa source GLB/runtime/state machine/G1.
- **OWR:** Worker clock/diagnostics; Reviewer core/raw data; Reviewer media; Orchestrator reproduction/render/canvas/tích hợp.
- **Đã làm:** giữ fade/envelope/source Fall đang chạy; Land giới hạn clock tại fade end0,18s, rồi quintic catch-up0,12s về1×.
- **Đánh đổi:** fade0,36s giữ nguyên; plantasset0,3→elapsed0,51s, LandEND0,6→0,81s, trễ0,21s. Preset ngắn giữ pose chính xác.
- **Review:** 97 kiểm độc lập đạt;32 retimed qua bound sàn/giữ chân hữu hạn, tám baseline dài lỗi vẫn lưu. Đã đối chiếu mọi29.024 dòng CSV Worker.
- **Số đo:** postplant drift1,370681µm, minfoot~−0,218451µm, rootdrift0/segmentdelta0,323032µm; không nghiệm thu world contact/continuous extrema.
- **Causal nuance:** dip cũ có trước plant; coredenserworst−7,595254mm@.267188s, sampledvideowitness−7,593749mm@.266667s. Retiming trì hoãn tiếp cận, không chỉ dời nhãn event.
- **Clock/mixer:**448pose rawcalibration,13.152mẫu incremental gap~1,876e−15m,792shortposes skin gap0, clamp486mẫu/một event. Custom retiming không là nativewarpfalse tương đương.
- **Lỗi đã sửa:** metadata intervalscale baseline thiếu nay ghi1 khi t≥0/N-A pre-roll; tách interval/requested/effectiveTS/clamp getters. TraceWorker/core nénlossless với raw/gzipSHA.
- **Preview:**466frame/7,766667s/60fps+12still×2=956mixedpose khớp math/clock/event; PTS/encoded/sampled visual đạt, hai panel cùng source/fade/weights, offset0.
- **Tái lập / kiểm:** parent audit/gzip/events byte-exact, chín guard/repro đạt;890test/77file, lint/format/build/docs-check/assets-check/native/publicMCP đạt; source/năm runtimeGLB giữ nguyên.
- **Bàn giao / chặn:**[QA ST-22-55](qa/ST-22-55/README.md), Story/kế hoạch/CONTEXT/canvas ba board/57media. Catalog3D vẫn0; không generation/balance/mua gói, chưa có Tripo model mới đúng concept.
- **Tiếp theo:** duyệt latency/nhịp và interrupted transitions trong context trước runtime; contact/mỹ thuật/gameplay/G1 còn chờ.

## 2026-12-04: Lượt giờ · Blend Fall đang chạy sang Land

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `3deba57`, PR #18; repo sạch, không có agent đang chạy khi bắt đầu.
- **Mục tiêu:** kiểm moving-source transition và seam; không đổi GLB/runtime/state machine/G1.
- **OWR:** Worker helper/diagnostics; Reviewer core/raw weighted FK/CSV; Reviewer media; Orchestrator dựng lại/render/canvas/tích hợp.
- **Đã làm:** helper browser pure ESM, recipe đóng băng; Fall unpaused/Repeat và Land chạy/clamp, manual linear/quintic weights, không warp.
- **Dữ liệu:** 32 cấu hình/13.088 mẫu; reviewer đối chiếu mọi dòng CSV, 108 kiểm implementation đạt. Không diễn giải thành 32 transition được nghiệm thu.
- **Đạt hữu hạn:** 24 ca fade0,06/0,12/0,18s qua floor/giữ chân; postplant drift tối đa1,371µm.
- **NEEDS WORK:** tám fade0,36s còn source qua plant, dip sàn tới−7,594mm; loại khỏi nhóm preset ngắn, không ép floor/physics để đạt.
- **Seam:** defaultphase0,4/fade0,12/h1/1920 foot-marker secant gap start0,205123→0,000438m/s, end0,679109→0,007595m/s; không chứng minh world C1.
- **Đánh đổi:** peak envelope rate quintic1,875× linear, giữa fade có thể nhanh hơn; nativeFloat32/originalpose và source enable/clock saufade được phân biệt.
- **Đối chiếu:** native400mẫu/manualvisiblefootgap~11,2nm; seek/incremental12.352mẫu gap~1,876e−15m. Clamp getter nuance được ghi rõ.
- **Preview:** 392frame/6,533333s/60fps +12still×2panel =808mixedpose khớp math; PTS/encoded/sampled visual đạt cho preset mặc định, không có tám ca dài trong video.
- **Tái lập / kiểm:** parent audit/hai CSV byte-exact; chín case guard/repro đạt. 890test/77file, lint/format/build/docs-check/assets-check, native/publicMCP đạt; source/năm runtime GLB nguyên vẹn.
- **Bàn giao / chặn:** [QA ST-22-54](qa/ST-22-54/README.md), Story/kế hoạch/CONTEXT/canvas ba board/53media. Catalog3D rỗng, không generation/balance/mua gói; chưa có Tripo model mới đúng concept.
- **Tiếp theo:** duyệt nhịp preset ngắn, xử lý overlap plant và interrupted transitions trước runtime; contact/mỹ thuật/gameplay/G1 còn chờ.

## 2026-12-04: Lượt giờ · Pha giữ chân Land Kai nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `66a1fe2`, PR #18; repo sạch, không có agent đang chạy khi bắt đầu.
- **Mục tiêu:** chuyển recenter chân về trước event và giữ target sau event; không đổi source/runtime/G1.
- **OWR:** Worker author/verify/DCC; Reviewer core/mixer; Reviewer media; Orchestrator dựng lại/render/canvas/tích hợp.
- **Đã làm:** Land0,6s thay riêng trên bản sao 11 clip, plant0,3000000119s đúng knot64/129; foot target Idle cố định nửa sau, root identity, pelvis nhún25mm.
- **Bảo toàn:** mười raw animation khác, 536 accessor, BIN prefix569.596byte và static mesh/skin/hierarchy; Land cũ trên source và năm runtime GLB nguyên vẹn.
- **Review core:** 1.047 kiểm độc lập đạt; 1.390 pose dense +1.396 tinh chỉnh, postplant641pose/600đỉnh chân.
- **Số đo:** max foot vertex XYZ drift1,370681µm / ankle0,707726µm; minfoot−0,218461µm, segmentdelta0,323032µm, rootdrift0.
- **Điểm nối:** gap Fall0→Land0 0,031248µm / endIdle0=0; clamp386mẫu/một event; năm fade nguồn paused đạt phạm vi chẩn đoán, không nghiệm thu moving-source blend.
- **Đánh đổi:** netXZ vẫn94,671/212,881mm; Shin.L403,906°/s so329,696°/s cũ. OldLand không có plant event, so nửa cuối là cửa sổ mô tả khác thời lượng.
- **Preview:** 680frame/11,333333s/60fps +12still khớp FK/skinning độc lập; encoded timestamp và sampled visual đạt; offset0/không gravity/contact controller.
- **Tái lập:** builder solverless dựng đúng SHA `c036e1…971`, provenance controls/tám case build-reject đạt; bốn view Blender tại0,3s đã xem.
- **Bàn giao / kiểm:** [QA ST-22-53](qa/ST-22-53/README.md), Story/kế hoạch/CONTEXT/canvas; ba board/49media. 890test/77file, lint/format/build/docs-check/assets-check, native/MCP đạt.
- **Điểm chặn:** catalog3D rỗng; không generation/balance/mua gói. Target-lock hữu hạn chưa là world contact/mỹ thuật/gameplay/G1; model mới đúng concept vẫn chờ Tripo.
- **Tiếp theo:** review nhịp trước/sau event và moving-source blend trong bối cảnh dùng; chưa thay Kai runtime hoặc chốt G1.

## 2026-12-04: Lượt giờ · Land Kai recovery nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `c7f76ca`, PR #18; repo sạch/không có agent đang chạy lúc bắt đầu; lượt lịch kế tiếp tiếp tục cùng task, không mở việc chồng.
- **Mục tiêu:** author Land riêng từ Fall0 về Idle0, giữ source/runtime và phạm vi G1.
- **OWR:** Worker author/verify/DCC; Reviewer core/mixer; Reviewer media; Orchestrator dựng lại/render/canvas và tích hợp.
- **Đã làm:** GLB 11 clip, Land0,45s/39TRS/13joints/65knots; root identity, pelvis nhún25mm, foot target và two-bone IK đóng băng.
- **Bảo toàn:** mười raw animation JSON/data, 496 accessor, BIN prefix467.936byte và mesh/skin/bind/hierarchy nguồn nguyên vẹn; runtime giữ nguyên.
- **Quyết định:** Arm.L endpoint đảo dấu quaternion tương đương Idle0; không ép dấu raw gây spin. Đủ bảy tên clip chưa nghiệm thu chất lượng.
- **Lỗi đã sửa:** nội suy thẳng gây dip17mm, thay bằng foot trajectories; dùng normalized atan2 tránh acos/tiny-delta nhiễu tốc độ.
- **Review core:** 996 kiểm độc lập đạt; 986 pose dense +8.582 tinh chỉnh; min foot−0,172512µm, max segment delta0,331336µm, root drift0.
- **Điểm nối:** gap Fall0→Land0 0,031248µm / LandEND→Idle0 0; clamp313mẫu. Fade0,12s từ bốn pha Fall paused được kiểm chẩn đoán, mismatch thô tới31,488mm không gọi duyệt blend.
- **Preview:** 622frame/10,366667s/60fps +11still, source math/encoded timestamp và sampled visual được review; fixed offset0, không gravity/contact controller. Có bốn view Blender tại0,225s.
- **Tái lập:** builder solverless dựng cùng SHA `c2906f…874`, controls/provenance tái lập và tám case build/reject đạt; source/five runtime SHA bất biến.
- **Bàn giao / kiểm:** [QA ST-22-52](qa/ST-22-52/README.md), Story/kế hoạch/CONTEXT/canvas; ba board/45media. 890test/77file, lint/format/build/docs-check, native/MCP đạt.
- **Điểm chặn:** catalog3D rỗng; không generation/balance/mua gói. Foot XZ recenter94,671/212,881mm chưa duyệt planted/contact; concept mesh, mỹ thuật/gameplay/G1 còn chờ.
- **Tiếp theo:** review contact/slide và blend trong bối cảnh dùng, chờ Tripo provider/model đúng concept; chưa thay Kai runtime.

## 2026-12-04: Lượt giờ · Fall Kai in-place nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `e1d81fc`, PR #18; repo sạch, không có agent đang chạy khi bắt đầu.
- **Mục tiêu:** author Fall riêng từ Jump END, kiểm loop/handoff và giữ source/runtime/G1 nguyên phạm vi.
- **OWR:** Worker author/verify/DCC; Reviewer kiểm raw/sampler/FK/loop/fade/media; Orchestrator dựng lại, render/canvas và bàn giao.
- **Đã làm:** GLB mười clip, Fall 0,8 s, 39 TRS/13 joints; tám rotation flex/brace nhỏ, mọi translation/scale và torso/forearm/root giữ reference.
- **Bảo toàn:** chín clip, mesh/material/skin/hierarchy, 455 accessor và BIN prefix 460.548 byte nguồn giữ nguyên; không đổi tên DashToFall/AirLand.
- **Reference:** Jump END 0,2333333343 s, pelvis T như Idle0 nhưng pose khác; foot min nguồn L112,635405/R4,042964 mm là asset pose, không gravity.
- **Review:** 940 kiểm độc lập đạt; endpoint gap tối đa 0,113425 µm, static/root drift0; min foot mới L112,635296/R4,042939 mm.
- **Loop/fade:** Repeat2,25 chu kỳ/866 mẫu khớp directphase, hai event; seam probes và fade JumpEnd→Fall0,12s đạt phạm vi nháp, còn residue double đã ghi.
- **Preview:** 728 frame/12,133333s/60fps +10 still khớp FK/skinning độc lập; root display cố định +0,35m, không gravity/world controller. Đã xem DCC/sequence/decoded samples.
- **Tái lập:** builder đóng băng dựng đúng SHA `55e8b3…ceb9`, bảy case build/reject bảo vệ root/nested/symlink/output-file/controls; không cài thêm hoặc gọi provider.
- **Bàn giao:** `fall-motion-study/`, [QA/ST-22-51](qa/ST-22-51/README.md), Story/kế hoạch/canvas; thêm bốn media, tổng41.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check, native/MCP canvas đạt; game/runtime/Shoot source bất biến.
- **Điểm chặn:** catalog3D vẫn rỗng, không generation/balance/mua gói. Bản nháp mới chỉ thiếu Land; nhịp/mỹ thuật/contact/gameplay/G1 chưa nghiệm thu.
- **Tiếp theo:** author Land từ Fall và kiểm các entry phase, duyệt mỹ thuật/blend trong bối cảnh dùng; chưa thay Kai runtime.

## 2026-12-04: Lượt giờ · Shoot Kai mới và preview chớp nòng

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `0d52fc0`, PR #18; repo sạch, không có tác vụ agent dở khi bắt đầu.
- **Mục tiêu:** author Shoot mới, kiểm Idle↔Shoot và bám MuzzleBurst local; giữ game/G1 nguyên phạm vi.
- **OWR:** Worker author/verify/geometry; Reviewer kiểm độc lập asset/mixer/socket/render/media; Orchestrator dựng lại, preview và bàn giao canvas.
- **Đã làm:** GLB chín clip, Shoot 0,6 s; 39 TRS channels/13 joints, chỉ Arm.R/Forearm.R rotation động. Tám clip/mesh/rig/binary prefix nguồn giữ nguyên.
- **Nhịp nháp:** aim từ 0,13 s, fire 0,18 s, recoil 4°, flash hết 0,38 s, trở lại Idle0 ở 0,6 s; không nhận là nhịp game.
- **Review:** 625 kiểm asset/1.171 pose đạt; min aim dot +Z 0,997564, protected body/feet gap 0; endpoint gap tối đa 0,0856 µm.
- **Mixer:** hai fade Idle0↔Shoot cụ thể không setup jump; protected gap khoảng 0,122 µm. Chưa là nghiệm thu blend trong gameplay.
- **VFX:** mount nguồn +Z→Muzzle+Y, canonical offset 2 mm, flash chỉ [0,18;0,38). Chín kiểm socket và 428 frame/8 still khớp phép tính nguồn độc lập.
- **Hình:** video 7,133333 s/60 fps, hai góc 1×/0,25×; tám still và geometry Blender. Kiểm 75 pose không thấy giao mặt cannon với các phần thân được chọn; còn giới hạn mẫu/seam/containment.
- **Tái lập:** builder đóng băng dựng đúng SHA `ae8a355…933a`; guard root/nested/symlink/changed-controls đạt. Đã sửa preview dùng một Three instance.
- **Bàn giao:** `shoot-motion-study/`, [QA/ST-22-50](qa/ST-22-50/README.md), Story/kế hoạch/canvas; thêm bốn media, tổng 37.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check, native/MCP canvas đạt; mã game/runtime/source/smooth bất biến.
- **Điểm chặn:** catalog Tripo/3D vẫn rỗng, không generation/balance/mua gói. Bản nháp mới còn đúng Fall/Land; mỹ thuật/gameplay/G1 chưa nghiệm thu.
- **Tiếp theo:** chuẩn bị Fall/Land trên variant riêng, duyệt nhịp/blend/mỹ thuật trong bối cảnh dùng; không thay runtime trước review cần thiết.

## 2026-12-04: Lượt giờ · author curve chân Kai C1 nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `cbffd92`, PR #18; hoàn tất lượt đang dở trước các lần hourly mới, không chạy chồng.
- **Mục tiêu:** giảm góc gãy/đỉnh vận tốc ở Pose_Check trái và Jump phải trên bản sao; giữ nguồn và runtime bất biến.
- **OWR:** Worker fit/freeze controls; Reviewer kiểm cubic, clearance, temporal và media; Orchestrator dựng lại, render/plot và bàn giao canvas.
- **Đã làm:** sáu quaternion CUBICSPLINE; mesh/13 joints/bind, translation/scale, thân trên/Muzzle, 306 sampler khác và sáu clip còn lại giữ nguyên.
- **Kết quả:** shin peak Pose 198,17→115,95°/s, Jump 1.950,83→769,19°/s; giữ tangent chung/norm dương, C1 chỉ cho sáu rotation local.
- **Độ cao:** kiểm 480/1.920/3.840 Hz cộng key và tinh chỉnh vùng min: Pose −0,023454 mm, Jump −0,091135 mm; đạt ngưỡng hữu hạn ≥−0,1 mm.
- **Đánh đổi:** foot world tối đa 4,198°, ankle XZ 4,745 mm trong phạm vi thử 5°/5 mm. Curve thay interior toàn clip; raw endpoint giữ, gap skin normalization 0,124 µm.
- **Recipe:** controls đóng băng, dựng lại byte-exact SHA `35ec673…70bf9`; solver refit dừng ở 180 evaluations, không nhận là hội tụ/tối ưu toàn cục.
- **Review:** 138 kiểm độc lập; hai video/358 frame và timeline hợp lệ, bốn sheet/ba frame giải mã đã xem, chưa có nghiệm thu xem liên tục của người làm mỹ thuật.
- **Bàn giao:** `smooth-motion-study/`, [QA/ST-22-49](qa/ST-22-49/README.md), Story/kế hoạch/canvas; thêm năm media, tổng 33.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; native/MCP canvas hợp lệ. Không đổi mã game hoặc GLB runtime/nguồn/v1.
- **Quyết định:** DRAFT/REVIEW ONLY; kỹ thuật đạt chưa duyệt mỹ thuật, tự giao, contact/blend/gameplay hoặc G1.
- **Điểm chặn:** Tripo chưa có model 3D khả dụng; không generation/balance/mua gói. Còn thiếu đúng Fall/Land/Shoot; clip nguồn khác còn dip nội suy.
- **Tiếp theo:** kiểm nhịp/contact và blend của bản sao trong bối cảnh dùng, chuẩn bị coverage clip còn thiếu; giữ nghiệm thu mỹ thuật/Tripo/G1 riêng.

## 2026-12-04: Lượt giờ · review nhịp chuyển động Kai

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `8b11ba0`, PR #18.
- **Mục tiêu:** xem đầy đủ clip và đo nhịp của bản sao IK trước bước blend; không sửa GLB/gameplay.
- **OWR:** Worker dựng media; Reviewer đo số liệu riêng và xác minh video/chuỗi ảnh; Orchestrator đóng gói trang review, biểu đồ và kiểm dự án.
- **Đã làm:** hai video 60 fps/960×540, góc 3/4-ngang-sau, 1×/0,25×; tổng 1.758 frame, giữ endpoint và ghi timeline từng frame.
- **Review số liệu:** 16 kiểm hiệu chuẩn/SLERP/Three đạt; audit 1.920 Hz xác định góc gãy vận tốc mới ở Jump ~29,167 ms và Pose_Check ~0,825 s.
- **Phát hiện:** shin đầu Jump 1.950,83 so với 157,46°/s của nguồn; cuối Pose_Check 189,59 so với 10,79°/s, dù endpoint tư thế trùng.
- **Media:** reviewer kiểm frame/duration/tốc độ, một frame giải mã khớp thời điểm; đã xem bốn chuỗi ảnh và frame side/rear, chưa có nghiệm thu từ người xem liên tục.
- **Bàn giao:** [QA/ST-22-48](qa/ST-22-48/README.md) có video, JSON/CSV, biểu đồ, trang HTTP local và mã tái lập; canvas thêm năm media, tổng 28.
- **UI:** hai video tải/seek/phát được, 12 nút đoạn đúng; sửa chọn đoạn theo frame để tránh sai số timestamp, không tràn ngang ở 390 px.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; native/MCP canvas hợp lệ. Nguồn, bản sao IK và Kai runtime giữ nguyên SHA.
- **Quyết định:** review kỹ thuật hoàn tất có advisory; DRAFT tiếp tục. Vận tốc lớn hơn không tự tạo ngưỡng fail mỹ thuật; cần chỉnh profile/quỹ đạo rồi kiểm lại.
- **Điểm chặn:** catalog local vẫn 0 model 3D; không gọi generation/mua gói. Chưa có rig Tripo, đúng Fall/Land/Shoot hoặc G1.
- **Tiếp theo:** chỉnh nhịp kích hoạt/nhả/kết thúc của hai cặp chân trên bản sao mới, kiểm lại clearance và chuyển động trước blend hoặc mở rộng sang clip khác.

## 2026-12-04: Lượt giờ · bản sao IK chỉnh hai cặp đế chân

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `a385994`, PR #18.
- **Mục tiêu:** xử lý hai advisory đế chân trên bản sao; giữ gói phục hồi/runtime bất biến.
- **OWR:** Worker dựng IK; Reviewer kiểm script riêng và sáu ảnh; Orchestrator dựng lại, kiểm WebGL/game/canvas và bàn giao.
- **Đã làm:** study chỉ thay sáu rotation samplers của Pose_Check trái/Jump phải; không dịch root/bone, giữ mesh/rig/306 sampler khác và sáu clip còn lại.
- **Kết quả:** lấy mẫu 1.920 Hz cộng key cho hai clip sửa: min Pose_Check trái −0,000173 mm, Jump phải −0,061994 mm; đạt ngưỡng −0,1 mm.
- **Review:** 101 kiểm độc lập đạt; endpoint có gap đỉnh 0, chiều dài đoạn chân/hướng bàn chân giữ trong sai số đã ghi. Sáu ảnh không có khớp sập/mesh rời nhìn thấy.
- **Phát hiện mới:** nội suy Run/Dash/DashToIdle/AirLand nguồn còn dip khoảng 1–6 mm; không sửa ngoài phạm vi hoặc đánh dấu toàn thư viện đạt.
- **Tái lập:** dựng sạch đúng SHA `2a7b258…d047f`; chặn output bằng/trong repo trước khi ghi. Nguồn/runtime giữ nguyên.
- **Bàn giao:** `clearance-study/`, [QA/ST-22-47](qa/ST-22-47/README.md), Story/kế hoạch/canvas; ba media mới, tổng 23.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; native/MCP canvas hợp lệ; WebGL sáu ảnh không lỗi.
- **Quyết định:** DRAFT/REVIEW ONLY; ảnh tĩnh và sampling chưa duyệt vận tốc/độ mượt, contact/blend hoặc gameplay/G1.
- **Điểm chặn:** catalog local vẫn 0 model 3D; không gửi generation/mua gói. Chưa có đúng Fall/Land/Shoot hoặc rig Tripo mới.
- **Tiếp theo:** preview phát liên tục và contact trên bản sao, rồi xử lý dip clip nguồn khác theo phạm vi riêng; nối Tripo khi provider khả dụng.

## 2026-12-04: Lượt giờ · review clip và chặn channel trùng

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `dbb53bd`, PR #18.
- **Mục tiêu:** hoàn tất review độc lập còn chờ và đo loop/đế chân của nguồn phục hồi.
- **OWR:** Reviewer chạy script riêng kiểm raw hierarchy/bind/topology/weights và toàn bộ đỉnh đã skin; Orchestrator sửa guard, kiểm regression và số đo chất lượng.
- **Review nguồn đạt:** 442 mẫu, 3.019.744 đỉnh so sánh, sai số vị trí 0; 312 channel giữ nguyên dữ liệu/nội suy, socket lệch tối đa 3,332e-8 m.
- **Lỗi đã sửa:** assembler chấp nhận channel trùng node/path; thêm guard, năm fixture sai bị chặn trước output. Dựng lại sạch giữ nguyên SHA GLB.
- **Đo endpoint:** Idle/Run và năm cặp chuyển nguồn có gap đỉnh 0 hoặc ở mức làm tròn; chưa duyệt vận tốc/blending/gameplay.
- **Đế chân:** mẫu nguồn Pose_Check trái thấp hơn Y=0 khoảng 13,974 mm, Jump phải 5,041 mm; reviewer xác nhận trên nguồn gốc. Ghi advisory, không gọi lỗi physics game.
- **Bàn giao:** script review/regression, JSON/CSV, biểu đồ và hướng dẫn ở [QA/ST-22-46](qa/ST-22-46/README.md); canvas cập nhật review nguồn đã đạt.
- **Kiểm:** 890 test/77 file, lint/format/build/docs-check; regression5/5; native/MCP canvas hợp lệ. Nguồn GLB và runtime bất biến.
- **Quyết định:** thư viện vẫn DRAFT cho gameplay; audit tự kiểm ban đầu giữ nguyên, review mới là biên nhận riêng.
- **Điểm chặn:** catalog 3D vẫn rỗng, chưa gửi generation. Còn thiếu Fall/Land/Shoot; G1 và thiết bị thật chưa nghiệm thu.
- **Tiếp theo:** duyệt/chỉnh đế chân trên bản sao trước kiểm blend/feet trong bối cảnh chơi; tạo rig mới khi Tripo provider khả dụng.

## 2026-12-04: Tiếp tục lượt giờ · thư viện clip Unit-K nháp

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `5e8430d`, tiếp tục phần bị ngắt của lượt trước.
- **Mục tiêu:** đóng gói nguồn chuyển động tương thích để tiếp tục duyệt/biên tập, không tạo motion mới.
- **OWR:** Worker báo tương thích sơ bộ rồi cả Worker/Reviewer không hoàn tất; Orchestrator dựng và tự kiểm, review độc lập còn chờ.
- **Đã làm:** thư viện GLB 514.152 byte, 3.626 tam giác/13 joints, tám clip nguồn giữ nguyên tên.
- **Tương thích:** cùng named hierarchy, inverse-bind bằng nhau; TRS chỉ sai khác làm tròn, đủ 39 channel mỗi clip; raw sampler được sao chép.
- **Tự kiểm:** 312 track giữ nguyên times/values/interpolation; 454 mẫu matrix xương/socket khớp nguồn. Ba fixture sai bind/TRS/tên xương đều bị từ chối.
- **Hình:** 16 mẫu WebGL active/end không lỗi; đã xem Run, Dash, AirLand. Gắn nhãn thư viện phục hồi, chờ review.
- **Canvas:** thêm board thư viện nháp; native validator/MCP xác nhận tham chiếu hợp lệ, đã lưu biên nhận.
- **File chính:** `motion-library-draft/`, [QA/ST-22-46](qa/ST-22-46/README.md), canvas và kế hoạch.
- **Kiểm game:** 890 test/77 file, lint, format, build, docs-check đạt; không đổi mã gameplay hoặc model runtime.
- **Điểm chặn:** catalog local không có model 3D; chưa gửi generation. Review độc lập chưa thực hiện được.
- **Còn thiếu:** đúng ba clip Fall/Land/Shoot của loader; loop/blend/feet, rig Tripo và G1 chưa nghiệm thu.
- **Tiếp theo:** reviewer kiểm assembler/nguồn và chuyển động trước khi nâng trạng thái; khi có provider tạo một mesh theo bộ góc đã chọn.

## 2026-12-03: Lượt giờ · kiểm lắp VFX Unit-K phục hồi

- **Nhánh / nền:** `feat/ohmygame-studio-integration`, `93ffdc3`, bổ sung PR #18.
- **Mục tiêu:** hoàn tất lát cắt asset độc lập trong lúc Tripo chưa được kết nối.
- **OWR:** Worker dựng Blender; Reviewer đo độc lập GLTFLoader; Orchestrator kiểm WebGL/canvas và bàn giao.
- **Đã làm:** study ghép chớp nòng và vệt lướt lên rig Unit-K phục hồi, 3.898 tam giác/13 joints, ba clip gốc riêng.
- **Lỗi tìm thấy / sửa:** Muzzle nguồn dùng +Y cục bộ, VFX dùng +Z; thêm wrapper đổi trục/roll/tỉ lệ, cách mặt nòng 2 mm.
- **Hình:** ba PNG và video 2 s/30 fps; đã xem ảnh Blender/WebGL và khung hình MP4 giải mã.
- **Review:** 46 mẫu pose bám socket, 26 mẫu scale giữ nguyên; sáu mẫu WebGL không lỗi. 11 checksum đầu ra đúng, nguồn/runtime bất biến.
- **Canvas:** board kiểm mới, 5 media thêm; native/MCP xác nhận project và toàn bộ tham chiếu hợp lệ.
- **File chính:** `vfx-fit-study/`, [QA/ST-22-45](qa/ST-22-45/README.md), canvas và kế hoạch.
- **Kiểm:** 890 test/77 file, lint, format, build, docs-check; năm GLB runtime và cấu trúc GLB study đạt.
- **Quyết định:** study phục vụ kiểm lắp, không xem là model Tripo hay hoạt ảnh Shoot/Dash mới; chưa duyệt VFX gameplay/G1.
- **Còn dở:** kết nối provider, tạo một mesh từ bộ góc đã chọn, duyệt rồi rig/animation; Land/Dash và kiểm nhập vẫn chờ.
- **Tiếp theo:** khi có rig mới đo lại socket và feet trước khi áp study; phần độc lập tiếp theo theo Epic, giữ lịch giờ hiện có.

## 2026-12-03: Tích hợp OhMyGame và lập lịch tiếp tục

- **Nhánh:** `feat/ohmygame-studio-integration`, `928f61e` và đồng bộ main `953ec98`.
- **Mục tiêu:** dùng OhMyGame cho công cụ QA và pipeline asset Kai.
- **Đã làm:** đọc/cài upstream beta.5.12 `ae465347`; đăng ký đúng repo qua daemon và public MCP launcher.
- **Canvas:** 16 node, 10 media; lưu concept, bốn góc và VFX Blender nháp, 13 checksum đúng. Hai node Tripo chưa chạy.
- **Runtime:** snapshot chỉ đọc có opt-in, phản ánh world mới sau retry; smoke kiểm đối chiếu phase/world trong hai phòng.
- **File chính:** cấu hình `.ohmygame/`, canvas, `ohmygame-playtest.ts`, runner và [bàn giao ST-21-02c](qa/ST-21-02c/README.md).
- **Quyết định:** giữ thứ tự Tripo front/left/back/right, chuẩn hóa +X → +Z khi nhập; Land/Dash cần dựng riêng.
- **Review:** asset và adapter đã kiểm độc lập; phát hiện mất opt-in khi chuyển phòng, đã bổ sung giữ query và ca chuyển qua lại.
- **Kiểm:** sau đồng bộ main đạt 890 test/77 file, 17 test asset, năm GLB, lint/format/build/docs-check/studio:check. MCP xác nhận đúng project/canvas; smoke cuối 8/8 đạt, gồm chuyển phòng hai chiều.
- **Lịch:** chủ dự án yêu cầu chạy tiếp mỗi giờ trong phiên này, lượt đầu 21:54 ngày 03/12 giờ Việt Nam; lịch đang bật.
- **Còn dở:** cấu hình Tripo provider/API key, tạo và duyệt mesh/rig/clip; xác minh Electron game_use; G1/người chơi và máy thật.
- **Tiếp theo:** nối Tripo provider, chạy một mesh từ bộ góc đã chọn rồi duyệt trước rig/animation; phần độc lập tiếp tục theo kế hoạch và lịch đã bật.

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

## 2026-12-03: Rà ảnh tham chiếu Kai

- **Nền:** main `49c4385`. Đối chiếu checkout Cloud, hai worktree, lịch sử Git và đầu PR.
- **Tìm được:** [sprite đứng nhìn ngang](https://github.com/ducpham2806/2D_platform_game/blob/7254af45e45d56b149e1a27d2b5826fedbea124c/game/public/assets/sprites/kai/kai_idle.png) và [chân dung](https://github.com/ducpham2806/2D_platform_game/blob/7254af45e45d56b149e1a27d2b5826fedbea124c/game/public/assets/ui/portrait_kai.png) là ảnh pixel 2D vẽ bằng mã, thể hiện giáp navy và điểm cyan.
- **Tờ thiết kế:** [prompt lịch sử](https://github.com/ducpham2806/2D_platform_game/blob/7254af45e45d56b149e1a27d2b5826fedbea124c/05-Assets/02-Prompt-asset.md#L30-L44) mô tả thân gọn và góc trước/ngang/sau. Chưa thấy ảnh tờ thiết kế hoàn chỉnh trong nguồn đã rà.
- **Tiếp theo:** giữ sprite và prompt làm nguồn đối chiếu khi tìm đúng model ST-22-31.

## 2026-12-02: Cổng asset GLB và bảng Âm thanh tiếp cận

- **Nhánh / nền:** `codex/owr-asset-gate-audio-access-20261202`, main `77c681a`; asset `8a82ec4`, UI `6dc8ca2`.
- **Mục tiêu:** tiếp tục theo yêu cầu “tiếp tục đi e”, ưu tiên chất lượng pipeline model và một lát cắt giao diện độc lập G1/Kai.
- **OWR:** Director chọn phạm vi; Worker 3D và Engineering chạy song song; Reviewer độc lập; Orchestrator giữ manifest/CI/kế hoạch. [Bàn giao](owr/2026-12-02-asset-gate-audio-access.md).
- **ST-22-33 DONE kỹ thuật:** cổng Node kiểm đủ năm GLB từ manifest, không cần Blender; clip/socket/module reachable/material binding/pivot đúng cha, số liệu và checksum. Nối test/gate vào CI trước build và giữ JSON artifact.
- **ST-12-07a DONE:** thêm mười nút −/+ theo config, chặn biên giữ focus, giá trị hỗ trợ đọc và live feedback; núm28px, vùng chạm48px/chữ16px, cuộn và header Đóng cố định, mẹo iOS/Bluetooth.
- **Giữ phần đã đúng:** native dialog/Tab/Esc/focus restore, toggle tên ổn định cùng aria-pressed; thông báo lỗi lưu vẫn áp dụng cài đặt trong phiên. Không gọi các phần native có sẵn là lỗi.
- **Kiểm logic/tooling:** 872 test/74 file, lint, format, TypeScript/build và docs-check đạt; 17 Node test và năm GLB đạt; Reviewer thêm12 fixture lỗi độc lập trên bản sao GLB thực.
- **Kiểm UI:** Worker5/5 (PC, Pixel7 ngang visible/fullscreen, lỗi lưu và config `sliderSteps=5`); Reviewer PASS PC/Pixel7 ngang, fixture20 bước và lỗi lưu; xác minh source.stop khi Esc đóng bảng; smoke cuối8/8 đạt trên cùng source/build.
- **AX:** Chromium CDP đọc numeric value/min/max nhưng không phản ánh nguyên chuỗi aria-valuetext; lưu cả AX và DOM, không suy ra câu đọc của screen reader thực.
- **File chính:** asset-check/helper/test, manifest/package/CI; index/audio-panel/CSS, QA/Story/Epic/README/CONTEXT và kế hoạch.
- **Giữ nguyên:** mọi GLB/Blender/Kai, logic/physics/input/map/runtime âm và bản tập Verdant. Gate đạt không duyệt tạo hình Kai giáp sáng.
- **Chưa nghiệm thu:** Kai thân gọn/giáp xanh vẫn chờ nguồn; G1/G2/G3, thiết bị thật, gamepad/screen reader thực, iOS/Bluetooth và âm MVP đầy đủ.
- **Tiếp theo:** nhận đúng nguồn Kai để tích hợp/review; gameplay/chiến dịch theo G1, các lát cắt âm/UI độc lập theo Epic hiện trạng.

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

## 2026-12-01: ST-22-40, trạm rửa dụng cụ Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `2099f9b`.
- **Mục tiêu:** bổ sung đạo cụ rửa và hong dụng cụ cho lối kỹ thuật phía đông.
- **Đã làm:** dựng bồn có vòi cổ cao, cuộn vòi gắn hông và khay hong có cọ. Xuất Blender và GLB rồi ghép bộ giữa bàn sang chậu và xe đẩy.
- **File chính:** `05-Assets/prototype-3d/build_verdant_wash_station.py`, `verdant-scenery.blend`, `verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** đặt bộ dạng đạo cụ tĩnh ngoài sàn đấu, dịch nhẹ chân bồn để tránh khe nền và vị trí cuộn vòi để chừa lan can.
- **Kiểm:** 860 test, lint, format, build và docs-check đạt. Kiểm chân bồn, điểm ghép, Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-40/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-39, giàn dây leo Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `643dc74`.
- **Mục tiêu:** bổ sung lớp cây leo độc lập ngoài khu sang chậu.
- **Đã làm:** dựng bồn, giàn ô vuông và hai nhánh dây leo mang quả non. Xuất Blender và GLB rồi ghép hai bộ ở mép ngoài lối kỹ thuật phía đông.
- **File chính:** `05-Assets/prototype-3d/build_verdant_trellis.py`, `verdant-scenery.blend`, `verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** dùng hai tỉ lệ và đặt giàn hơi chéo để thấy mặt khung từ trong trận. Chừa khoảng hở giữa bồn và lối kỹ thuật.
- **Kiểm:** 860 test, lint, format, build và docs-check đạt. Kiểm gốc lắp hai tỉ lệ, Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-39/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-38, trạm soi mẫu cây Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `2215ffd`.
- **Mục tiêu:** bổ sung trạm kiểm mẫu bên cạnh khu sang chậu.
- **Đã làm:** dựng bàn, kính soi với lam mẫu lá và khay bốn ngăn chứa hạt. Xuất Blender và GLB, đặt ở cuối lối kỹ thuật phía đông.
- **File chính:** `05-Assets/prototype-3d/build_verdant_inspection.py`, `verdant-scenery.blend`, `verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** nối một tấm nền có sẵn và kê trạm ngoài sàn đấu. Dùng góc chơi gần mép đông nam để thấy trọn trạm.
- **Kiểm:** 860 test, lint, format, build và docs-check đạt. Kiểm chân bàn, cao độ các đạo cụ, Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-38/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-37, hoạt ảnh lá sách trên mái Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `5457a0b`.
- **Mục tiêu:** cho ô thông gió trên mái mở khi bắt đầu trận.
- **Đã làm:** dựng năm lá sách và pát bản lề theo dốc mái. Điều khiển góc mở bằng đồng hồ trận. Nâng bản lề khi kiểm khoảng hở với xà.
- **File chính:** `05-Assets/prototype-3d/build_verdant_roof.py`, `verdant-scenery.glb`, `game/src/prototype3d/verdant-climate.ts` và `03-Data/thorna-arena.json`.
- **Quyết định:** mở tới 42° trong 2,6 giây. Tạm dừng giữ góc hiện tại, chơi lại bắt đầu từ tư thế đóng. GLB cũ hiển thị ô mái tĩnh.
- **Kiểm:** 860 test, lint, format, build và docs-check đạt. Kiểm điểm trục, khoảng hở đến 60°, Chromium, Pixel 7 ngang giả lập, GLB cũ và phông dự phòng. [Video và ảnh](../qa/ST-22-37/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-36, hoạt ảnh quạt tuần hoàn Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `a6bc3ac`.
- **Mục tiêu:** làm hai quạt tuần hoàn chuyển động trong đấu trường Thorna.
- **Đã làm:** tách cánh và tâm `CirculationRotor` trong Blender, xuất GLB và điều khiển góc theo đồng hồ trận. Lồng quạt đứng yên.
- **File chính:** `05-Assets/prototype-3d/build_verdant_climate.py`, `verdant-scenery.glb`, `game/src/prototype3d/verdant-climate.ts` và `03-Data/thorna-arena.json`.
- **Quyết định:** quạt tăng tốc trong 0,9 giây, giữ góc khi tạm dừng và về tư thế đầu khi chơi lại. GLB thiếu trục vẫn dùng quạt tĩnh.
- **Kiểm:** 859 test, lint, format, build và docs-check đạt. So điểm trục và hình học GLB. Kiểm vòng đời quạt trong Chromium, màn ngang Pixel 7 giả lập, GLB cũ, cảnh quan dự phòng và Trạm phản lực. [Video và ảnh](../qa/ST-22-36/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-35, quạt và cảm biến khí hậu Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `55759e2`.
- **Mục tiêu:** bổ sung thiết bị lưu thông không khí cho khung nhà kính.
- **Đã làm:** dựng quạt năm cánh có lồng, giá treo và hộp cảm biến có khe gió. Xuất Blender và GLB, bố trí hai bộ trên khung sau và khung tây.
- **File chính:** `05-Assets/prototype-3d/build_verdant_climate.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** dùng quạt và cảm biến dạng đạo cụ tĩnh. Giá gắn vào thanh ngang và cột, ngoài sàn đấu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, hai góc Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-35/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-34, cầu kỹ thuật qua máng Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `270dda9`.
- **Mục tiêu:** bổ sung cầu nhỏ có thể lắp lại cho hệ máng thoát của nhà kính.
- **Đã làm:** dựng mặt cầu sàn song, bậc và tay vịn. Lắp một cầu trước cửa bảo trì và một cầu cạnh bể phía tây. Sửa giao mặt ở góc sàn khi kiểm Blender.
- **File chính:** `05-Assets/prototype-3d/build_verdant_crossing.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** giữ chân cầu ngoài thành máng, dùng sàn thoáng để thấy nước và đặt một tay vịn cho mỗi cầu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, khoảng hở ở điểm nước rơi, hai góc Chromium, màn ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-34/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-43, bồn hoa Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `0df51fd`.
- **Mục tiêu:** thêm cây có hoa với dáng dễ phân biệt quanh nhà kính.
- **Đã làm:** dựng hoa ngà hai lớp cánh và cụm hoa xanh bạc dạng tháp. Dùng cùng hình bồn để trồng chín cây ở hai bồn sau và một bồn tây.
- **File chính:** `05-Assets/prototype-3d/build_verdant_flowers.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** giữ mặt đất trồng và toàn bộ điểm tưới, thoát nước. Dùng màu ngà và xanh bạc với vật liệu mờ.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm độ cao gốc, vị trí ngoài sàn, Chromium, Pixel 7 ngang giả lập, phông dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-43/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-42, giàn ươm treo Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `8d9790e`.
- **Mục tiêu:** bổ sung chi tiết ươm cây ở lớp giữa của nhà kính.
- **Đã làm:** dựng ray treo, đèn ươm và giỏ lá rủ trong Blender. Xuất ba mô-đun cùng GLB cảnh quan và lắp trên hai khung sau, một khung tây.
- **File chính:** `05-Assets/prototype-3d/build_verdant_grow_station.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** đặt giỏ lệch đèn dọc ray. Dùng mặt tán quang phát sáng dịu trong vật liệu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp Blender, góc chơi Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-42/README.md).
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-12-01: ST-22-41, bộ vách nhà kính Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `6cc38d3`.
- **Mục tiêu:** bổ sung chiều sâu cho vách dưới và giữ các khoảng nhìn qua dây leo.
- **Đã làm:** dựng ô kính hé, tấm chân vách và giằng chéo. Xuất cùng nguồn Blender và GLB cảnh quan. Lắp tám điểm ở hai khung sau và một khung tây.
- **File chính:** `05-Assets/prototype-3d/build_verdant_wall.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** kính cố định trên hai ray. Giữ các ô khác hở để lộ tán cây.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, góc chơi Chromium, Pixel 7 ngang giả lập, cảnh quan dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-41/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant theo EP-22.

## 2026-11-30: Tích hợp bốn bộ asset Verdant vào main

- **Nhánh:** `main`, fast-forward từ `09a3b02` qua `a7e720f` của `codex/verdant-nursery-assets`.
- **Đã làm:** tích hợp ST-22-27 đến ST-22-30, gồm cụm sang chậu, lối kỹ thuật, cây tầng thấp và mái sau. Hai worktree phát triển đều sạch trước khi tích hợp.
- **Quyết định:** giữ hai nhánh GitHub của bản 2D làm nguồn tham chiếu. Phần còn dùng được của PR #9 đi theo [EP-21](stories/EP-21-chuyen-PR9.md).
- **Kiểm:** 858 test, lint, format, build gồm kiểm kiểu và docs-check đạt. Chromium mở Trạm phản lực, vào trận Thorna và kiểm cảnh quan dự phòng. Pixel 7 ngang giả lập vào trận và thấy tín hiệu báo đòn.
- **Còn lại:** bỏ đo tải và FPS theo yêu cầu. Quyết định G1 vẫn theo [cổng Prototype](05-Cong-Prototype.md).
- **Tiếp theo:** tiếp tục asset tái sử dụng cho Verdant 3D.

## 2026-11-30: ST-22-30, bộ mái sau Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `c935bdb`.
- **Mục tiêu:** bổ sung chiều sâu cho hàng khung phía sau nhà kính.
- **Đã làm:** dựng xà nối, kính mờ và ô lá sách. Xuất cùng nguồn Blender và GLB cảnh quan rồi lắp ở ba khung sau.
- **File chính:** `05-Assets/prototype-3d/build_verdant_roof.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** dùng kính thưa ở hai khung ngoài, ô lá sách ở khung giữa.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm điểm lắp, kính GLB, ảnh Blender, Chromium, Pixel 7 ngang giả lập và phông dự phòng. [Ảnh và kết quả](qa/ST-22-30/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset tái sử dụng ở các khu nhà kính Verdant.

## 2026-11-30: ST-22-29, cây tầng thấp Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `eaa01de`.
- **Mục tiêu:** bổ sung kiểu lá và chiều cao cho các dải đất quanh nhà kính.
- **Đã làm:** dựng dương xỉ lá kép, bụi lá bản rộng và thảm lá. Xuất cùng nguồn Blender và GLB cảnh quan. Đặt mười cụm ngoài sàn đấu và lối kỹ thuật.
- **File chính:** `05-Assets/prototype-3d/build_verdant_understory.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm đỉnh GLB, ảnh Blender, Chromium, Pixel 7 ngang giả lập và phông dự phòng. [Ảnh và kết quả](qa/ST-22-29/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset dùng lại được cho nhà kính Verdant.

## 2026-11-30: ST-22-28, lối kỹ thuật phía đông Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, nền `b508c08`.
- **Mục tiêu:** nối cụm sang chậu thành một lối kỹ thuật với các mô-đun dùng lại được.
- **Đã làm:** dựng tấm nền, lan can thấp và thùng vật tư rồi xuất cùng GLB cảnh quan. Ghép bốn tấm dọc vách đông và kê các đạo cụ lên mặt nền.
- **File chính:** `05-Assets/prototype-3d/build_verdant_walkway.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** đặt lan can ngoài mép nền và chừa khoảng mở cạnh xe đẩy. Giữ lối kỹ thuật trong lớp cảnh quan.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm GLB, góc chơi máy tính, Pixel 7 ngang giả lập, phông dự phòng và Trạm phản lực. [Ảnh và kết quả](../qa/ST-22-28/README.md).
- **Còn lại:** bỏ lượt đo tải và FPS theo yêu cầu.
- **Tiếp theo:** tiếp tục asset dùng lại được cho nhà kính Verdant.

## 2026-11-30: ST-22-27, cụm sang chậu Verdant

- **Nhánh:** `codex/verdant-nursery-assets`, từ `main` và `origin/main` tại `09a3b02`.
- **Mục tiêu:** bổ sung bộ đạo cụ tái sử dụng cho lối kỹ thuật nhà kính.
- **Đã làm:** dựng bàn sang chậu, kệ ba tầng và xe đẩy cây non. Ghép vào nguồn Blender, GLB và dữ liệu cảnh quan của trận Verdant.
- **File chính:** `05-Assets/prototype-3d/build_verdant_nursery.py`, `verdant-scenery.blend`, `game/public/assets/prototype3d/verdant-scenery.glb` và `03-Data/thorna-arena.json`.
- **Quyết định:** đặt cả cụm ngoài vách đông, dùng chiều cao thấp hơn cửa kỹ thuật và để trống sàn đấu.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Kiểm GLB, góc chơi Chromium, Pixel 7 ngang giả lập và cảnh quan dự phòng. [Ảnh và kết quả](../qa/ST-22-27/README.md).
- **Còn lại:** bỏ lượt đo tải, FPS theo yêu cầu. G1 vẫn theo cổng Prototype.
- **Tiếp theo:** tiếp tục asset có thể dùng lại ở các khu vực nhà kính Verdant.

## 2026-11-30: Tích hợp đợt Verdant và âm thanh 3D vào main

- **Nhánh:** `main`, fast-forward từ `bd8f185` đến `4b7dc25`. Mốc `origin/main` trước khi đẩy là `4270696`.
- **Đã làm:** tích hợp mọi commit cục bộ, gồm cửa kỹ thuật Verdant, âm báo, âm chiến đấu, bảng Âm thanh và nhạc hai phòng (ST-22-19 đến ST-22-26).
- **Quyết định:** giữ PR #9 trên nhánh nguồn để chuyển phần phù hợp theo [EP-21](../stories/EP-21-chuyen-PR9.md). Dùng fast-forward để bảo toàn lịch sử.
- **Kiểm:** 858 test game, lint, format, typecheck, build và docs-check đạt. Gói Verdant độc lập đạt 219 test và trùng checksum bản dựng. Chromium kiểm hai phòng, nhạc qua ba pha, cài đặt và chạm trên Pixel 7 ngang giả lập.
- **Còn lại:** bỏ lượt đo theo yêu cầu. Quyết định G1 vẫn theo [cổng Prototype](../05-Cong-Prototype.md).
- **Tiếp theo:** tiếp tục asset tái sử dụng cho nhà kính Verdant theo EP-22.

## 2026-11-30: ST-22-26, nhạc nền hai phòng 3D

- **Nhánh:** `codex/verdant-service-assets`, nền `b70583d`.
- **Đã làm:** nhạc riêng cho Trạm phản lực, ba lớp đồng bộ cho Thorna và thanh Nhạc lưu qua `cv.audio`. Nhạc hạ lúc báo đòn và tạm dừng. Mất tiêu điểm ngưng cả Web Audio.
- **File chính:** `03-Data/audio.json`, `05-Assets/prototype-3d/build_music.py`, `game/public/assets/audio/`, `game/src/prototype3d/room-music.ts` và `verdant-audio.ts`.
- **Quyết định:** phối nhạc tổng hợp nguyên bản, đóng gói bằng M4A/AAC. Nạp nhạc sau thao tác bắt đầu, dùng âm hiệu ứng nếu tệp nhạc lỗi.
- **Kiểm:** 858 test, lint, format, build và docs-check đạt. Chromium kiểm ba pha, choáng, báo đòn, tạm dừng, kết trận, chơi lại, chạm chỉnh và lỗi nạp. [Ảnh và video](../qa/ST-22-26/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. Các bản nhạc menu và kết quả theo EP-12.
- **Tiếp theo:** tiếp tục asset tái sử dụng cho nhà kính Verdant theo EP-22.

## 2026-11-30: ST-22-25, cài đặt âm thanh 3D

- **Nhánh:** `codex/verdant-service-assets`, nền `93eb285`.
- **Đã làm:** bảng Âm thanh có bốn thanh theo nấc 0–10, âm mẫu, tắt tiếng và nút tắt nhanh khi tạm dừng. Lưu thiết lập chung của hai phòng ở `cv.audio`.
- **File chính:** `03-Data/audio.json`, `game/src/core/audio-config.ts`, `game/src/prototype3d/audio-panel.ts`, `game/src/prototype3d/verdant-audio.ts` và `game/index.html`.
- **Quyết định:** tách đường âm mẫu khỏi âm trận. Âm đổi pha đi cùng nhóm Cảnh báo. Giữ định dạng lưu EP-12 và đưa thanh Nhạc vào khi có nhạc nền.
- **Kiểm:** 857 test, lint, format, build và docs-check đạt. Chromium kiểm bàn phím, lưu và tải lại, tắt tiếng, âm mẫu và chạm trên Pixel 7 ngang giả lập. [Ảnh và kết quả](../qa/ST-22-25/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** nhạc nền và thanh Nhạc theo EP-12, song song asset Verdant theo EP-22.

## 2026-11-30: ST-22-24, âm đổi pha, choáng và kết quả Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `c69ebe6`.
- **Mục tiêu:** bổ sung phản hồi âm khi trạng thái trận thay đổi.
- **Đã làm:** bốn âm tạm cho đổi pha, choáng, thắng và thua. Nối thời điểm phát với bước mô phỏng rồi dùng nhóm âm chiến đấu hiện có.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/prototype3d/main.ts`, `game/src/prototype3d/verdant-audio.ts`.
- **Quyết định:** âm kết quả nằm trong hoạt ảnh kết trận hiện có. Giữ âm trúng và âm ra đòn ở bước kết thúc hợp lệ (QB-30).
- **Kiểm:** 854 test, lint, format, build và docs-check đạt. Chromium kiểm đổi pha, choáng, thắng, thua, tạm dừng, chơi lại và cảnh quan dự phòng. [Ảnh và video](../qa/ST-22-24/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** tiếp tục các mục âm lượng và tắt tiếng của bản 3D theo EP-12, cùng asset Verdant theo EP-22.

## 2026-11-30: ST-22-23, âm ra đòn Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `59f4ff8`.
- **Mục tiêu:** hoàn thiện bản âm tạm khi bốn đòn của Thorna kích hoạt.
- **Đã làm:** bổ sung cấu hình âm ra đòn và tín hiệu một bước trong mô phỏng. Phát qua nhóm âm chiến đấu và ngắt khi tạm dừng.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/logic/prototype3d/thorna-room.ts`, `game/src/prototype3d/verdant-audio.ts`, `game/src/prototype3d/main.ts`.
- **Quyết định:** phát một âm đất bật cho cả cụm Rễ Trồi. Giữ âm khi đòn hạ Kai ngay lúc kích hoạt. Hủy âm nếu đòn chưa được tung (QB-30, QB-31).
- **Kiểm:** 853 test, lint, format, build và docs-check đạt. Chromium kiểm bốn cặp âm, hủy đòn, đòn kết liễu, tạm dừng và cảnh quan dự phòng. [Ảnh và video](../qa/ST-22-23/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** tiếp tục asset Verdant và âm phản hồi khi Thorna đổi pha, choáng hoặc kết thúc trận.

## 2026-11-30: ST-22-22, âm bắn và âm trúng Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `3fdf778`.
- **Mục tiêu:** bổ sung âm tạm của Arc Cannon và phản hồi sát thương trong trận Verdant.
- **Đã làm:** tiếng bắn phát theo viên đạn rời nòng, tiếng trúng theo lần HP của Thorna giảm. Nhóm âm chiến đấu nhỏ đi trong lúc âm báo đòn phát.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/prototype3d/verdant-audio.ts`, `game/src/prototype3d/main.ts`.
- **Kiểm:** 850 test, lint, format, build và docs-check đạt. Chromium kiểm bắn trúng, bắn hụt, giữ bắn, tạm dừng và QB-30, QB-31. [Ảnh và video](../qa/ST-22-22/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt.
- **Tiếp theo:** tiếp tục asset Verdant và âm tạm cho thời điểm Thorna ra đòn.

## 2026-11-30: ST-22-21, âm báo đòn Thorna

- **Nhánh:** `codex/verdant-service-assets`, nền `555af73`.
- **Mục tiêu:** đưa phần âm tạm của EP-12 vào đấu trường Verdant trong lúc chờ G1.
- **Đã làm:** bốn âm báo phát cùng bước với tín hiệu của Gai Quạt, Dây Quất, Rễ Trồi và Hoa Nở. Âm dừng khi tạm dừng hoặc báo đòn bị hủy.
- **File chính:** `03-Data/thorna-arena.json`, `game/src/core/thorna-arena-config.ts`, `game/src/prototype3d/verdant-audio.ts`, `game/src/prototype3d/main.ts`.
- **Quyết định:** tạo âm bằng Web Audio. Giữ âm báo khi dùng cảnh quan dự phòng.
- **Kiểm:** 849 test, lint, format, build và docs-check đạt. Chromium kiểm đủ bốn đòn, tạm dừng, tiếp tục, chơi lại và lỗi tải cảnh quan. [Ảnh và video](../qa/ST-22-21/README.md).
- **Còn lại:** bỏ lượt đo theo yêu cầu. G1 chưa chốt, bắn nạp vẫn ở EP-16.
- **Tiếp theo:** tiếp tục asset Verdant và âm tạm cho phản hồi bắn, trúng đích theo EP-12.

## 2026-11-30: Mốc bắn nạp 3D trong kế hoạch

- **Nhánh:** `codex/verdant-service-assets`, nền `2ab44d2`.
- **Đối chiếu:** EP-16 ở S12–S13, sau khi qua G1 và có lõi EP-13, triển khai Prologue 3D. P08 dạy giữ rồi thả nút Bắn để phá khối chắn cam. [Lộ trình](../01-Ke-hoach-lam-viec.md) · [Đặc tả Prologue](../../01-GDD/02-Dac-ta-Prologue-Stage1.md).
- **Trạng thái:** G1 chưa chốt. EP-22 chưa có Story hoặc ngày riêng để đưa nạp vào phòng thử Thorna.

## 2026-11-30: Đối chiếu bắn nạp trong bản 3D

- **Nhánh:** `codex/verdant-service-assets`, nền `6e8b375`.
- **Đối chiếu:** Trạm phản lực và Thorna dùng một viên Arc Cannon thường. Giữ nút Bắn tự lặp đạn thường. Bản trận dùng 4 sát thương mỗi viên trước các quy tắc chuyển pha của boss.
- **Thiết kế:** mã chiến dịch đã có giữ rồi thả, với mức vừa 0,5 giây ×2 và đầy 1,2 giây ×3. Bản 3D chưa nối cơ chế này. [Thông số chiến dịch](../../03-Data/weapons.json).

## 2026-11-30: ST-22-20, hoạt ảnh cửa kỹ thuật Verdant

- **Nhánh:** `codex/verdant-service-assets`, nền `dc9f69e`.
- **Đã làm:** dựng hốc hai bên, tách hai cánh cửa trong Blender/GLB và cho chúng trượt khi vào hoặc thắng trận. Đèn trên cửa và tủ đổi sáng theo độ mở.
- **Quyết định:** cửa là đạo cụ, đứng ngoài sàn. Dùng đồng hồ trận để đóng và tiến trình kết trận để mở khi thắng. Giữ tư thế khi tạm dừng.
- **Kiểm:** 848 test, lint, format, build, docs-check và LAN loopback. Chromium kiểm mở, đóng, tạm dừng, thắng, chơi lại và màn ngang giả lập. [Ảnh và video](../qa/ST-22-20/README.md).
- **Còn lại:** duyệt asset trên điện thoại thật.

## 2026-11-30: ST-22-19, cụm cửa kỹ thuật Verdant

- **Nhánh:** `codex/verdant-service-assets`, từ `main` cục bộ `bd8f185`.
- **Đã làm:** dựng cửa hai cánh, tủ điều khiển và đèn bảo trì trong Blender. Ba mô-đun thêm 484 tam giác vào GLB cảnh quan.
- **Bố trí:** một cửa, một tủ và bốn đèn ở phía sau và cạnh phải sàn. Dời một dây leo để lộ mặt cửa. Dùng ánh xanh dịu cho đạo cụ.
- **Quyết định:** các mô-đun dùng lại điểm đặt cảnh quan và để cửa ở dạng đạo cụ ngoài vách sàn.
- **Kiểm:** 848 test, lint, format, build, docs-check và LAN loopback đạt. Chromium hiển thị cửa cùng vùng báo trên PC và màn ngang giả lập. Trận vẫn vào được khi GLB cảnh quan trả 404. [Ảnh và kết quả](../qa/ST-22-19/README.md).
- **Còn lại:** duyệt tạo hình tại góc chơi trên thiết bị thật.

## 2026-11-30: ST-22-18, kiểm repo và tích hợp Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `b9a318e`. Đích là `main` cục bộ theo yêu cầu.
- **Đã làm:** thêm bọt ở điểm nước đổ, dao động ±0,065 m theo chu kỳ 3,6 giây và nguồn tiếng riêng của bể. Dòng đổ theo mực nước.
- **Kiểm repo:** 848 test, lint, format, build, docs-check và hai LAN loopback đạt. Gói Verdant độc lập đạt 219 test, TypeScript strict và checksum build. Git và liên kết Markdown tương đối đã được kiểm.
- **Kiểm trình duyệt:** nguồn tiếng bể, tạm dừng, chơi lại và hai phòng ở màn ngang giả lập đạt. [Ảnh và video có tiếng](../qa/ST-22-18/README.md).
- **Quyết định:** nhánh Verdant đã chứa `main` cục bộ và `origin/main`, phù hợp tích hợp fast-forward.
- **Còn lại:** lượt điện thoại thật và nghiệm thu G1 vẫn chờ.

## 2026-11-30: ST-22-17, hồi nước từ máng về bể Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `6542dd8`.
- **Đã làm:** nối cuối hai máng về bơm hồi, thêm ống đứng và miệng xả trên bể. Mở lòng bể trong Blender/GLB và đặt mặt nước bên trong.
- **Hiệu ứng:** nước rơi và tạo gợn bên trong bể. Đường ống và điểm rơi chỉnh được trong `waterAnimation.returnFlow`.
- **Quyết định:** thêm một bơm hồi dùng lại mô-đun bơm của Verdant để thể hiện bước đưa nước lên cao. Bể cấp lại tuyến tưới qua bơm cũ.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video cận cảnh](../../05-Assets/prototype-3d/verdant-hoi-nuoc-ve-be.webm).

## 2026-11-30: ST-22-16, nước xả từ bồn ươm xuống máng

- **Nhánh:** `codex/asset-thorna-3d`, nền `bc381dd`.
- **Đã làm:** nối năm bồn vào hai tuyến máng phía tây và phía sau. Dùng lại mô-đun máng và sinh ống từ tọa độ bồn–máng.
- **Hiệu ứng:** giọt rơi từ đầu xả, mở gợn tại điểm chạm. Gợn lan và mờ trong phạm vi mặt nước, đồng bộ theo đồng hồ trận.
- **File chính:** `03-Data/thorna-arena.json`, `verdant-drainage.ts`, `verdant-water.ts`.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video cận cảnh trong trận](../../05-Assets/prototype-3d/verdant-xa-nuoc-trong-tran.webm).

## 2026-11-30: ST-22-15, vòi tưới và âm thanh Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `376a975`.
- **Đã làm:** chỉnh đầu vòi trong Blender/GLB, thêm tám tia cong vào năm bồn và giọt bắn khi chạm đất. Điểm đầu và cuối nằm trong `waterAnimation.spray`.
- **Âm thanh:** tạo vòng tiếng nước và mô-tơ bằng Web Audio. Nguồn đặt tại máng và bơm, suy giảm theo khoảng cách từ Kai. Khởi động bằng thao tác vào trận và dừng theo trạng thái chơi.
- **Quyết định:** các tia là hiệu ứng cảnh quan và dùng cùng đồng hồ trận với mặt nước.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video có tiếng](../../05-Assets/prototype-3d/verdant-voi-tuoi-va-am-thanh.webm).

## 2026-11-30: ST-22-14, nước chảy và hoạt ảnh hệ tưới Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `e5ef51e`.
- **Đã làm:** tách rô-to và tay van thành hai điểm xoay trong Blender/GLB. Thêm shader gợn nước liền pha trên ba đoạn máng.
- **Thông số:** nước chạy 0,84 m/s, bơm quay 1,65 vòng/s, mỗi tay van xoay 105° theo chu kỳ 5 giây và hai van lệch pha. Chỉnh trong `waterAnimation`.
- **Quyết định:** hiệu ứng cảnh quan dùng đồng hồ trận, giữ pha khi tạm dừng và trở về pha đầu khi chơi lại.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Video trong trận](../../05-Assets/prototype-3d/verdant-nuoc-chay-trong-tran.webm).

## 2026-11-30: ST-22-13, cụm bơm và máng thoát Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `f483e0e`.
- **Đã làm:** dựng máy bơm có gân, bể trụ có thước nước và máng có song chắn trong nguồn Blender và GLB. Toàn bộ GLB có 2.904 tam giác, 183.020 byte.
- **Bố trí:** ghép bể với máy bơm và tuyến ống tưới phía tây, đặt ba đoạn máng liền nhau. Dời một bồn ươm và một cây để chừa khoảng cho cụm mới.
- **Quyết định:** mô-đun là cảnh quan ngoài sàn đấu, mặt nước trong máng dùng hình học tĩnh.
- **Bản chạy:** `npm run build` đạt, lưu ảnh trong trận. Bỏ lượt QA theo yêu cầu. [Ảnh cụm bơm và máng](../../05-Assets/prototype-3d/verdant-bom-va-mang-trong-tran.png).

## 2026-11-30: ST-22-12, bồn ươm và hệ tưới Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `3463b30`.
- **Đã làm:** thêm bồn ươm cây non, ống có mặt bích và van tay quay vào nguồn Blender và GLB cảnh quan. Toàn bộ GLB có 1.872 tam giác, 123.360 byte.
- **Bố trí:** đặt 5 bồn, 7 đoạn ống và 2 van theo hai cạnh nhà kính trong `03-Data/thorna-arena.json`. Ghép đầu ống và van theo cùng tâm nối. Dùng lớp vẽ lặp hiện có.
- **Quyết định:** hệ tưới là đạo cụ cảnh quan ngoài sàn đấu.
- **Bản chạy:** `npm run build` đạt và lưu ảnh trong trận. Bỏ lượt QA theo yêu cầu. [Ảnh hệ tưới](../../05-Assets/prototype-3d/verdant-tuoi-trong-tran.png).

## 2026-11-30: ST-22-11, cảnh quan nhà kính Verdant

- **Nhánh:** `codex/asset-thorna-3d`, nền `6c9dcee`.
- **Đã làm:** dựng cây tán lệch, dây leo rủ và khung nhà kính hở. Nguồn Blender, mã dựng và GLB 960 tam giác, 62.256 byte.
- **Bố trí:** đặt 9 cây, 8 dây và 5 khung ở phía sau và bên trái sàn đấu theo `03-Data/thorna-arena.json`. Dùng `InstancedMesh` cho các bản lặp.
- **Quyết định:** cảnh quan là lớp vẽ. Giữ phông cây đơn giản cho chế độ khối xám hoặc khi bộ GLB lỗi.
- **Bản chạy:** `npm run build` đạt. Bỏ lượt QA theo yêu cầu. [Ảnh khi Thorna báo Gai Quạt](../../05-Assets/prototype-3d/verdant-canh-quan-thorna.png).

## 2026-11-30: ST-22-10, bộ địa hình Verdant 3D

- **Nhánh:** `codex/asset-thorna-3d`, nền `450e3d6`.
- **Yêu cầu:** tạm hoãn lượt đo QA và làm tiếp asset.
- **Đã làm:** dựng sàn, bục, gờ và vách Verdant trong Blender. GLB gồm 360 tam giác, 26.560 byte. Đấu trường ưu tiên kit mới và có kit mẫu dự phòng.
- **Quyết định:** giữ mặt đáp tại Y=0 và để dữ liệu đang có quyết định bố trí, va chạm và vùng báo. Dùng sàn xanh trầm và đai sứ xanh nhạt trên bục.
- **Bản chạy:** xuất được Blender và GLB, `npm run build` đạt, lưu ảnh để xem trong trận. Tạm hoãn QA theo yêu cầu và dừng máy chủ LAN của lượt Thorna. [Ảnh khi Gai Quạt báo đòn](../../05-Assets/prototype-3d/verdant-trong-tran.png).
- **Tiếp theo:** dùng lại quy ước kit khi làm thêm asset cho Verdant. [EP-22](../stories/EP-22-platformer-3d.md).

## 2026-11-30: ST-22-08, đo trận Thorna qua Wi-Fi

- **Nhánh:** `codex/asset-thorna-3d`, nền `be108ec`.
- **Đã làm:** mở bản build đấu trường trên Wi-Fi. Biểu mẫu ghi thời gian tải, FPS trong trận, các đòn đã báo và mức dễ đọc do người chơi chọn.
- **File chính:** `game/src/prototype3d/measurement.ts`, `game/scripts/prototype3d-lan.mjs`, `game/vite.config.ts`.
- **Quyết định:** phiên Thorna có loại báo cáo, dấu vân tay bản build và bản lưu trình duyệt riêng. Dữ liệu phiên nằm cục bộ.
- **Kiểm:** 848 test, lint, format, build, docs-check và LAN loopback cho hai phòng đều đạt. Chromium cảm ứng giả lập đã thấy Gai Quạt, gửi HTTP 201, khôi phục sau tải lại và tách bản lưu giữa hai phòng. [Cách đọc kết quả và ảnh](../qa/ST-22-08/do-lan.md).
- **Còn lại:** chờ báo cáo từ lượt điện thoại thật của trận Thorna. Lượt kiểm điểm đáp của ST-22-07 vẫn chờ riêng.

## 2026-11-30: ST-22-08, Thorna vào đấu trường Verdant 3D

- **Nhánh:** `codex/asset-thorna-3d`, nền `27516fb`.
- **Đã làm:** theo O-W-R, hai Worker dựng mô phỏng trận và nối GLB vào cảnh Three.js. Trận tập có ba pha, bốn đòn, máu, tạm dừng và chơi lại. Mở từ màn đầu hoặc `/?arena=thorna`.
- **Quyết định:** bảng báo đòn dùng vùng của mô phỏng. Bục cao là chỗ né Rễ Trồi và Hoa Nở. Dời HUD PC lên trên sau khi Reviewer thấy che một phần vòng báo.
- **Kiểm:** 846 test, lint, format, build, docs-check và LAN loopback đạt. Reviewer độc lập xác nhận 6 ca Chromium gồm PC, Pixel 7 ngang giả lập và GLB 404. [Ảnh và số đo mô phỏng](../qa/ST-22-08/README.md).
- **Còn lại:** kiểm cảm giác trận với người chơi. ST-22-07 vẫn chờ điện thoại thật.

## 2026-11-30: ST-22-09, mở game thẳng vào Trạm phản lực

- **Nhánh:** `codex/asset-thorna-3d`, nền `7c7c3a4`.
- **Đã làm:** chuyển Trạm phản lực sang `index.html`, gỡ trang chạy, điểm vào và lệnh build/QA của các bản cũ. Đồng bộ JSON riêng cho phòng 3D. Phaser còn là phụ thuộc phát triển cho kiểm thử hồi quy.
- **Quyết định:** trang gốc là điểm vào duy nhất trong build. Link LAN đã gửi được chuyển tiếp cùng query. Dấu vân tay build và lưu theo phiên hoạt động ở trang gốc.
- **Kiểm:** 831 test, lint, format, build, docs-check và LAN loopback đạt. Chromium đã mở và chơi từ gốc bản dev, bản build và thư mục con trên PC hoặc Pixel 7 giả lập. [Ảnh và kết quả](../qa/ST-22-09/README.md).
- **Tiếp theo:** ST-22-07 vẫn chờ lượt điện thoại thật.

## 2026-11-30: Chuẩn hóa tài liệu theo game 3D

- **Nhánh:** `codex/asset-thorna-3d`.
- **Yêu cầu:** dùng riêng hướng action-platformer 3D trong tài liệu.
- **Đã làm:** gỡ các đặc tả đồ họa và bố trí cũ, bảng wireframe mô tả màn cũ, hướng dẫn bản đồ lưới và ảnh QA của các phòng đã ngừng dùng. Cập nhật GDD, ADR-003, EP-22, cách mở Trạm phản lực, cổng Prototype và pipeline Blender/GLB.
- **Quyết định:** quy tắc gameplay và các hệ thống chung tiếp tục làm nguồn. Tạo hình Thorna được giữ cùng ảnh xem độc lập. Tích hợp và nghiệm thu đấu trường 3D đang mở.
- **Kiểm tra:** 831 test, lint, format, build và docs-check đạt. Kiểm đường dẫn, 90 wireframe và manifest GLB. Trạm phản lực mở và nhận đầu vào trên Chromium PC và Pixel 7 ngang giả lập.
- **Tiếp theo:** ST-22-07 chờ số đo trên điện thoại thật.

## 2026-11-30: ST-22-08, model Thorna low-poly

- **Nhánh:** `codex/asset-thorna-3d`, commit `5010d14`.
- **Đã làm:** hai Worker dựng nguồn Blender và GLB của Thorna. Asset có 1.668 tam giác, khoảng 107 KiB, điểm xoay tán và dây leo, cùng điểm sáng ở lõi.
- **Tài liệu:** [gói asset và ảnh xem riêng](../../05-Assets/prototype-3d/README.md).
- **Tiếp theo:** tích hợp model và kiểm tín hiệu lúc đánh trong đấu trường 3D. ST-22-07 chờ điện thoại thật.

## 2026-11-30: Rà soát và refactor vòng lặp game, báo cáo MVP

- **Nhánh:** `codex/refactor-cyber-vanguard`, từ mốc `origin/main` đã có trong repo ở `4270696`. Mốc này có phòng Lumen, bản sửa lưu và gói QA Verdant 3D.
- **Rà soát:** đối chiếu GDD, roadmap và bản đồ hệ thống với luồng nạp dữ liệu, phòng 3D, bản lưu, đo lường và gói QA độc lập.
- **StageWorld:** tách dùng Nano Cell, chuyển động, chiến đấu, nguy hiểm và hồi sinh. Giữ thứ tự xử lý đạn với boss theo QB-30/31 và dùng chung bước dọn đạn khi chờ hồi sinh theo QB-43.
- **StageScene:** mỗi bước đọc đầu vào một lần. Tách chuyển đầu vào cho giao diện đang mở, chạy bước game và vẽ. Cạnh nhả bị giao diện giữ lại vẫn hủy nạp.
- **Báo cáo:** chuyển xuất Markdown sang `report-markdown.ts`. CLI, dữ liệu và công thức giữ như mốc nền.
- **Đối chiếu trước/sau:** trạng thái và sự kiện trùng trên 12 phòng × 2.100 bước mô phỏng. Markdown mẫu 20 người trùng từng byte.
- **Kiểm tra:** 830 test, lint, format, build, docs-check và gate-flow đạt. Chromium kiểm chạy Kai trong phòng 3D. Verdant QA đạt 219 test, kiểm kiểu và khớp checksum 23 tệp dựng lại.
- **Còn lại:** thiết bị thật và nghiệm thu G1/ST-22-07 vẫn chờ lượt chơi thật.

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

## 2026-11-29 16:23 ICT: VFX 3D vỏ hạt Bramble

- **Nhánh:** bản tập Bramble 3D cục bộ trên gói 16:00; nền tài liệu exact main `99c196d0`.
- **Mục tiêu:** phân biệt hạt đang nổ với vòng báo và làn lao mà không đổi thời điểm né.
- **Đã làm:** thử `seedburst=1` để thấy 4 mảnh vỏ 3D mỗi hạt trong đúng 6 bước mô phỏng. Một mesh opaque, giảm chuyển động dùng một tư thế đứng yên; giữ đĩa, tiếp xúc, trạng thái và điều khiển cũ.
- **Kiểm:** actual entry với DOM/GPU/RAF giả lập qua pause, reset, giảm chuyển động, giữ vé CP3; mesh nằm trong vòng. 57/57 mục tiêu; baseline 54/57; 202/202 tổng; TS strict, 23 tệp dựng lại khớp.
- **File:** `bramble-seed-burst.ts`, `bramble-page.ts`, `seeds-charge.ts`, `rehearsal-route.ts` và test. Không đổi Kai, campaign, mặc định hay remote.
- **Còn dở/Tiếp theo:** đọc thị giác trên WebGL thật ở góc chơi và màn nhỏ 600–700 px trước khi cân nhắc mặc định; chưa kiểm người chơi/thiết bị.

## 2026-11-29 16:00 ICT: Ẩn tab dừng nhịp bản tập Verdant V-B

- **Nhánh:** Verdant V-B 3D cục bộ trên bản giao 15:34; tài liệu exact main `99c196d0`.
- **Mục tiêu:** chuyển tab không làm nhân vật tự bước tiếp hoặc van chạy bù; trở lại cần đầu vào mới.
- **Đã làm:** khi ẩn, chặn bước/vẽ và tắt nhận điều khiển, xóa phím/cần; khi quay lại, đặt lại đồng hồ, không ăn thời gian nền. Phím tự lặp của hệ điều hành không khôi phục chuyển động đã xóa.
- **Kiểm:** 2 ca mới từ trang thực với DOM/GPU/RAF giả lập: đang ở đường cao/van chạy khi ẩn (12 s + khoảng trống 7 s) và mở thẳng lúc ẩn rồi dùng cần mới. Bản cũ 13/15, bản vá 15/15. Toàn bộ 198/198, TS strict, 23 tệp build khớp.
- **File:** `preview.ts`, `preview.test.ts`. Giữ luật/cue/đường/Kai/chướng ngại hoặc tiến trình cũ; không đổi khu khác hay bản phát hành.
- **Còn dở/Tiếp theo:** kiểm chuyển tab và lặp phím vật lý trên trình duyệt/điện thoại khi có môi trường phù hợp.

## 2026-11-29 15:34 ICT: Space chọn đường trong bản tập Verdant V-B

- **Nhánh:** bản tập 3D trên gói 15:21; tài liệu nền exact main `99c196d0`.
- **Mục tiêu:** giữ kích hoạt nút native bằng Space khi đang focus, không tạo thêm cú nhảy.
- **Lỗi:** bộ điều khiển toàn trang bắt Space và hủy hành vi mặc định ngay trên nút đường cao/thấp hoặc Chơi lại.
- **Đã làm:** giữ Space cho nút hành động được focus, giữ nhảy khi điều khiển sân. Nút chưa hiện không kích hoạt, không gửi vé.
- **Kiểm:** hai ca chọn cao/thấp qua entry 3D với DOM, GPU và mặc định trình duyệt giả lập: bản cũ 11/13, bản vá 13/13. Sau chọn vẫn đứng sàn; Chơi lại xóa lựa chọn, Space ở sân vẫn nhảy. Tổng 196/196, TS strict, 23 tệp build khớp.
- **File:** `preview.ts`, `preview.test.ts`. Không đổi luật chọn đường, checkpoint, vé, art, Kai, map hoặc bản phát hành.
- **Còn dở/Tiếp theo:** xác nhận Tab/Space trên trình duyệt/thiết bị khi có môi trường thích hợp.

## 2026-11-29 15:21 ICT: Mở lại phòng bơm V-D sau lỗi khởi động

- **Nhánh:** bản tập cục bộ phòng bơm 3D trên bản giao 15:00; tài liệu exact main `99c196d0`.
- **Mục tiêu:** nếu không tải được model bắt buộc hoặc không vẽ được khung đầu, báo lỗi và cho mở lại cùng tab; không chạy đồng hồ hoặc bật điều khiển trước khi vẽ thành công.
- **Đã làm:** tận dụng hành động mở lại cùng tab; xác minh context ngay trước và sau khung đầu. Nút chỉ xuất hiện khi lỗi. Lần mở lại thành công bắt đầu ở lối vào, không đánh dấu sẵn CP4.
- **Lỗi:** bản cũ không có hành động mở lại khi thiếu model; lỗi khung đầu xảy ra sau khi đã đặt callback nên không đi qua báo lỗi khởi động.
- **Kiểm tra:** 3 lỗi tiêm (model, vẽ ném lỗi, mất context im lặng) đều bị phát hiện; bản cũ 16/19, bản vá 19/19; Vitest 194/194, TS strict, 23 tệp dựng lại khớp. Nút native và reload được kiểm dưới DOM, RAF, WebGL giả lập.
- **File:** `pump.html`, `pump-page.ts`, `pump-page.test.ts`. Không đổi map, art, Kai, checkpoint, lướt, chiến dịch hoặc bản phát hành.
- **Còn lại/Tiếp theo:** chưa tái hiện WebGL hay thao tác trên trình duyệt/điện thoại thật. Không suy ra khả năng phục hồi khi context mất sau lúc chơi.

## 2026-11-29 15:00 ICT: Chặn gửi lặp khi sang nhà kính 3D

- **Nhánh:** bản tập cục bộ Verdant V-B trên bản giao 13:54; nền tài liệu exact main `99c196d0`.
- **Mục tiêu:** tại cửa V-C, một lần chuyển thành công chỉ ghi một vé CP2 và yêu cầu điều hướng một lần, kể cả nút nhận thao tác lặp nhanh.
- **Đã làm:** khóa nút trong lúc bắt đầu gửi và giữ khóa sau khi đã chuyển; nếu lỗi, giữ cửa, báo lỗi, khôi phục vé như cũ và cho thử lại. Chơi lại mở khóa cho lượt mới.
- **Kiểm:** 4 đường thử (cao/thấp × art mặc định/tùy chọn): bản cũ gọi điều hướng 3 lần với cùng vé, bản vá chỉ 1. Đường thấp vẫn giữ nhật ký 0/1, đường cao 1/1. Vitest 191/191, TS strict, 23 tệp dựng lại khớp; DOM/GPU/điều hướng giả lập.
- **File:** `preview.ts`, `preview.test.ts`. Không đổi Kai, art, vật lý, cổng, hợp đồng vé hay bản phát hành.
- **Còn lại/Tiếp theo:** chưa kiểm điều hướng hoặc trình duyệt/điện thoại thật. Xem xét độ rõ tại cửa trong bản local; không nối campaign hoặc triển khai.

## 2026-11-29 13:54 ICT: Dấu hình trang xác nhận lấy nhật ký V-B

- **Nhánh:** Bản thử 13:54 trên runtime 13:37, tài liệu exact main `99c196d0`.
- **Mục tiêu:** Xác nhận nhặt nhật ký tùy chọn trên nhánh cao bằng hình dạng mới, không đổi tiến độ hoặc làm mất dấu gốc.
- **Đã làm:** `vblogread=1` thêm đế thấp bên dưới nhật ký; một trang 3D nâng/xoay nhẹ đúng 24 tick sau lần nhặt thực. Giảm chuyển động hiện hình tĩnh; lần đi qua sau không lặp.
- **Kiểm:** 191/191 Vitest, TS strict, 23 tệp dựng lại khớp, ba đối chứng đỏ. Đầu vào cầu cao, nhảy xuống sàn lấy nhật ký, CP2→V-C còn giữ Nhật ký 1/1 đúng một lần. Hình chiếu minh họa, DOM/GPU giả lập.
- **File chính:** `vb-journal-read.ts`, `preview.ts`, `preview.test.ts`. Cơ chế nhặt, dữ liệu, Kai, vật lý, cổng và bản thường không đổi.
- **Còn dở:** Chưa kiểm độ rõ, ánh sáng hoặc camera trên trình duyệt/điện thoại; không đổi cổng, chưa hợp nhất hay deploy.

## 2026-11-25: QB-100 bảo vệ bản lưu khi chưa đọc được kho

- **Nhánh:** bản vá cục bộ sau gói kiểm ST-22/QB-72/biên nhận lưu trên `85f7e53`; không đổi G1, Lumen hay Pages.
- **Lỗi:** đọc kho lỗi có thể mở phiên mới cho phép ghi đè bản còn tồn tại; mở IndexedDB lỗi cũng có thể chuyển sang và sửa bản khác trong localStorage.
- **Sửa:** phiên tạm chỉ đổi trong RAM, thấy cảnh báo và có thể xuất mã trước khi tải lại; không tự ghi/nhập/xóa khi chưa đọc được. Ô trống thật vẫn lưu.
- **Kiểm tra:** 830 test; luồng mở game, Menu > Dữ liệu lưu thật với kho/lớp vẽ/DOM giả lập kiểm bản cũ còn nguyên, cấm ghi, mở lại, mã phiên tạm và ô trống.
- **Còn lại:** chưa thử trên trình duyệt/Safari/điện thoại thật, chưa hợp nhất. [Quyết định lưu](../../game/docs/quyet-dinh/luu.md).

## 2026-11-25: QB-100 biên nhận lưu checkpoint trong HUD

- **Nhánh:** bản vá cục bộ sau lớp kiểm ST-22, QB-72 và biên nhận Dữ liệu lưu; không đổi Pages, G1 hay Lumen.
- **Sửa:** Hiện mốc ngay, «đã lưu» chỉ khi kho xác nhận đúng lần ghi và lượt/mốc còn hiện hành. Ghi lỗi giữ tiến trình và nhắc sao lưu tới khi kho bắt kịp.
- **Kiểm tra:** 824 test tích hợp, lint, format, build và docs-check; StageScene thật với lớp vẽ/kho giả lập kiểm chờ, lỗi, phục hồi, biên nhận cũ và chế độ chỉ đọc/không lưu.
- **Còn lại:** Không thử IndexedDB/Safari/điện thoại thật; chưa có dải báo khi mở game hoặc đổi chế độ đọc kho. Chưa hợp nhất. [Quyết định lưu](../../game/docs/quyet-dinh/luu.md).

## 2026-11-25: QB-100/101 chờ biên nhận khi nhập hoặc xóa dữ liệu lưu

- **Nhánh:** bản vá cục bộ từ `85f7e53`; không đổi G1, Lumen, ST-22 hay Pages.
- **Lỗi:** Dữ liệu lưu báo thành công và xóa mã đã dán trước khi trình duyệt ghi. Kho từ chối có thể làm người chơi tưởng tiến trình đã được lưu.
- **Sửa:** Chờ lần ghi, báo lỗi hữu ích, giữ mã và bản cũ khi ghi thất bại; khóa hai thao tác khi đang ghi hoặc bản lưu chỉ đọc.
- **Kiểm tra:** 807 test, lint, format, build và docs-check trên bản riêng; bản xếp chồng kiểm áp dụng và tài liệu; click bảng thật với DOM/kho giả lập, kiểm chậm, lỗi, thử lại và bản chỉ đọc. [Lưu cục bộ](../../game/docs/quyet-dinh/luu.md).
- **Còn lại:** Không đổi auto-save hoặc dải cảnh báo toàn game theo QB-100; chưa kiểm trình duyệt thật hoặc hợp nhất.

## 2026-11-25: QB-70/72 giữ giờ đọc hướng dẫn khi bị che

- **Nhánh:** bản vá cục bộ từ `85f7e53`; không đổi bản thử G1 hay triển khai Pages.
- **Lỗi:** S08 trong phòng Thorna có thể hết hạn trước khi được thấy khi gợi ý chết nằm trên nó.
- **Sửa:** Chỉ trừ giờ đọc của lời hướng dẫn khi hộp được hiện; giữ nguyên tiến độ hành động, chuỗi và hủy theo tín hiệu. Không đụng nút cảm ứng hoặc độ khó.
- **Kiểm tra:** 807 test, lint, format, build và docs-check trên bản QA riêng; bản xếp chồng kiểm áp dụng và tài liệu. Tái hiện trên `StageScene.update` với thế giới Thorna và lớp vẽ giả lập, chưa chạy trình duyệt/điện thoại. [Story](../stories/EP-14-giao-dien-mvp.md#st-14-08-hộp-chữ-thuần-qb-70-qb-71-qb-72).
- **Còn lại:** Chưa hợp nhất; G1, ST-15-10 và ST-22-07 giữ nguyên điều kiện nghiệm thu.

## 2026-11-25: ST-22-07 làm rõ số đo và kiểm đường nhận báo cáo 3D

- **Nhánh:** bản vá cục bộ từ `85f7e53`. Không đổi gameplay, cổng G1 hay bản Pages.
- **Đã làm:** Tách cận FPS trung vị, kiểm đường nhận loopback và gửi lại không ghi trùng. Báo cáo mới ghi giờ UTC thiết bị và dấu gói 3D nếu có; khôi phục không gán nhãn mới cho bản lưu cũ.
- **Kiểm tra:** 814 test, lint, format, build, docs-check; DOM giả lập cùng origin mở bản lưu A khi phục vụ B, giữ nguyên giờ và dấu A, HTTP loopback không ghi trùng. [Quy trình](../qa/ST-22-07/README.md).
- **Còn dở:** Chưa kiểm WebGL, Wi-Fi, điện thoại thật hay hợp nhất bản vá.
- **Tiếp theo:** ST-15-13 phụ thuộc ST-15-10; tiếp tục QA và không đánh dấu qua G1/ST-22-07.

## 2026-11-22: Tích hợp nhánh phát triển vào main

- **Phạm vi:** Người dùng yêu cầu merge toàn bộ nhánh phát triển `ccr-9de01342-2046rb` đến `0d5d328` (ST-15-09). Mốc gốc của `main` trước khi tích hợp là `c458643`.
- **Nội dung:** Đo lường và báo cáo MVP, hộp chữ, luật biên và các Story Stage 2–4 đã xong. Giữ lộ trình chuyển từng phần của PR #9.
- **G1:** Tag `gate-r1` giữ mốc `eeb8ca1`. Liên kết Pages dựng theo `main`, nên khi ghi kết quả G1 phải ghi commit đã thử.
- **Kiểm tra:** 736 test, lint, build, docs-check và gate-flow đạt trên nhánh phát triển.
- **Tiếp theo:** Thu kết quả chơi thử G1 và tiếp ST-15-10 (Lumen) theo kế hoạch.

## 2026-11-22: ST-15-09 Prism Sentinel và Gale Roc

- **Nhánh:** `ccr-9de01342-2046rb`, từ `f9a6d11`. G1 tiếp tục trên `main`.
- **Sentinel:** Tán Sắc và Lao Lăng Kính. Tia Phản Xạ ở pha hai dùng chung `LaserPath`; xoay gương trong lúc báo có thể trừ 10 máu và choáng 1,5 s. Tia Kép mở hai vạch, xung hai đảo góc sau 0,4 s.
- **Roc:** Bổ Nhào khóa hướng, đáp sàn hở 1 s, pha hai bổ nối báo 0,5 s và mưa tám lông chừa hai khe rộng hai ô. Thử thách có hai sóng đất. Vỗ Cánh bắn ba lông và phát trạng thái gió.
- **Phòng khóa:** hai mini-boss dùng `Boss` và `RoomBoss`. Dựng lại nếu chưa hạ, giữ cửa khi xong. Thưởng 110/40 và 270/60 gốc, nhân độ khó. Chặn bắn ngoài khung và chỉ dọn đạn của đúng mini-boss.
- **Quyết định:** Sentinel phát tia từ đầu dẫn phía trên gương để phản đòn bằng nhánh ngang. Tách số máu Kai khỏi tên mini-boss trên HUD sau khi xem ảnh.
- **Kiểm tra:** 736 test, lint, format, build, docs-check, gate-flow. Chromium PC và Pixel 7 ngang giả lập, 0 lỗi console.
- **Còn lại:** Lực đẩy của Vỗ Cánh nối `WindZone` ở ST-15-08b. Phòng chiến dịch ở EP-17.
- **Tiếp theo:** ST-15-10 (Lumen) làm được trước G1.

## 2026-11-22: ST-15-16 Nano Cell và viên năng lượng

- **Nhánh:** `ccr-9de01342-2046rb`, từ `1771a0d`. G1 tiếp tục trên `main`.
- **Nano Cell:** Stage 1/3/5/7 cấp mỗi màn một ô. Đọc bí mật M7 cũ, ghi mới theo id màn chiến dịch. Vào lượt nạp đầy. Nhặt thêm chỉ nạp ô mới. Chết, rơi hố và qua checkpoint giữ số còn lại.
- **Hồi máu:** H/RT hồi 40% máu tối đa khi còn sống và thiếu máu, kể cả đang choáng. Khóa đầu vào 0,4 s, xóa đệm nhảy và nạp súng. Nano Cell Cap nâng dần lên 80% ở cấp 4.
- **Năng lượng:** 6% rơi ở lần đầu hạ địch trong lượt nếu còn thanh vũ khí boss chưa đầy. Khi cầm Arc Cannon, hồi +4 cho thanh thấp nhất. Kẹp theo thanh tối đa và giữ viên khi vũ khí đích đầy.
- **File chính:** `NanoCells`, `StageSave`, `WeaponLoadout`, `EnemyField`, HUD và `game/tests/nano-cell-energy.test.ts`.
- **Kiểm tra:** 723 test, lint, format, build (typecheck), docs-check và gate-flow đạt. Chromium PC/Pixel 7 ngang giả lập, 0 lỗi console.
- **Còn lại:** Nút dùng Nano Cell trên cảm ứng thuộc EP-14. Đặt vật phẩm vào phòng bí mật tại các bản đồ chiến dịch.
- **Tiếp theo:** ST-15-09 (Prism Sentinel và Gale Roc) làm được trước G1.

## 2026-11-22: ST-15-15 báo đòn mini-boss và tầm hoạt động

- **Nhánh:** `ccr-9de01342-2046rb`, từ `93096ce`. G1 tiếp tục trên `main`.
- **QB-21:** kiểm ngưỡng 0,5 s của từng loại đòn mini-boss lúc nạp. Kiểm Bramble Golem và Frost Titan qua giậm, ném, lao, cả giậm nối Thử thách.
- **QB-23:** tầm tâm 12 ô ngang và 7 ô dọc. Cả hộp địch phải nằm trong khung camera đã vẽ, thu 1 ô mỗi cạnh, khi báo và tung đòn. Địch còn trong tầm vẫn tuần tra ngoài khung.
- **Quyết định:** ra khỏi vùng thì hủy đòn hoặc loạt chưa ra. Vào lại báo đủ trước khi tung đòn. Đạn và cú lao đã khởi phát đi tiếp theo cơ chế hiện có.
- **Kiểm tra:** 707 test, build (typecheck), lint, format, docs-check và gate-flow đạt. Chromium PC/Pixel 7 giả lập xác nhận khóa báo ở mép, hủy giữa báo và Frost Titan đủ ngưỡng.
- **Tiếp theo:** ST-15-16 (Nano Cell và vật phẩm năng lượng) làm được trước G1.

## 2026-11-22: ST-15-08a bục băng vỡ và bệ mây

- **Nhánh:** `ccr-9de01342-2046rb`, từ `d858814`. G1 tiếp tục trên `main`.
- **Đã làm:** Kai đặt chân thì nứt theo ba mốc 0 / 0,4 / 0,7 s. Băng vỡ sau 1 s, mây chìm sau 0,8 s ở 3 ô/s. Rời bục không đặt lại đồng hồ. Tính 4 s từ lúc vỡ hoặc bắt đầu chìm và đợi chỗ cũ trống.
- **Bệ trôi:** hai điểm khai báo, 1,5 ô/s, chở Kai theo cả hai trục và dùng Xuống + Nhảy. Bệ chìm chở Kai đến nền hoặc hết bản đồ. Hồi sinh ở checkpoint dựng lại bục và đưa bệ trôi về đầu.
- **Luật biên:** QB-40 loại bục vỡ và bệ di động khỏi kích hoạt checkpoint. Địch đất rơi khi băng dưới chân vỡ. Rơi khỏi bản đồ trả EXP một lần theo QB-20, mất Core Bit.
- **File chính:** `CrumblePlatform`, `CloudDrift`, `StageWorld`, `EnemyField`, 14 bài trong `game/tests/platforms.test.ts`.
- **Kiểm tra:** 683 test, build (typecheck), lint, format, docs-check và gate-flow đạt. Phòng **Bục băng và mây** chơi qua bằng bàn phím và Pixel 7 giả lập, 0 lỗi console.
- **Tiếp theo:** ST-15-15/16 làm được trước G1. Sàn trơn và gió thuộc ST-15-08b, Nứt Bục của Cryo ở ST-15-11, bố trí bệ chiến dịch ở EP-17.

## 2026-11-22: ST-15-06 bốn kẻ địch Viện Quang và Kho Lạnh

- **Nhánh:** `ccr-9de01342-2046rb`, từ `35fca2b`. G1 tiếp tục trên `main`.
- **Đã làm:** Gương Quang dội trần khi bị che và vẽ hướng ngắm. Song Tia thêm viên thẳng nếu có đường dội. Người Tuyết Máy dùng 0 khiên, dừng ở mép và thêm hai cú Trượt Dội ở Thử thách.
- **Địch Kho Lạnh:** Tháp Băng dùng góc ném 50°, có hai điểm rơi và nhắm lại ở loạt hai. Frost Titan giậm, ném ba tảng, húc và miễn vô hiệu. Tảng Vỡ sinh hai sóng khi đáp sàn hoặc bục một chiều. Hạ Titan mở phòng khóa và trả 185 EXP/50 Core Bit theo dữ liệu gốc.
- **Quyết định:** dùng đường va chạm quét cho vạch dội và bóng đổ. Sửa vị trí phóng bom trong hành vi `golem` để bom không chạm sàn ngay lúc bắn. Mở hai chế độ phòng thử ở menu thường.
- **Kiểm tra:** 669 test, build (typecheck), lint, format, docs-check và gate-flow đạt. Chromium PC Thường và Pixel 7 giả lập Thử thách, 0 lỗi console.
- **Tiếp theo:** ST-15-08a hoặc ST-15-15/16. Đặt địch trong bản đồ chiến dịch ở EP-17. QB-21 và QB-23 thống nhất ở ST-15-15.

## 2026-11-21: ST-15-05 Gale Cutter và sương lạnh Két Tay Mk I

- **Nhánh:** `ccr-9de01342-2046rb`, từ `2ed9412`. G1 tiếp tục trên `main`.
- **Đã làm:** Gale Cutter bay ngang tối đa 6 ô, quay đầu ở vật chắn hoặc hết tầm. Chiều về hướng tới Kai và xuyên địa hình. Mỗi mục tiêu trúng tối đa một lần mỗi chiều. Mỗi lượt ném tốn 4 năng lượng, đổi vũ khí vẫn giữ lưỡi.
- **Q4:** hủy tối đa hai viên `enemyShot` hoặc `bomb` có nguồn địch thường, tính cả hai chiều và xử lý trước sát thương lên Kai. Khiên còn chặn sát thương. Lưỡi tan khi chạm boss bất tử đổi pha (QB-31).
- **Sương lạnh:** dùng `Barrier`, giữ lối mở qua hồi sinh. Phòng thử mượn Gale Cutter, có tháp pháo và Két Tay Mk I. Dùng phím V để mở phòng, tránh phát bắn ngoài ý muốn từ phím J.
- **File chính:** `WeaponLoadout`, `ProjectilePool`, va chạm vũ khí, 11 bài trong `game/tests/gale-cutter.test.ts`.
- **Kiểm tra:** 653 test, build (typecheck), lint, format, docs-check và gate-flow đạt. Bàn phím và Pixel 7 giả lập hủy đạn, phá sương, nhặt Két, 0 lỗi console.
- **Tiếp theo:** ST-15-06 hoặc ST-15-15/16 trước G1. Aeris chính thức cấp vũ khí ở ST-15-12, đặt Két ở kho hạt giống trong ST-17-03.

## 2026-11-21: ST-15-01c dữ liệu Gale Cutter và cơ chế Stage 4

- **Nhánh:** `ccr-9de01342-2046rb`, từ `654c31a`. Bản thử G1 tiếp tục trên `main`.
- **Đã làm:** Gale Cutter có dữ liệu `boomerang`, tốn 4/28 năng lượng, trúng cả đi và về với ngân sách 14 sát thương/thanh. Mỗi lần ném hủy tối đa 2 viên thuộc `cancelKinds`. Loadout cấp vũ khí từ ST-15-05.
- **Dữ liệu cơ chế:** `wind` gồm ngoại lệ QB-07 và kiểm thời lượng báo trước, `cloud` bắt buộc một chiều, `crumble.sink` dùng hai mốc nứt của băng vỡ.
- **File chính:** `03-Data/{weapons,stages}.json`, bộ kiểm cấu hình, `WeaponLoadout` và `game/tests/stage-data.test.ts`.
- **Quyết định:** dữ liệu Chim Cắt Gió và Cối Xoáy đi cùng ST-15-07, Gale Roc cùng ST-15-09, Aeris cùng ST-15-12. Đo khắc chế Terra khi có hành vi ở Alpha.
- **Kiểm tra:** 642 test, build (typecheck), lint, format, docs-check và gate-flow (PC, Pixel 7 giả lập, gộp nhật ký) đạt.
- **Tiếp theo:** ST-15-05 ném và đón Gale Cutter, hủy đạn theo Q4 và mở sương lạnh ở Két Tay Mk I. Bệ mây ở ST-15-08a, gió ở ST-15-08b sau G1.

## 2026-11-21: ST-15-04 Frost Shard, vô hiệu QB-19 và dòng làm mát

- **Nhánh:** `ccr-9de01342-2046rb`, từ `850e7b2`. Bản thử G1 trên `main`.
- **Đã làm:** cấp Frost Shard, đạn theo dữ liệu. `Enemy.disable` lấy thời gian còn lại hoặc thời gian mới lớn hơn (QB-19); vô hiệu dừng nhịp AI và sát thương chạm thân. Khiên Lính Kén vẫn chặn mặt trước. Boss và mini-boss miễn vô hiệu.
- **Dòng làm mát:** vùng `coolant` chuyển thành ba bậc một chiều. Dòng lỏng vô hại, giữ viên Frost Shard lúc đông. Bậc tồn tại qua hồi sinh, đặt lại khi chơi lại.
- **Phòng thử:** phím I hoặc chọn từ menu, mượn Frost Shard, tiến trình ở trong lượt. PC leo tới gờ thật. Ảnh PC và Pixel 7 giả lập ở.
- **File chính:** `WeaponLoadout`, `Enemy`, `hits.ts`, `CoolantFlow`, map và renderer; 16 bài trong `game/tests/frost-shard.test.ts`.
- **Kiểm tra:** 620 test, build (typecheck), lint, format, docs-check, gate-flow. Luồng phòng băng trên Chromium PC và Pixel 7 giả lập, 0 lỗi console.
- **Tiếp theo:** Phase Step gọi API vô hiệu ở ST-08-09. Cryo cấp vũ khí ở ST-15-11, đặt Két Thân Mk I ở ST-17-02.

## 2026-11-21: ST-15-01b dữ liệu Frost Shard và cơ chế băng

- **Nhánh:** `ccr-9de01342-2046rb`, từ `49394f1`. G1 tiếp tục trên `main`.
- **Đã làm:** Frost Shard có cấu hình `shard` (10 ô/s, tầm 10 ô, đạn 8 × 6 px, ×2 sát thương, hồi 0,4 s, đóng băng 2 s, tốn 4/28). Bộ kiểm cân bằng xác nhận 14 sát thương/thanh, 12,5/s khi khắc chế Aeris.
- **Dữ liệu cơ chế:** nạp `ice`, `crumble` (hai mốc nứt tăng dần và trước khi vỡ) và `coolant.frozenSteps` (3 bậc, số nguyên dương). Bộ kiểm báo đường dẫn trường sai.
- **File chính:** `03-Data/{weapons,stages}.json`, bộ kiểm cấu hình, `WeaponLoadout` và `game/tests/stage-data.test.ts`.
- **Quyết định:** cấp Frost Shard từ ST-15-04. Dữ liệu Người Tuyết Máy, Tháp Băng, Frost Titan đi cùng ST-15-06; dữ liệu Cryo đi cùng ST-15-11, sau khi phần thưởng Frost Shard hoạt động.
- **Kiểm tra:** 604 test, lint, format, build (typecheck), docs-check và gate-flow (PC, Pixel 7 giả lập, gộp nhật ký) đạt.
- **Tiếp theo:** ST-15-04 triển khai đạn Frost Shard, trạng thái vô hiệu QB-19 và dòng làm mát.

## 2026-11-21: ST-15-03 Prism Beam

- **Nhánh:** `ccr-9de01342-2046rb`, từ `995085b`. Bản chơi thử G1 ở `main`.
- **Đã làm:** Prism Beam dùng lại `LaserPath`; cắt tia theo khiên ở QB-16/18, xuyên mục tiêu đúng một lần, đốt rễ khô và dội vào cảm biến. Đo lường ghi sát thương boss thật và giữ luật QB-14/31.
- **File chính:** `WeaponLoadout`, `beam-hits.ts`, `StageWorld`, `StageOptics`, `Barrier`, renderer và `tests/prism-beam.test.ts`.
- **Quyết định:** một xung Prism Beam đủ mở cảm biến; nguồn môi trường vẫn dùng `sensor.holdSec`. Phòng thử laser cho mượn vũ khí trong lượt.
- **Kiểm tra:** 578 test; typecheck, lint, format, build, docs-check và gate-flow đạt. Chromium trên PC và Pixel 7 giả lập: mở cửa, tốn 3 năng lượng, 0 lỗi console; đốt rễ phòng M7 trên PC.
- **Còn dở:** nhận Prism Beam từ Lumen ở ST-15-10. Việc tiếp theo có thể là ST-15-01b, rồi ST-15-04 (Frost Shard, vô hiệu, dòng làm mát), hoặc ST-15-15/16.

## 2026-11-21: ST-15-02 laser, gương và cảm biến Stage 2

- **Nhánh:** `ccr-9de01342-2046rb`, từ `83f6d6b`. Giữ bản thử G1 trên `main`.
- **Đã làm:** đường tia phản xạ dùng chung, nguồn liên tục và theo nhịp, Arc Cannon nạp vừa/đầy xoay gương, cảm biến mở cửa trong lượt, hồi sinh đặt lại gương. Phòng thử mở từ menu bằng nút Phòng thử laser hoặc phím O.
- **File chính:** logic đường tia, `StageOptics`, `StageWorld`, và phòng thử. Cập nhật lược đồ nguồn sát thương `laser` và tài liệu EP-15.
- **Quyết định:** nguồn lệch pha bắt đầu ở lần báo trước đầy đủ kế tiếp. Bố trí bục bắn, gương và tia phản xạ ở phòng thử để có lối đi bên dưới sau khi mở cửa.
- **Kiểm tra:** 566 test, typecheck, lint, format, build, docs-check và gate-flow. Chạy thử PC và Pixel 7 giả lập, 0 lỗi console.
- **Tiếp theo:** ST-15-03 (Prism Beam). Bố cục và kiểm đường chính của Stage 2 ở ST-17-02 sau G1.

## 2026-11-15: EP-15 ST-15-01a dữ liệu Stage 2 dùng chung và khung kiểm tra

- **Nhánh / commit:** `ccr-9de01342-2046rb` (không merge vào `main` trong đợt thử G1); commit ST-15-01a.
- **Mục tiêu:** người dùng bảo làm tiếp: ST-15-01a (GDD 16 mục 2.1–2.3, 3.3, 3.7).
- **Đã làm:** `stages.json` `expBudget` 332/660/1.101/1.602, `enemyRewardMul` (nối vào thưởng kẻ địch, mini-boss không nhân, một lần làm tròn), `mechanics.minTelegraphSec/laser/mirror/sensor`; Prism Beam (`beam`, chưa cấp được); `weapons.json → balance`; `bosses.json → rules.maxAttackDamage`. Kiểm lúc nạp: ngân sách năng lượng, sức mạnh khắc chế, trần đòn boss theo màn, laser không chết một đòn, EXP cộng dồn theo cấp khuyến nghị. `logic/stage/stage-exp.ts` (Σ EXP ± 5%).
- **File chính:** `03-Data/{stages,weapons,bosses}.json`, `game/src/core/{game-config,stage-mechanics-config,weapons-config,boss-config}.ts`, `game/src/logic/stage/stage-exp.ts`, `game/src/logic/world/{enemy-field,stage-world}.ts`, `game/src/logic/combat/loadout.ts`, `game/tests/stage-data.test.ts` (14 test), GDD 16 mục 10, `stories/EP-15-stage-2-4.md`.
- **Quyết định:** dữ liệu Gương Quang, Tháp Laser, Prism Sentinel, Lumen dời sang Story làm hành vi (06, 07, 09, 10) vì bộ kiểm từ chối hành vi chưa có; ST-15-10 thêm phụ thuộc 03 (Prism Beam phải cấp được trước khi thắng Lumen).
- **Duyệt:** Technical Director + Producer "kèm sửa", 8 điểm đã áp (mini-boss không nhân, hệ số theo `def.campaign`, bắt buộc với màn có đặc tả, ≥ 1, báo trước từ dữ liệu…).
- **Lỗi tìm thấy / đã sửa:** bản nháp nhân cả mini-boss (Frost Titan sẽ cho 555 EXP thay vì 185).
- **Kiểm tra:** 541 test, typecheck, lint, format, build, docs-check đạt; `gate-flow` đạt.
- **Còn dở:** không.
- **Tiếp theo:** em: ST-15-02 (LaserPath, LaserEmitter, Mirror, LightSensor). Người dùng (khi rảnh): chơi thử G1 trên `gate-r1`, ADR-002, Vercel.

## 2026-11-15: EP-15 ST-15-14 boss an toàn (QB-14 chống khóa choáng, QB-31 kẹp pha)

- **Nhánh / commit:** `ccr-9de01342-2046rb` (không merge vào `main` trong đợt thử G1); `a4cc397` (bản đầu) + commit chốt sau duyệt.
- **Mục tiêu:** mục 4 của `00-Bat-dau.md`; người dùng bảo cứ làm tiếp, việc của người dùng (G1, ADR-002, Vercel) để sau.
- **Đã làm:** `bosses.json → rules {weakStunCooldownSec 1.5, phaseShiftSec 0.6}`. Boss: choáng điểm yếu chỉ bắt đầu khi không đang choáng và hết hồi choáng; một đòn rơi cách pha đang chơi ≥ 2 (chết tính là một pha) thì kẹp ở ngưỡng, bất tử đứng yên 0,6 s (vẽ trắng), bỏ đòn dở; StageWorld xóa đạn boss cùng bước; đạn Kai lúc bất tử phát `bossImmune`. Đo lường `dmg` = máu thật bị trừ.
- **File chính:** `game/src/logic/boss/boss.ts`, `game/src/logic/world/{hits,stage-world,world-types}.ts`, `game/src/core/boss-config.ts`, `03-Data/bosses.json`, `game/tests/boss-safety.test.ts` (16 test), `stories/EP-15-stage-2-4.md` (mới), GDD 13, 16, 17, `05-Cong-Prototype.md`.
- **Duyệt:** Technical Director "kèm sửa", 8 điểm đã áp: không kéo dài choáng sau Hoa Nở; chết là một pha (pha áp chót cũng kẹp); ghi luật hai đòn cùng bước; `bossImmune` thay `blocked` (S06 đếm `blocked` là thất bại); đo lường; ghi khác biệt với `gate-r1`; thêm test biên.
- **Lỗi tìm thấy / đã sửa:** trước đây trúng điểm yếu lúc choáng làm mới choáng, nên Vine Lash (hồi 0,35 s) khóa choáng boss xám mãi; trúng điểm yếu lúc choáng sau Hoa Nở kéo dài khoảng hở 0,5 s.
- **Kiểm tra:** 527 test, typecheck, lint, format, build, docs-check đạt; chạy thử Chromium (kẹp 60%, pha 2, trắng 0,6 s, 0 lỗi console); `gate-flow` đạt.
- **Còn dở:** hit-stop, rung ở mọi phát điểm yếu lúc hồi choáng (quyết ở mô phỏng ST-15-10…12).
- **Tiếp theo:** em: ST-15-01a (dữ liệu Stage 2, khung kiểm tra chung), rồi ST-15-02. Người dùng (khi rảnh): chơi thử G1 trên bản `gate-r1`, chọn ADR-002, trả lời Vercel.

## 2026-11-15: EP-14 ST-14-08 hộp chữ thuần (QB-70…72) và ST-QB-01 test khóa luật biên

- **Nhánh / commit:** `ccr-9de01342-2046rb` (không merge vào `main` trong đợt thử G1); commit ST-14-08 + ST-QB-01.
- **Mục tiêu:** mục 3 của `00-Bat-dau.md`: sửa QB-72 (tạm dừng vẫn làm gợi ý chết hết giờ), QB-70 (bị che thì mất hẳn), test khóa các luật đã code.
- **Đã làm:** `logic/hud/text-boxes.ts` (`BOX_ORDER`, `topBox`, `readingSec` NFC, `TimedBox` đồng hồ trận frozen/covered/free); Scene đếm gợi ý mỗi bước trận chạy, ẩn khi tạm dừng rồi hiện lại, hủy khi hạ boss, checkpoint, vào đấu trường, tắt hướng dẫn; đo lường `difficulty_hint` lúc câu thật sự hiện. `ui.json → reading {15, 3, 10}` thay `difficultyHint.charsPerSecRead`. Agent viết `tests/qb-rules.test.ts` (18 test: QB-02, 11, 12, 13, 22, 24, 33, 41, 61, 121, 132); tách `logic/stage/camera-bounds.ts`, nhãn tab Xưởng vào `workshop-model.ts`.
- **File chính:** `game/src/logic/hud/text-boxes.ts`, `game/src/scenes/stage-scene.ts`, `game/src/core/ui-config.ts`, `game/src/logic/world/{stage-world,enemy-field,stage-mechanics}.ts`, `game/tests/{text-boxes,qb-rules}.test.ts`, `03-Data/ui.json`, GDD 07, 11, 14, 17, `stories/EP-14-giao-dien-mvp.md` (mới), `stories/QB-khoa-luat.md` (mới), `qa/QB-khoa-luat/`.
- **Duyệt:** Technical Director duyệt ST-14-08 "kèm sửa", 7 điểm bắt buộc đã áp (ẩn khi tạm dừng; hội thoại không tính là chờ; hủy khi vào đấu trường, khi tắt hướng dẫn; đếm từng bước; GDD 14 tự tiến thoại dùng `reading`, không dùng `maxWaitSec`; GDD 11).
- **Lỗi tìm thấy / đã sửa:** QB-24: hạ Golem xong mà Kai chết thì Golem dựng lại đầy máu trong phòng đã mở; sửa: kẻ địch của phòng khóa đã xong không dựng lại (luật mở rộng ghi ở QB-24). Chữ tab Module "khi có" → "khi nhận module đầu tiên" (QB-87).
- **Kiểm tra:** 511 test (thêm 29), typecheck, lint, format, build, docs-check đạt; chạy thử Chromium ST-14-08 đạt (tạm dừng 9 s, thời gian còn lại đứng yên, 0 lỗi console); `npm run gate-flow` đạt (máy tính, Pixel 7).
- **Còn dở:** Báo ngắn, câu NOVA nhiệm vụ (ST-14-09); bước hướng dẫn chỉ có lời vẫn đếm giờ khi bị gợi ý chết che; QB-33 đấu lại có thể bắt đầu lúc màn Kết quả mở (hiếm); QB-13 riêng từng vũ khí chờ vũ khí boss thứ hai.
- **Tiếp theo:** người dùng: chơi thử G1, chọn ADR-002. Em: EP-15 ST-15-14 (QB-14, QB-31), rồi ST-15-01a, ST-15-02 (mục 4 của `00-Bat-dau.md`).

## 2026-11-14: EP-13 ST-13-05b chỉ số phụ của báo cáo cổng MVP

- **Nhánh / commit:** `ccr-9de01342-2046rb` (không merge vào `main` trong đợt thử G1); commit ST-13-05b.
- **Mục tiêu:** làm tiếp kế hoạch: mục 7 của báo cáo (GDD 13 mục 6.4), đóng ST-13-05.
- **Đã làm:** `logic/telemetry/report-extra.ts`: K1–K6 (kinh tế), DK1–DK4 (độ khó, kèm cờ chỉnh), T1–T4 (hướng dẫn), X1–X5 (kỹ thuật, p75 nội suy), F1 theo thiết bị, S1 (tự bắn, hỗ trợ ngắm, giảm tốc, mù màu, cỡ chữ). `core/mvp-report.ts` tính số liệu game từ dữ liệu (giá rẻ nhất lúc Quầy mở 200, tổng giá Upgrade 14.593, thu theo màn, `rewardMul`); mục tiêu ở `telemetry.json → report.targets`. Bộ mẫu thêm sự kiện Quầy, độ khó, hướng dẫn, lỗi, cài đặt.
- **File chính:** `game/src/logic/telemetry/report-extra.ts`, `report.ts`, `game/src/core/mvp-report.ts`, `game/tests/mvp-{sample,report}.ts`, `03-Data/telemetry.json`, `01-GDD/13-Do-luong-MVP.md` (cách tính mục 6.4), `stories/EP-13-do-luong.md`, `qa/ST-13-05/`.
- **Quyết định:** chỉ số phụ không chặn cổng (Đúng mục tiêu, Lệch, Theo dõi, Thiếu dữ liệu); số liệu kinh tế tính từ dữ liệu game, không chép vào `telemetry.json`; tùy chọn dạng danh sách ghi `settings_change.value` bằng chỉ số (0 = mặc định) vì `value` chỉ nhận số hoặc boolean.
- **Lỗi tìm thấy / đã sửa:** đáp án DK2 em đếm tay sai (52 lượt Thường, đúng là 51 vì P06 chơi Stage 3 ở Cốt truyện); báo cáo đúng.
- **Kiểm tra:** 482 test (thêm 6), typecheck, lint, format, build, docs-check đạt; chạy `npm run mvp-report` thật, báo cáo mẫu cập nhật ở `qa/ST-13-05/`.
- **Còn dở:** X3 chờ `msToControl` (ST-13-03); id đổi cỡ nút, tay thuận chờ EP-14.
- **Tiếp theo:** người dùng: chơi thử G1, chọn ADR-002. Em: test khóa luật QB đã code nhưng chưa test, sửa QB-72, QB-70 (mục 3 của `00-Bat-dau.md`).

## 2026-11-14: EP-13 ST-13-05a báo cáo cổng MVP (MV1–MV7, H1–H4)

- **Nhánh / commit:** `ccr-9de01342-2046rb` (không merge vào `main` trong đợt thử G1); commit ST-13-05a.
- **Mục tiêu:** làm tiếp kế hoạch: bộ báo cáo cổng MVP (`npm run mvp-report`), có bộ dữ liệu mẫu có đáp án.
- **Đã làm:** `logic/telemetry/report-data.ts` (đọc gói xuất, bảng tải, mảng lô; kiểm, khử trùng QB-152; lọc đợt, build, cửa sổ đo; loại staff, phiên ngắn, ghi rác; dựng lượt qua phiên QB-154), `report.ts` (MV1–MV7 kèm Wilson, H1–H4 ba trạng thái, phễu, theo màn, thiết bị, F1, việc đề xuất theo 7.4, Markdown), `core/mvp-report.ts`, `scripts/mvp-report.mjs` (Vite `runnerImport`). `boss_start`/`boss_end` ghi `weaknessOwned` (MV6 trước đây luôn n = 0); danh mục boss gồm Lumen, Cryo, Aeris; `stages.json` thêm `expectedMin`, `bossFightSec`; khối `report` trong `telemetry.json`.
- **Duyệt:** QA Lead duyệt GDD 13 mục 6–7 kèm sửa: áp hết 10 sửa bắt buộc vào GDD 13 bản 1.2 (xong màn theo `boss_end{win}` đúng boss; sắp phiên theo `t`; đoạn theo `segments`; MV6 không suy từ `dmg`; ngày 0 bắt buộc; Chưa kết luận khi còn Biên/Thiếu dữ liệu).
- **File chính:** `game/src/logic/telemetry/report*.ts`, `game/src/core/mvp-report.ts`, `game/scripts/mvp-report.mjs`, `game/tests/mvp-{sample,report}.ts`, `03-Data/{stages,telemetry}.json`, `01-GDD/13-Do-luong-MVP.md`, `stories/EP-13-do-luong.md`, `qa/ST-13-05/`.
- **Quyết định:** khối `report` game không đọc (lỗi không tắt đo lường); thời gian dự kiến, thời gian thắng boss ở `stages.json` (không thêm boss rỗng vào `bosses.json`); giờ chơi tối thiểu khi tính ghi rác 15 phút (1 giờ làm người chơi nhiều bị loại nhầm).
- **Lỗi tìm thấy / đã sửa:** bản nháp tính "xong màn" theo `stage_end`, sắp phiên theo `sid`, loại install theo tổng phiên (QA Lead chỉ ra, đã sửa trước commit).
- **Kiểm tra:** 476 test (thêm 20), typecheck, lint, format, build, docs-check đạt; chạy `npm run mvp-report` thật trên bộ mẫu, báo cáo ở `qa/ST-13-05/`.
- **Còn dở:** ST-13-05b (K, DK, T, X, S). Prologue chưa ghi `stage_end{clear}` (chưa có Prologue); bản đồ thật phải dùng id đoạn `A`–`D`, `boss`.
- **Tiếp theo:** người dùng: chơi thử G1, chọn ADR-002. Em: ST-13-05b, rồi test khóa luật QB (mục 3 của `00-Bat-dau.md`).

## 2026-11-14: EP-13 ST-13-02 nối đo lường vào game

- **Nhánh / commit:** `ccr-9de01342-2046rb` (không merge vào `main` trong đợt thử G1); `8ba4609` (02a), commit 02b.
- **Mục tiêu:** người dùng giao "làm tiếp": ST-13-02 nối sự kiện đo lường vào game; tách 02a (logic thuần) và 02b (scene).
- **02a:** đạn kẻ địch mang `source`; `WorldEvents.hurtBy`, `deathCause` (`enemy:<id>`, `boss:<loại đạn>`, `spike`, `pit`); `StageWorld.bossDamage` theo vũ khí, `bossWeakHits`; `StageTracker` (một lượt màn: stage_start…stage_end, boss_end win/death/exit), `FrameStats`, `buildSignature`. Test chuỗi sự kiện trên StageWorld thật (GDD 13 mục 10 ý 1).
- **02b:** `src/scenes/telemetry/` (dịch vụ: session_start, boot_timing, lỗi trang; một lượt màn: FrameStats, hướng dẫn, gợi ý NOVA, trang ẩn, rời màn); `logic/telemetry/device.ts`; Quầy, Xưởng báo giao dịch qua `onTelemetry`; cờ tạm `?debug=1&telemetry=1` (bộ nhớ), `?staff=1`.
- **Quyết định:** chỉ màn chiến dịch mới ghi; lớp nối nằm trong `src/scenes/` mã lỗi lưu, phiên mới sau 30 phút ẩn, `msToControl` chuyển sang ST-13-03.
- **Kiểm tra:** 453 test (thêm 7), typecheck, lint, format, build, docs-check đạt; chạy thử Chromium Pixel 7: không cờ thì 0 bộ ghi, 0 request; có cờ thì 17 sự kiện đúng chuỗi, 0 sai lược đồ, 0 lỗi console (`qa/ST-13-02/`); `gate-flow` đạt.
- **Tiếp theo:** ST-13-05 báo cáo (`report.ts`, `npm run mvp-report`). Người dùng: chơi thử G1, chọn hướng đồ họa, chọn kênh gửi (ADR-002).

## 2026-11-14: EP-13 ST-13-01 lõi đo lường (duyệt Technical Director GDD 13)

- **Nhánh / commit:** `ccr-9de01342-2046rb` (sau merge PR #10, #11; không merge vào `main` trong đợt thử G1); commit ST-13-01.
- **Mục tiêu:** người dùng giao "làm tiếp theo plan": việc code số 2 của `00-Bat-dau.md`, EP-13 lõi đo lường.
- **Quy trình:** agent Technical Director duyệt GDD 13 trước khi code: "duyệt kèm sửa", 12 điểm (byte = độ dài JSON ASCII; lô bất biến; bộ đệm không bao giờ vượt; khử trùng theo install+sid+n; id theo danh mục; làm phẳng `audio`; enum còn thiếu; làm sạch lỗi; tắt gửi không ghi `consent: off`; `telemetry.json` thêm trường, không bắt buộc; dấu vân tay `data` trừ `telemetry.json`; hiệu năng). Đã sửa hết vào GDD 13 bản 1.1 và code.
- **Code:** `logic/telemetry/` (schema 26 sự kiện, validate, text, buffer, batch, logger), `logic/hash.ts`, `core/telemetry-config.ts`, `core/telemetry-catalogs.ts`, `03-Data/telemetry.json`. Bản thường chưa gọi lõi.
- **Tài liệu:** Epic `stories/EP-13-do-luong.md` (Story ST-13-01 theo mẫu), `17-Quy-tac-bien.md` bản 1.4 (mục 10.1, QB-150…157, 101 luật), `game/docs/quyet-dinh/do-luong.md`, CONTEXT, bản đồ hệ thống.
- **Lỗi tìm thấy / đã sửa:** bản nháp đầu đếm sự kiện bị bỏ đúng luật vào `lost`; sửa (chỉ đếm `lost` khi không còn gì bỏ được).
- **Kiểm tra:** 446 test (thêm 21), typecheck, lint, format, build, docs-check đạt; `gate-flow` đạt (PC, cảm ứng).
- **Tiếp theo:** ST-13-02 nối sự kiện (StageWorld: sát thương theo vũ khí, nguồn cú đánh cuối, chữ ký build; mã lỗi SaveManager), ST-13-05 báo cáo. Người dùng: chơi thử G1, chọn hướng đồ họa, chọn kênh gửi (ADR-002).

## 2026-11-14: CI đỏ trên PR #10; PR #9 song song; ST-21-01 chuỗi hướng dẫn (QB-88)

- **Nhánh / commit:** `ccr-9de01342-2046rb`; `76b9b62` (CI), `02008fe` (ghi chú PR #9), `b71a155` (EP-21), merge `eeb8ca1`, commit tài liệu sau merge.
- **Mục tiêu:** trả lời kế hoạch tiếp theo; kiểm tra CI đỏ người dùng báo; xử lý PR #9 theo cách A người dùng chọn (giữ bản thử G1, chuyển PR #9 từng phần).
- **CI:** lần #40–#42 đỏ ở `docs-check` vì commit tạm của agent có README trỏ tới `LOI-THOI.md` trước khi file được commit; #43 trở đi đạt. Nâng action lên bản Node 24 (checkout, setup-node v6; Pages v6/v5/v5). Mục EP-10 sang lưu trữ.
- **PR #9:** nhánh phiên 13/11, tách từ `main` song song, xung đột 31 file; có hình vẽ bằng mã, âm tổng hợp, smoke check, chuỗi vi/en. Epic `stories/EP-21-chuyen-PR9.md` (ST-21-01…06).
- **ST-21-01 (QB-88):** thoát giữa trận Thorna rồi vào lại thì câu S10 hiện ngay đầu màn tới khi hạ boss. Sửa: `after` nối theo bước xong trong lượt; bước đã lưu mà điều kiện xảy ra lại (vào lại phòng boss) thì nối chuỗi, không hiện lại lời (giữ gợi ý né đòn, khác bản sửa của PR #9). Không ảnh hưởng G1 (màn xám không có hướng dẫn).
- **Lỗi tìm thấy:** commit tạm được đẩy khi chưa chạy docs-check (từ nay chạy đủ trước cả commit tạm).
- **Kiểm tra:** 425 test (thêm 2 QB-88, đỏ trên code cũ), lint, format, build, docs-check đạt; chạy thử Chromium trước/sau sửa, 0 lỗi console.
- **Merge:** người dùng nhờ merge; PR #10 merge (merge commit `eeb8ca1`, CI #50 đạt). Pages #5 trên `main`: test, build đạt, dừng ở `configure-pages` vì repo riêng tư chưa bật Pages. Nhánh làm việc đưa lên ngang `main`. Người dùng chuyển repo sang công khai; Pages #6 (chạy tay) vẫn dừng ở `configure-pages`: chưa chọn Source "GitHub Actions" trong Settings → Pages. Người dùng bật Pages; lần #7 đăng thành công `eeb8ca1`. Môi trường chặn `github.io` nên em không tự mở link thật được.
- **Tag, merge tài liệu:** người dùng đồng ý tag `gate-r1`; đẩy tag từ môi trường bị proxy chặn (403), GitHub MCP không có lệnh tạo tag, người dùng tạo trên GitHub (`gate-r1` → `eeb8ca1`, đã kiểm). Tài liệu sau merge vào `main` bằng PR #11 (`c458643`); Pages #8 đăng lại đạt, code game không đổi.
- **Tiếp theo:** người dùng mở link `?gate=1` trên điện thoại rồi phát cho 5 người; không merge vào `main` trong đợt thử; chọn hướng đồ họa. Em: EP-13 lõi đo lường; EP-21 ST-21-02 sau tag.

## 2026-11-14: ST-11-01 vùng an toàn cho nút cảm ứng, canvas, bảng HTML (bước đầu của G1)

- **Nhánh / commit:** `ccr-9de01342-2046rb`; commit ST-11-01.
- **Mục tiêu:** người dùng đồng ý làm bước đầu tiên của `00-Bat-dau.md`: sửa vùng an toàn (QB-92) trước khi phát link chơi thử G1.
- **Đã làm:** Story `stories/EP-11-cong-prototype-dot-1.md`; `touch-layout.ts` (nút, cần ảo neo theo mép vùng an toàn), `scale.ts` (canvas tránh trái, phải, trên), `input/safe-area.ts` (đọc `env()` qua phần tử dò), `style.css` (bảng HTML trừ vùng an toàn).
- **Quyết định:** canvas không tránh thanh vuốt dưới (chỉ đè, không che hình; tránh thì iPhone 14 tụt ×6 → ×5); nút tránh cả 4 phía.
- **Kiểm tra:** 423 test (thêm 8), lint, format, build, docs-check đạt; `gate-flow` đạt; chạy thử iPhone 14 và Pixel 7 giả lập tai thỏ bằng CDP, 0 lỗi console.
- **Còn dở:** kiểm trên máy thật có tai thỏ ở buổi chơi thử.
- **Tiếp theo:** người dùng merge và tag `gate-r1`, chơi thử 5 người; code tiếp (EP-13 lõi đo lường) ở nhánh mới.

## 2026-11-14: Rà soát toàn bộ tài liệu, quy tắc biên, tài liệu hệ thống còn thiếu, kế hoạch S9–S21

- **Nhánh / commit:** `ccr-9de01342-2046rb`; `84ac8b2` (sửa code), `3ec2438` … commit đóng phiên (tài liệu).
- **Mục tiêu:** người dùng giao kiểm tra toàn bộ tài liệu (nhất là GDD), mô tả mọi ngóc ngách, bổ sung chỗ thiếu, kiểm mâu thuẫn và quy tắc, tối ưu đầu vào, kế hoạch chi tiết, theo quy trình Game Studio Agent.
- **Đã làm:**
  - Rà soát 4 nhóm (`/review-all-gdds`, `/consistency-check`): lõi, kinh tế, giao diện và lời thoại, quy trình. Sửa mâu thuẫn ở GDD chính (0.8), 02–11, JSON.
  - Tài liệu mới: 12 Âm thanh, 13 Đo lường MVP, 14 Cài đặt, 15 Nhiệm vụ phụ, 16 Stage 2–4 (nháp), 17 Quy tắc biên (92 luật QB), `08-Cong-MVP.md`, ADR-002, `02-Wireframes/LOI-THOI.md`.
  - Duyệt Creative Director và Technical Director + Producer: mọi file "duyệt kèm sửa", đã sửa.
  - Kế hoạch S9–S21, EP-11…EP-20, ba cổng G1/G2/G3. Đầu vào: `00-Bat-dau.md`, CLAUDE.md gọn, Story xong vào `stories/xong/`, `npm run docs-check` (CI).
- **Sửa code:** boss và Kai hết máu cùng bước thì thắng (QB-30); gợi ý NOVA hiện được giữa trận boss (QB-70…72, 82); chết để cày EXP, Core Bit bị chặn (QB-20); gợi ý thu nhập Quầy đúng màn và độ khó (QB-65); nhãn tab Xưởng (QB-132); `regenDelayMul` 0,6667.
- **Quyết định:** chốt theo ủy quyền, danh sách ở `09-Quyet-dinh-cho-duyet.md` (Thorna 45–65 s, Mk II thay Mk I, hết MVP cấp 10, Nano Cell, bỏ Data Chip khỏi live-ops, chỉ màn ngang…).
- **Lỗi tìm thấy / đã sửa:** 4 lỗi code ở trên; một commit tạm lọt 1 test đỏ (test hướng dẫn theo S08 6 s) và `__pycache__`, đã sửa ngay; 4 agent dừng vì giới hạn sử dụng, đã cho chạy tiếp.
- **Kiểm tra:** 415 test, lint, format, build, docs-check đạt; chạy thử trình duyệt: gợi ý NOVA trong trận boss, gợi ý Quầy, tab Xưởng (ảnh ở `qa/ST-09-04`, `qa/ST-08-05`).
- **Còn dở:** người dùng chọn kênh đo lường (ADR-002), xem `09-Quyet-dinh-cho-duyet.md`; tài liệu 12–14 còn Draft (duyệt khi mở EP-12/13/14); chưa test nào mang mã QB.
- **Tiếp theo:** 1. Safe-area (QB-92) rồi đóng băng bản thử G1 (`gate-r1`), chơi thử 5 người. 2. EP-13 lõi đo lường. 3. Test các luật QB đã code. 4. EP-15 ST-15-14, ST-15-01a. 5. EP-12 âm thanh.

## 2026-11-14: EP-10 ba độ khó; chốt EP-09 theo duyệt Game Studio Agent

- **Nhánh / commit:** `ccr-9de01342-2046rb`; `8fc56bb` (bản nháp), `a22fd10`, `6677f97`, `6d98fdc`, `b48a892`, `930bdb6` (ST-10-01…05), `36f7499` (EP-09 sửa theo duyệt), commit ST-10-06 và tài liệu.
- **Mục tiêu:** người dùng giao "làm tiếp 3 độ khó", tự dùng Game Studio Agent bổ sung mọi chỗ còn thiếu, toàn quyền quyết định.
- **Đã làm:**
  - GDD `01-GDD/11-Do-kho.md` theo mẫu `/design-system`, qua 2 agent duyệt độc lập (Creative Director; Technical Director + Producer), sửa thành bản 2 Approved. Epic EP-10.
  - ST-10-01…06: màn Chuẩn bị; hệ số độ khó (cả máu boss); mở Thử thách theo màn; bản lưu 4; checkpoint theo độ khó; gợi ý NOVA sau 3 lần chết; bản Thử thách của 4 kẻ địch Stage 1, Golem và Thorna (đòn Rễ Đuổi).
  - Chốt 9 quyết định EP-09 theo duyệt: Energy Cell +15%/cấp; hoàn đúng giá đã trả; món chưa có tác dụng không bán; thẻ Quầy hiện số thật.
- **File chính:** `game/src/logic/difficulty/*`, `game/src/prep/`, `scenes/{prep,stage,menu}-scene.ts`, `core/{enemy,boss,shop}-config.ts`, `core/deep-merge.ts`, `logic/enemy/behaviors.ts`, `logic/boss/boss.ts`, `logic/save/*`, `03-Data/{difficulties,enemies,bosses,ui,shop}.json`.
- **Quyết định:** xem GDD 11 mục 9 và EP-09 (bảng quyết định). Chính:
  - thưởng boss một lần mỗi cặp (boss, độ khó);
  - không mang checkpoint từ độ khó dễ sang khó;
  - 3 lần chết (thống nhất với kịch bản hướng dẫn);
  - mẫu đòn Stage 1 là `[PLACEHOLDER]` tới cổng Prototype.
- **Lỗi tìm thấy / đã sửa:**
  - Máu boss không nhân hệ số độ khó.
  - Đã hạ boss xám ở phòng thử mà vẫn mở được Thử thách.
  - Bản lưu 3 sẽ khóa Thử thách của người đã hạ Thorna.
  - Tháp Gai lệch 15° trùng gai cũ.
  - Rễ chỉ mọc ở sàn nên đứng bục là miễn nhiễm.
  - Quầy trên Pixel 7 bị cắt nút khi hiện gợi ý.
- **Kiểm tra:**
  - 412 test, lint, format, build, `gate-flow`, `gate-check` đều đạt.
  - Chạy thử Chromium PC và Pixel 7; ảnh ở `04-Dev-Plan/qa/ST-10-02…05`, `ST-09-04`.
- **Còn dở:**
  - Chơi thử 5 người; PR #10 chưa merge (commit phiên này nằm cùng nhánh).
  - Đặt checkpoint theo độ khó lên bản đồ thật, chốt số mẫu đòn (sau cổng).
- **Tiếp theo:** 1. Merge PR #10, chạy đợt chơi thử 1. 2. Tài liệu âm thanh MVP (M12) và đo lường MVP (M16). 3. Sau cổng: đặc tả Stage 2–4 kèm mẫu đòn Thử thách.

## 2026-11-14: M9 Shop chỉ Upgrade (EP-09, Quầy Mira)

- **Nhánh / commit:** `ccr-9de01342-2046rb`; `8f5e0c2` (Epic + ST-09-01), `4bb7d80` (ST-09-02), `7d42fe6` (ST-09-03), `d4ee4f4` (ST-09-04), commit tài liệu.
- **Mục tiêu:** người dùng giao "làm tiếp game theo plan". Chơi thử cổng Prototype còn chờ người thật (PR #10 chưa merge), nên làm việc MVP kế tiếp không bị chặn: M9 Shop chỉ Upgrade.
- **Đã làm:**
  - Epic EP-09 + 4 Story; lấp 9 khoảng trống của đặc tả (mục "Khoảng trống" trong Epic).
  - **ST-09-01:** lịch mở theo boss trong `shop.json`, giá theo cấp, mua/gỡ thuần.
  - **ST-09-02:** bản lưu 3 (`inventory.upgrades`), chuẩn hóa, `SaveManager.transact`.
  - **ST-09-03:** Arc Core, Armor Plating, Energy Cell, Magnet Range có tác dụng trong trận.
  - **ST-09-04:** Quầy Mira (HTML) từ menu (phím Q, mở sau 2 boss), Mua → Xác nhận, Gỡ.
- **File chính:** `03-Data/{shop,enemies}.json`, `game/src/core/shop-config.ts`, `game/src/logic/shop/*`, `game/src/shop/shop-panel.ts`, `game/src/scenes/{shop,menu}-scene.ts`, `logic/save/save-{data,manager}.ts`, `logic/rpg/build.ts`, `logic/world/{pickups,stage-world}.ts`.
- **Quyết định (`[PLACEHOLDER]`, người dùng có thể đổi):** cấp 3 mở sau 5 boss; Energy Cell 28 → 31 → 34; nam châm tính từ thân Kai; MVP mở quầy từ menu; `?shop=1` để thử khi mới có 1 boss.
- **Lỗi tìm thấy / đã sửa:** trên Pixel 7 ngang bảng một cột cao hơn màn, nút Mua bị đẩy xuống dưới (đổi sang hai cột); dòng phím ở menu bị cắt hai đầu.
- **Kiểm tra:** 373 test (thêm 25), lint, format, build đạt; `gate-flow` đạt; chạy thử Chromium PC + Pixel 7, ảnh ở `04-Dev-Plan/qa/ST-09-04/`.
- **Còn dở:** chơi thử 5 người; PR #10 chưa merge (commit phiên này nằm cùng nhánh); R04; Booster, Skin (Alpha).
- **Tiếp theo:** 1. Merge PR #10, chạy đợt chơi thử 1. 2. "3 độ khó" của MVP: màn Chuẩn bị chọn độ khó (đặc tả Hub mục 3). 3. Tài liệu âm thanh và đo lường MVP.

## 2026-11-14: Cổng Prototype: chuẩn bị đợt chơi thử 1, cân bằng Thorna

- **Nhánh / commit:** `ccr-9de01342-2046rb`; `55cf18f` (bản người thử), `5e82e50` (Thorna), commit tài liệu và `gate-flow`.
- **Mục tiêu:** người dùng đồng ý quyết định Hoa Nở xuyên khiên và giao "làm tiếp cổng Prototype". Phần chơi thử 5 người cần người thật, nên phiên này chuẩn bị mọi thứ trước đợt 1.
- **Đã làm:**
  - Đo tự động lại trên bản build sau M8 (`npm run gate-check`): mọi hạng mục đạt (tải 1,50 MB, vào game 2,51 s ở CPU 4×, FPS 59,5–60, trễ p95 13–23 ms).
  - Bản người thử `?gate=1`: menu chỉ còn Chơi, Điều khiển, Kết quả chơi thử; nút và menu tạm dừng ≥ 48 dp trên điện thoại.
  - `npm run gate-flow`: chạy thử trọn luồng người thử trên máy tính và Pixel 7, gộp nhật ký; đạt.
  - Thorna máu 100 → 250 theo mô phỏng; mẫu tin nhắn mời và phiếu quan sát trong `05-Cong-Prototype.md` mục 4.
- **File chính:** `game/src/scenes/{menu-scene,ui}.ts`, `stage/pause-menu.ts`, `debug/flags.ts`, `game/scripts/gate-flow.mjs`, `03-Data/bosses.json`, `game/tests/{power-cap,thorna,hud}.test.ts`, `04-Dev-Plan/05-Cong-Prototype.md`, đặc tả Stage 1 mục 5.
- **Quyết định:** Thorna 250 máu (`[PLACEHOLDER]`): 100 máu thì bot không né thắng sau 15 s; 250 thì bot không né thua ở cấp 4 kể cả build Core đủ bậc; người né được cần khoảng 45–65 s. Tiêu chí GDD 10 "phòng thủ không thay được né" đạt lại.
- **Lỗi tìm thấy / đã sửa:** người thử dễ vào nhầm phòng thử khác (chỉ màn xám ghi nhật ký); nút menu và menu tạm dừng chỉ cao 28–30 dp trên điện thoại. Không có lỗi mất phím khi nhấn nhả rất nhanh (đã thử).
- **Kiểm tra:** 348 test, lint, format, build đạt; `gate-check` và `gate-flow` đạt.
- **Còn dở:** chơi thử 5 người (≥ 3 cảm ứng) chưa làm. Đã mở PR #10 vào `main` (theo yêu cầu người dùng); merge xong thì GitHub Pages đăng bản mới.
- **Tiếp theo:** 1. Merge PR #10, kiểm tra link `?gate=1`, gửi người thử, tổng hợp vào mục 7. 2. Theo kết quả: chỉnh cảm giác, hoặc qua cổng rồi chốt bản đồ Prologue/Stage 1. 3. Tài liệu âm thanh và đo lường MVP.

## 2026-11-14: Sprint 8, EP-08 ST-08-06…08 (Phantom, Vanguard, khiên Core)

- **Nhánh / commit:** `ccr-9de01342-2046rb`; `e1001c0` (ST-08-06), `fcd59bc` (ST-08-07), `0af2359` (ST-08-08), commit tài liệu.
- **Mục tiêu:** người dùng giao "làm tiếp ST-08-06 đến 08": cơ chế tầng 2–3 của cây kỹ năng.
- **Đã làm:**
  - **ST-08-06 Phantom:** lượt lướt trên không (P1), ân hạn nhảy tường (P2 bậc 2), lướt xuyên đạn và sượt đạn (P3); đèn chân, bóng mờ.
  - **ST-08-07 Vanguard:** nổ lan (V2), Đòn Trừng Phạt khi mục tiêu hở (V3), lõi sáng boss; ba bậc phản hồi trong `ui.json`.
  - **ST-08-08 Core:** `BuildRuntime` trong StageWorld, `absorbHit`, khiên chặn một đòn rồi hồi; vòng hồi trên HUD, viền quanh Kai, mảnh kính khi vỡ.
- **File chính:** `game/src/logic/{player,world,rpg}/*`, `game/src/logic/enemy/{enemy,behaviors}.ts`, `boss.ts`, `stage-scene.ts`, `stage-hud.ts`, `stage-renderer.ts`, `03-Data/{skills,ui}.json`; test `phantom`, `vanguard`, `shield`.
- **Quyết định:**
  - Chu kỳ lướt đo được là 50 bước (không phải 51).
  - Hạt Hoa Nở xuyên khiên (`rules.shieldPierceKinds`): 12 hạt rơi cùng lúc, nên tiêu chí cũ "trúng sau khi khiên vỡ" không thể đạt.
  - Khiên không chặn đòn 0 máu. Màu đèn chân P1 đổi sang cam.
- **Lỗi tìm thấy / đã sửa:** rơi hố còn máu thì bước sau hồi sinh lần hai theo nhánh chết (hồi đầy máu, dựng lại boss). Nguyên nhân là đồng hồ còn dư sai số; có test hồi quy.
- **Kiểm tra:** 348 test (thêm 27), lint, format, build đạt. Chromium cả 3 Story, không lỗi console; ảnh ở, `07`, `08`.
- **Còn dở:** âm thanh kỹ năng (M12); R02/R03; Booster `shield_cell` chưa chạy trong trận; tay cầm chưa thử máy thật; Thorna quá dễ (chờ cổng Prototype).
- **Tiếp theo:** 1. Chơi thử cổng Prototype, gồm cân bằng Thorna. 2. Tài liệu âm thanh và đo lường MVP. 3. Shop chỉ Upgrade (M9).

## 2026-11-14: Sprint 8, EP-08 ST-08-01…05 (cây kỹ năng, Xưởng tab Kỹ năng)

- **Nhánh / commit:** `ccr-9de01342-2046rb`, 6 commit:
  - lan thay đổi thiết kế;
  - ST-08-01 đến ST-08-05, mỗi Story một commit.
- **Mục tiêu:** người dùng duyệt 5 quyết định của `01-GDD/10-He-thong-RPG-Xuong.md` và giao làm tiếp.
- **Đã làm:**
  - **Lan thay đổi sang tài liệu:** GDD 0.7 (6.1–6.4, 8.3, nhật ký), đặc tả Hub mục 5, hướng dẫn R03/D02, wireframe `Workshop.html`, `02-Module.md`.
  - **ST-08-01 (dữ liệu):** `skills.json` có kiểm tra luật bậc; trường số trong `shop.json`; công 0,2/cấp; trần mới.
  - **ST-08-02 (cây kỹ năng):** logic thuần; bản lưu 2; `normalizeBuild` trong `SaveManager`.
  - **ST-08-03 (build trong trận):** `computeBuild`/`applyBuild`/`statsFor`; StageWorld giữ dữ liệu gốc và bản đã áp build.
  - **ST-08-04 (trần sức mạnh):** `checkStoryPowerCap`; mô phỏng 4 lối bắn; bot không né.
  - **ST-08-05 (Xưởng):** bảng HTML từ menu, màn Kết quả, menu tạm dừng (áp khi hồi sinh).
- **Quyết định:** sàn nạp đầy nâng 0,75 → 0,8 s theo mô phỏng; phép thử giả định ≤ 1/3 phát nạp đầy trúng lúc boss hở; tiêu chí "bot phòng thủ thua Thorna" đổi thành "build Core không đổi số đòn trúng".
- **Lỗi tìm thấy / đã sửa:**
  - ↑/W trùng Lên và Tương tác, nên trong menu tạm dừng, màn Kết quả, Xưởng bấm ↑ là kích hoạt mục mới (sửa bằng `menuActivate`).
  - Nút Xưởng trên điện thoại 40 px (nâng lên 48).
  - **Chưa sửa (cổng Prototype):** bot không né thắng Thorna sau ~15 s, chỉ trúng 5–6 đòn (đặc tả 60–90 s).
- **Kiểm tra:**
  - `npm test` 321 test (thêm 34), lint, format, build đạt.
  - Chromium:
    - build vào trận đúng (cấp 3 + C1: máu 124, trượt tường ×0,6); màn xám không có build;
    - Xưởng: học bằng phím, chuột, chạm (Pixel 7); đặt lại 2 lần; Esc;
    - menu tạm dừng: học C1, máu đổi sau hồi sinh.
  - Không lỗi console. Ảnh ở, `ST-08-05`.
- **Còn dở:** R02/R03 (chưa có giai đoạn Hub của hướng dẫn); tay cầm chưa thử bằng máy thật.
- **Tiếp theo:**
  1. ST-08-06 → 08 (Phantom, Vanguard, Core: cơ chế tầng 2–3).
  2. Tài liệu âm thanh và đo lường MVP.
  3. Chơi thử cổng Prototype, gồm cân bằng Thorna.

## 2026-11-14: Tài liệu M8 (kỹ năng, module, Két giáp, Xưởng) theo quy trình Game Studio Agent

- **Nhánh / commit:** `ccr-9de01342-2046rb`.
- **Mục tiêu:** người dùng giao "dùng Game Studio Agent triển khai tiếp tài liệu còn thiếu, đề xuất phương án tốt nhất".
- **Đã làm:** đọc đầu vào bằng graphify. Theo bộ khung:
  - `/map-systems`: bản đồ hệ thống, tài liệu còn thiếu, tên chuẩn.
  - `/design-system`: GDD hệ thống theo mẫu 8 mục, so 5 phương án cây kỹ năng, chọn E.
  - Hai Director duyệt độc lập (agent con): Creative Director; Technical Director + Producer, có chạy mô phỏng DPS bằng code game. Cả hai "duyệt kèm sửa"; đã kiểm chứng trên code và sửa thành bản 2.
  - ADR-001 (Xưởng là bảng HTML); Epic EP-08 với 9 Story.
- **File chính:** `01-GDD/10-He-thong-RPG-Xuong.md`, `04-Dev-Plan/07-Ban-do-he-thong.md`, `04-Dev-Plan/adr/ADR-001-xuong-bang-html.md`, `04-Dev-Plan/stories/EP-08-xuong-rpg.md`, `ST-08-01…09`.
- **Quyết định đề xuất (chờ duyệt, GDD mục 10):**
  - Cây E: 3 × 3 nút có bậc, 18 SP.
  - Hạ công theo cấp 0,25 → 0,2.
  - Tab Kỹ năng làm ngay; Module, Giáp khi có nội dung Stage 2–4; skin, Loadout sang Alpha.
  - Chỉnh kỹ năng trong menu tạm dừng, áp khi hồi sinh.
  - Build không giảm sát thương gai/hố.
- **Lỗi tìm thấy:**
  - GDD 6.1 mâu thuẫn trần ×2,2: cấp 30 × Upgrade đã 2,16, Citadel không đồng bộ cấp.
  - Bản 1 tính sai: tăng tốc nạp áp cả nạp vừa nâng DPS tối đa khoảng 26–30% (`loadout.ts` bắn 1 phát khi bấm; mô phỏng 7,47 / 9,62).
  - P3 bất tử có đồng hồ ẩn, vượt 20%.
  - Cờ `airDash` cho lướt trên không vô hạn.
  - Kẻ địch chưa có trạng thái choáng (Phase Step).
- **Kiểm tra:** chỉ tài liệu, không đổi code; prettier đạt.
- **Còn dở:** chờ người dùng duyệt; lan thay đổi sang GDD chính, Hub, hướng dẫn, wireframe (GDD mục 9) sau khi duyệt.
- **Tiếp theo:**
  1. Duyệt mục 10, rồi làm ST-08-01 → 05 (Vertical slice).
  2. Tài liệu âm thanh MVP và đo lường MVP (bản đồ hệ thống mục 2).
  3. Đặc tả Stage 2–4 sau cổng Prototype.

## 2026-11-14: Sprint 8, phóng hình theo px thiết bị và M8 cấp/SP

- **Nhánh / commit:** `ccr-9de01342-2046rb` (2 commit: phóng hình; M8).
- **Mục tiêu:** người dùng đồng ý sửa hệ số phóng theo đề xuất rồi làm tiếp: chọn M8 RPG rút gọn (đọc GDD 6, P-M8, `player.json` bằng graphify).
- **Đã làm:** (1) `computeLayout` nhận `devicePixelRatio`, phóng nguyên theo px thật, tự căn giữa đúng biên px thật; chữ thông báo giữa màn hình neo dưới hộp hướng dẫn. (2) M8: `logic/rpg/progression.ts` (cấp từ EXP, SP, đồng bộ cấp, chỉ số theo cấp, LevelTracker); StageWorld nhận `level` và `setLevel()` thay cấp 1 cố định của Prototype; `StageDef.campaign`; lên cấp giữa màn; cấp ở HUD, màn Kết quả, menu, Dữ liệu lưu; kiểm tra trần sức mạnh cốt truyện lúc nạp.
- **File chính:** `game/src/logic/rpg/progression.ts`, `core/player-config.ts`, `core/game-config.ts`, `logic/world/stage-world.ts`, `logic/player/player-physics.ts`, `scenes/stage-scene.ts`, `logic/result/stage-result.ts`, `scenes/{menu,save}-scene.ts`, `save/save-panel.ts`, `game/tests/{scale,rpg}.test.ts`.
- **Quyết định:** cấp và SP suy ra từ EXP và boss đã hạ (không lưu riêng); lên cấp áp ngay giữa màn; màn xám luôn cấp 1; phòng thử Stage 1 đồng bộ cấp 1–6. Cây kỹ năng chưa làm vì chưa có danh sách kỹ năng (cần người dùng chốt).
- **Lỗi tìm thấy / đã sửa:** điện thoại ngang chỉ phóng ×1 theo px CSS (nay Pixel 7 ×4 px thật, iPhone 13 ×5). Chữ "Nhận vũ khí" bị hộp S13 che. Khi viết M8: boss hạ lần đầu suýt không được cộng SP vì cờ thoại đã đổi trước (sửa bằng cờ riêng). GDD ghi EXP 29→30 "~4.460", tính đúng là 4461.
- **Kiểm tra:** `npm test` 287 test (thêm 14: scale 2, rpg 12), lint, format:check, build đạt. Chromium: canvas Pixel 7 1280 × 768 px thật, iPhone 13 ×5, desktop ×3 không đổi, Windows 125% ×4, nhấp nút trong canvas trúng ở mọi cấu hình; Pixel 7 chạm hộp thoại/Bỏ qua/Kết quả vẫn đúng. M8: hạ Thorna ở cấp 1 → "Lên cấp 2! +1 SP", máu tối đa 100 → 104, Kết quả "+120 (cấp 1 → 2)", "+2 SP", menu "cấp 2 · SP 2". Không lỗi console.
- **Còn dở:** cây kỹ năng rút gọn, module và ô theo cấp, Két giáp, loadout, Xưởng.
- **Tiếp theo:** người dùng chọn phạm vi cây kỹ năng rút gọn (đề xuất 3 nhánh × 3 kỹ năng dùng cơ chế đã có), rồi làm Xưởng (kỹ năng, đặt lại miễn phí, lưu SP đã tiêu). Vẫn chờ kết quả cổng Prototype 5 người (nay bản điện thoại hiển thị to hơn).

## 2026-11-14: Sprint 8, hội thoại boss và màn Kết quả (đọc đầu vào bằng graphify)

- **Nhánh / commit:** `ccr-9de01342-2046rb`.
- **Mục tiêu:** người dùng giao "làm tiếp plan", dùng graphify đọc dữ liệu đầu vào. Làm hai phần M10 còn thiếu của Vertical slice mà không cần bản đồ thật: hội thoại boss (thoại Thorna, cần cho S11) và màn Kết quả.
- **Đã làm:** cài `graphifyy`, dựng đồ thị repo (`graphify update .`, 1692 node, không cần khóa LLM), tra `graphify query/explain` để tìm P-UI-DIALOG, P-UI-PREP-RESULT, `09-Thoai-Warden.md`, đặc tả Thorna mục 5, kịch bản S11–S13, wireframe Dialogue/Result; tra thêm skill `dialogue-systems` trong đồ thị Game_Studio_Agent. Code: `03-Data/ui.json` + kiểm tra (`core/ui-config.ts`, `core/dialogue-config.ts`), `logic/dialogue/` (chọn biến thể theo số Warden đã hạ, DialogueRunner), `DialogueBox`, `logic/result/` + `ResultPanel`, `MenuNavigator` dùng chung (menu tạm dừng chuyển sang dùng), `world.elapsedSec`, `StageDef.result` (phòng Thorna), `remindOnResult` cho bước hướng dẫn.
- **File chính:** `03-Data/ui.json`, `03-Data/tutorial.json`, `game/src/core/{ui,dialogue,game}-config.ts`, `game/src/logic/{dialogue,result}/*`, `game/src/logic/hud/menu-cursor.ts`, `game/src/scenes/stage/{dialogue-box,result-panel,pause-menu}.ts`, `stage-scene.ts`, `game/tests/{dialogue,result,tutorial}.test.ts`.
- **Quyết định:** hộp mở thì trận đứng yên, không tự đóng (luôn bỏ qua được); S11/S12 chuyển thành hộp hội thoại (hiện cả khi tắt hướng dẫn), S13 kích hoạt khi nhận vũ khí; Kết quả mở sau 8 s kể từ khi thoại đóng; nút "Về menu" thay "Về Hub" tới khi Hub dùng được trên cảm ứng; `graphify-out/` vào `.gitignore` (sinh lại được).
- **Lỗi tìm thấy / đã sửa:** chạy thử thấy chữ HUD lờ mờ xuyên qua hộp thoại (nền đục lại), nút Bỏ qua nhỏ khi chạm (phóng to). **Chưa sửa, cần chốt:** điện thoại ngang ~360 px CSS chỉ được phóng ×1 (canvas 320 × 192 px CSS, khoảng 1/3 màn hình) vì hệ số nguyên tính theo px CSS.
- **Kiểm tra:** `npm test` 273 test (thêm 19), lint, format:check, build đạt. Chromium bàn phím: thoại trước trận (boss đứng yên), hạ Thorna → Thorna → NOVA → báo Vine Lash → S13 → Kết quả 8 s sau; Chơi lại thành trận đấu lại không thoại, Kết quả "Không có phần thưởng mới"; Về menu. Pixel 7 ngang: chạm hộp hiện hết/đóng, chạm Bỏ qua, lớp nút ẩn/hiện đúng, chạm Chơi lại màn. Không lỗi console.
- **Còn dở:** ChoicePanel, thoại NPC/Prologue, tự tiến, âm thanh biểu cảm, chân dung thật; Kết quả chưa có cấp/SP (M8), Data Chip, Memory Log/Két giáp, kỷ lục.
- **Tiếp theo:** (1) hỏi người dùng có sửa hệ số phóng theo px thiết bị trước đợt chơi thử 5 người không (ảnh hưởng trải nghiệm trên điện thoại); (2) chờ kết quả cổng Prototype; (3) trong lúc chờ: M8 RPG rút gọn (cấp, SP, Két giáp) để màn Kết quả có lên cấp.

## 2026-11-03: Sprint 7, TutorialManager

- **Nhánh / commit:** `claude/condense-plan-archive-logs-kqnyvb`.
- **Mục tiêu:** người dùng giao làm TutorialManager (việc code cuối của Vertical slice).
- **Đã làm:** `03-Data/tutorial.json` (13 bước Stage 1 S01–S13 theo kịch bản mục 4.2) + kiểm tra `core/tutorial-config.ts`. `logic/tutorial/` (thuần): `TutorialManager` (hàng đợi, `after`, `skipIfDone`, `cancelOn`, gợi ý theo giây/thất bại) và `TutorialSignals` (StageWorld → tín hiệu, thêm `LockedRoom.kinds`). Hộp lời thoại `TutorialBox`, nút cảm ứng nhấp nháy theo gợi ý, mục Bật/Tắt hướng dẫn ở menu tạm dừng, tiến độ lưu trong bản lưu (`tutorial.done/off`). Bật cho 4 phòng thử (`StageDef.tutorial: 'stage1'`).
- **File chính:** `03-Data/tutorial.json`, `game/src/core/tutorial-config.ts`, `game-config.ts`, `game/src/logic/tutorial/*.ts`, `game/src/scenes/stage/tutorial-box.ts`, `pause-menu.ts`, `stage-scene.ts`, `game/src/logic/save/save-data.ts`, `game/tests/tutorial.test.ts`.
- **Quyết định:** bước theo tín hiệu sự kiện, không theo tọa độ bản đồ (chưa được chốt màn trước cổng Prototype). Chưa làm Prologue P01–P13 và F01–F04 vì cần bản đồ Prologue. Màn xám không có hướng dẫn để giữ số liệu chơi thử. Lời thoại để thẳng tiếng Việt trong dữ liệu (khóa `tut.<ID>` và tiếng Anh làm khi có bản địa hóa).
- **Lỗi tìm thấy / đã sửa:** chạy thử thấy hạ boss khi lời S08 còn hiện thì S09/S10 vẫn hiện sau trận; thêm `cancelOn` (S08, S09) và `skipIfDone` (S10), có test.
- **Kiểm tra:** `npm test` 254 test (thêm 14 ở `tutorial.test.ts`), lint, format:check, build đều đạt. Chromium: chạm gai ở phòng thử màn chơi → S03, lưu `done: [S03]`; tắt hướng dẫn ở menu tạm dừng → lưu `off: true`; giả lập Pixel 7: hạ Thorna → S11, S12, S13 và nút VK > cùng nút vũ khí nhấp nháy; không có lỗi console.
- **Còn dở:** gợi ý bậc 3–4, minh họa bóng mờ, mục Trợ giúp, sự kiện đo lường; trên cảm ứng tên nút dài nên một số lời thoại thành 3 dòng.
- **Tiếp theo:** phần code Vertical slice đã đủ khung. Chờ người dùng báo kết quả chơi thử (Thorna/Golem, cổng Prototype 5 người). Trong lúc chờ, có thể làm: hộp hội thoại (thoại Thorna, cần cho S11), màn Kết quả, hoặc M8 RPG rút gọn của MVP (hỏi người dùng).

## 2026-11-03: Sprint 7, M10 HUD cơ bản

- **Nhánh / commit:** `claude/condense-plan-archive-logs-kqnyvb`.
- **Mục tiêu:** người dùng giao làm phần tiếp theo (M10 HUD cơ bản); phần chơi thử người dùng sẽ báo sau.
- **Đã làm:** `logic/hud/` (thuần): `buildHud` dựng mô hình HUD từ StageWorld, `MenuCursor`. HUD vẽ lại theo wireframe Main/HUDPC (máu kèm số, năng lượng, máu boss giữa trên, Core Bit gồm cả bản lưu, EXP, ô vũ khí PC, chừa chỗ nút II trên cảm ứng). Menu tạm dừng thay cho Esc về thẳng menu. Nút biểu tượng vũ khí cảm ứng (chạm = sau, vuốt trái = trước, nhãn là tên vũ khí): `controls.json` thêm nút `weapon` (`swipe: true`) và `swipeMinDp`, có kiểm tra.
- **File chính:** `game/src/logic/hud/*.ts`, `game/src/scenes/stage/stage-hud.ts`, `pause-menu.ts`, `stage-scene.ts`, `game/src/input/touch-overlay.ts`, `input-service.ts`, `game/src/core/controls-config.ts`, `03-Data/controls.json`, `game/tests/hud.test.ts`.
- **Quyết định:** HUD đọc mô hình thuần mỗi khung thay vì event bus (gợi ý trong P-UI-HUD), vì số liệu đổi mỗi bước. "Lắp module nhanh" và "Tùy chọn" hiện mờ tới khi có M8/Cài đặt. Thoát về menu (Hub mới là khung).
- **Lỗi tìm thấy / đã sửa:** ô vũ khí đè dòng hướng dẫn phím ở cạnh dưới (đã đẩy lên). Dòng M8–M18 trong bảng module của `CONTEXT.md` chưa được cập nhật ở phiên M11 (khoảng trắng đệm làm lệnh thay không khớp), đã sửa.
- **Kiểm tra:** `npm test` 240 test (thêm 9 ở `hud.test.ts`), lint, format:check, build đều đạt. Chromium: HUD trong trận Thorna, tạm dừng giữ trận đứng yên, thoát cần bấm hai lần, Esc tiếp tục; giả lập Pixel 7 ngang: chạm nút vũ khí đổi sang Vine Lash, nhãn đổi theo; không có lỗi console.
- **Còn dở:** safe-area tai thỏ, hội thoại, màn Kết quả, Cài đặt, bản đồ nhỏ (phần còn lại của M10).
- **Tiếp theo:** (1) người dùng chơi thử Thorna/Golem và cổng Prototype 5 người (sẽ báo); (2) code TutorialManager (`01-GDD/07-Kich-ban-huong-dan.md`).

## 2026-11-03: Sprint 7, M11 lưu cục bộ

- **Nhánh / commit:** `claude/condense-plan-archive-logs-kqnyvb`.
- **Mục tiêu:** người dùng đồng ý làm M11 (lưu cục bộ của Vertical slice).
- **Đã làm:** `logic/save/` (thuần): `SaveData` (boss đã hạ, checkpoint + bí mật theo màn, EXP, vũ khí boss, Core Bit, thời gian chơi, revision, savedAt; hỏng từng phần về mặc định), mã sao lưu `CV1.<base64url>.<FNV-1a>`, `SaveManager` (ghi theo thứ tự, không ghi đè bản của phiên bản mới hơn), `StageSave` (nối sự kiện StageWorld với bản lưu). Kho IndexedDB, dự phòng localStorage. `StageWorld` nhận `ownedWeapons`, `takenSecrets`, `bossDefeated`. Màn mới "Dữ liệu lưu" (menu S): tóm tắt, sao chép/nhập mã, xóa tiến trình; menu hiện tóm tắt bản lưu.
- **File chính:** `game/src/logic/save/*.ts`, `game/src/save/*.ts`, `game/src/scenes/save-scene.ts`, `stage-scene.ts`, `menu-scene.ts`, `preload-scene.ts`, `game/src/logic/world/stage-world.ts`, `game/tests/save.test.ts`.
- **Quyết định:** ghi ngay khi qua checkpoint/nhặt bí mật/nhận vũ khí/hạ boss; EXP và Core Bit cộng phần chênh lệch cả khi thoát màn (không mất, không trùng). Hạ boss thì lần sau vào lại từ đầu màn. Vũ khí boss dùng được ở mọi màn. Màn xám (cổng Prototype) không đọc, không ghi bản lưu. Cài đặt điều khiển tạm giữ ở `cv.controls`, gộp vào bản lưu khi làm cloud.
- **Lỗi tìm thấy / đã sửa:** không có.
- **Kiểm tra:** `npm test` 231 test (thêm 15 ở `save.test.ts`), lint, format:check, build đều đạt. Chromium: qua checkpoint ở phòng thử màn chơi → Esc → tải lại trang → vào lại đúng checkpoint 1; bảng Dữ liệu lưu vừa màn 740 × 360, mã sai báo lỗi, gõ phím trong ô không lọt xuống menu; không có lỗi console.
- **Còn dở:** cloud save (Backend, xung đột hai thiết bị), các nhóm dữ liệu của module chưa làm (SP, kỹ năng, skin, nhiệm vụ, kỷ lục).
- **Tiếp theo:** (1) người dùng chơi thử Thorna/Golem và cổng Prototype 5 người; (2) code M10 HUD cơ bản, rồi TutorialManager.

## 2026-11-03: Hỏi đáp, việc tiếp theo trong kế hoạch

- **Nhánh / commit:** `claude/condense-plan-archive-logs-kqnyvb`.
- **Mục tiêu:** người dùng hỏi công việc tiếp theo trong kế hoạch.
- **Đã làm:** đọc mục nhật ký mới nhất và bảng lộ trình, trả lời. Không đổi code.
- **Kiểm tra:** không áp dụng (chỉ hỏi đáp).
- **Tiếp theo:** không đổi so với mục bên dưới: (1) người dùng chơi thử phòng Thorna/Golem và cổng Prototype 5 người; (2) code M11 lưu cục bộ, rồi M10 HUD cơ bản, TutorialManager.

## 2026-11-03: Rút gọn kế hoạch, lưu trữ nhật ký cũ

- **Nhánh / commit:** `claude/condense-plan-archive-logs-kqnyvb`.
- **Mục tiêu:** người dùng yêu cầu rút gọn file kế hoạch và chuyển nhật ký cũ sang file lưu trữ để giảm token đầu phiên.
- **Đã làm:**
  - `01-Ke-hoach-lam-viec.md` rút từ khoảng 8,9 KB xuống khoảng 3,5 KB: giữ quy tắc chính và bảng lộ trình (cột trạng thái ngắn gọn); bỏ vòng lặp làm việc với ChatGPT, nhịp tuần, bảng rủi ro.
  - Nhật ký: 3 mục cũ (M6 Boss, hỏi đáp 2026-11-03, khung M7 2026-11-02) chuyển nguyên văn sang `luu-tru/06-Nhat-ky-phien-luu-tru.md`. File này thêm quy tắc giữ tối đa 3 mục, mỗi mục khoảng 15 dòng.
  - `CLAUDE.md`: thêm quy tắc lưu trữ, ghi rõ không đọc thư mục `luu-tru/` đầu phiên.
- **File chính:** `CLAUDE.md`, `04-Dev-Plan/01-Ke-hoach-lam-viec.md`, `04-Dev-Plan/06-Nhat-ky-phien.md`, `04-Dev-Plan/luu-tru/`.
- **Quyết định:** "plan.md" hiểu là `01-Ke-hoach-lam-viec.md` (repo không có file `plan.md`). Không đổi `game/CONTEXT.md` trong phiên này.
- **Kiểm tra:** chỉ đổi tài liệu, không đổi code; `npm run format:check` đạt.
- **Còn dở:** `game/CONTEXT.md` (khoảng 26 KB) là file lớn nhất được đọc đầu phiên, có thể rút gọn tiếp nếu người dùng muốn.
- **Tiếp theo** (giữ từ phiên M6):
  1. Người dùng: chơi thử phòng Thorna và Golem (phím B, G ở menu), ghi nhận xét để chỉnh `bosses.json`; chơi thử cổng Prototype với 5 người.
  2. Code: M11 lưu cục bộ (checkpoint, vật phẩm bí mật, Vine Lash đã nhận), M10 HUD cơ bản, TutorialManager.

## 2026-11-03: Sprint 6, M6 Boss (Thorna + Bramble Golem)

- **Nhánh / commit:** `ccr-b2db3ef4-uu41jr`.
- **Mục tiêu:** người dùng đồng ý làm M6: Thorna thật theo đặc tả Prologue & Stage 1 mục 5 và mini-boss Bramble Golem.
- **Đã làm:**
  - Đổi `GrayBoss` thành `Boss` (`src/logic/boss/boss.ts`), dùng chung cho boss xám và Thorna. `bosses.json` → `attacks` khai đòn nào dùng đòn đó; đòn có trong danh sách pha mà thiếu dữ liệu thì báo lỗi khi nạp.
  - **Thorna** (`03-Data/bosses.json`): HP 100, 3 pha tại 60% / 30%, pha 3 nhanh hơn 20%. Gai Quạt (5 gai xòe 60° ngang tầm người), Dây Quất (hộp ngang sát sàn dài 6 ô, cắt ngắn khi sát tường), Rễ Trồi (3 cột rễ mọc lần lượt trái → phải, vết nứt báo trước), Hoa Nở (12 hạt rơi, 3 khe an toàn, rồi choáng 2 s). Đi chậm về phía người chơi khi nghỉ.
  - Thưởng tách khỏi điểm yếu: `weakness` Ember Burst, `reward` Vine Lash, `rewardExp` 120, `rewardCoreBit` 80 (cộng một lần ở lần thắng đầu, đọc qua `world.exp` / `world.coreBits`; HUD hiện cả phần của boss).
  - **Bramble Golem** (`enemies.json`, `behavior: golem`): 60 máu, pha 1 giậm đất 0,7 s → 2 sóng đất 15 sát thương; từ ≤ 50% máu thì tung 3 hạt nổ (10 sát thương), báo trước 0,5 s rồi lao 4 ô. Chạy trong phòng khóa như kẻ địch thường; rơi 60 EXP và Core Bit.
  - Kiểm tra dữ liệu mới: `reward` phải bằng `weaponGranted` và `weakness` bằng `bossWeakness` của màn; `miniBoss` của màn đã làm phải có trong `enemies.json`; telegraph của mọi đòn Golem ≥ 0,4 s.
  - Phòng thử: `thorna-room.ts` (đấu trường 24 × 12 ô, 3 bục cao 3 ô, menu phím B) và `golem-room.ts` (phòng khóa 20 ô, phím G). `StageDef.boss` chọn boss; scene không còn cứng boss xám.
  - Hiển thị: Thorna màu xanh lục với báo trước riêng từng đòn (vạch gai, vạch dây sát sàn, vết nứt vàng, cột hạt); Golem nhấp nháy cam khi báo trước, đỏ khi lao.
  - Tài liệu: `game/README.md`, `game/CONTEXT.md`, bảng sprint trong `01-Ke-hoach-lam-viec.md`.
- **File chính:** `game/src/logic/boss/boss.ts`, `rain.ts`, `enemy-projectile.ts`; `game/src/core/boss-config.ts`, `enemy-config.ts`, `game-config.ts`; `game/src/logic/enemy/behaviors.ts`; `game/src/stages/thorna-room.ts`, `golem-room.ts`; `game/tests/thorna.test.ts`, `golem.test.ts`; `03-Data/bosses.json`, `enemies.json`.
- **Quyết định:**
  - Gai Quạt báo trước 0,6 s thay vì 0,5 s của đặc tả: pha 3 tăng tốc 20% sẽ còn 0,5 s, vẫn đạt luật "đòn boss ≥ 0,5 s". Số này là `[PLACEHOLDER]`, chỉnh sau playtest.
  - Rễ Trồi nhắm quanh chỗ người chơi đứng lúc bắt đầu báo trước (3 cột cách 3 ô); Hoa Nở thưa hạt (12 hạt) nên có thêm chỗ né ngoài 3 khe bắt buộc.
  - Bramble Golem làm thành kẻ địch (không dùng lớp Boss) để tái dùng phòng khóa, EXP và Core Bit có sẵn.
  - Đấu trường Thorna 24 ô rộng hơn khung 20 ô nên camera đi theo Kai trong đấu trường.
- **Lỗi tìm thấy / đã sửa:** boss giữ vận tốc đi bộ của lúc nghỉ khi vào báo trước nên trượt trong lúc báo trước (test Dây Quất bắt được). Đã đặt vận tốc về 0 khi báo trước.
- **Kiểm tra:** `npm test` 216 test (thêm 24: `thorna.test.ts`, `golem.test.ts`), `npm run lint`, `npm run format:check`, `npm run build` đều đạt. Chạy bản build bằng Chromium: vào phòng Thorna (boss xanh, gai bay, thanh máu có vạch pha) và phòng Golem (cửa khóa, "Còn 1 kẻ địch"); không có lỗi console.
- **Còn dở / chưa làm:** thoại trước/sau trận của Thorna (cần hệ thống thoại), 1 SP (cần hệ thống cấp, M8), phòng boss Stage 1 và đoạn C, chưa chơi thử cảm giác với người thật (thời gian thắng 60–90 s mới đo bằng mô phỏng, chưa đo bằng người).
- **Tiếp theo:**
  1. Người dùng: chơi thử phòng Thorna và Golem (phím B, G ở menu) xem cảm giác khe né, thời gian báo trước, độ khó; ghi nhận xét để chỉnh `bosses.json`.
  2. Code: M11 lưu cục bộ (checkpoint, vật phẩm bí mật, Vine Lash đã nhận), M10 HUD cơ bản, TutorialManager.

## 2026-11-03: Hỏi đáp, xác định việc tiếp theo

- **Nhánh / commit:** `ccr-b2db3ef4-uu41jr`.
- **Mục tiêu:** người dùng hỏi phần tiếp theo là gì.
- **Đã làm:** đọc mục nhật ký mới nhất (2026-11-02) và trả lời. Không đổi code.
- **Quyết định:** giữ nguyên lộ trình đã ghi ở mục "Tiếp theo" của phiên 2026-11-02.
- **Kiểm tra:** không áp dụng (không đổi code).
- **Tiếp theo:** (1) người dùng bật GitHub Pages và chơi thử cổng Prototype bằng bản build mới; (2) code M6 Thorna thật + Bramble Golem, rồi M11 lưu cục bộ, M10 HUD cơ bản, TutorialManager.

## 2026-11-02: Sprint 6, khung M7 Màn chơi

- **Nhánh:** `ccr-93d525c1-j97gfr` (từ `main` sau PR #5).
- **Mục tiêu:** đọc kế hoạch để chọn việc tiếp theo, rồi code Sprint 6 (tiếp Vertical slice), bắt đầu bằng M7 Màn chơi. Người dùng đặt quy tắc bắt buộc: mọi phiên phải tóm tắt và ghi lại những gì đã làm (đã đưa vào `CLAUDE.md` và file này).
- **Đọc kế hoạch:** Sprint 1–5 xong (M0–M5, boss xám, công cụ cổng Prototype, đo tự động đạt). Cổng Prototype **chưa** chơi thử với người thật (mục 7 của `05-Cong-Prototype.md` còn trống). Theo mục 6 của file đó, phần mã Vertical slice được làm song song; chỉ thiết kế màn Prologue/Stage 1 phải chờ qua cổng.
- **Đã làm:**
  - `StageLayout` chung; `StageWorld` nhận `layout`; `EnemyField` nhận danh sách kẻ địch thay vì ký hiệu chữ.
  - Cơ chế màn (`src/logic/world/stage-mechanics.ts` + `stage-world.ts`): checkpoint (lưu khi đi qua, hồi sinh 1 s, giữ Core Bit/EXP, vào lại từ checkpoint đã lưu), **hố** (−20 máu, về checkpoint, hết máu mới tính chết), **gai** (−30 máu, về chỗ đứng an toàn, bất tử, Spike Guard miễn nhiễm), **dây leo đu** (con lắc 2,4 s, lệch 3 ô, bệ chở người, nhảy khỏi bệ +10%, Xuống + Nhảy rơi xuyên), **phòng khóa** (đóng cửa khi vào, đếm kẻ địch còn lại, mở khi hạ hết, chết thì mở lại), **vật chắn** chỉ vỡ bằng đúng vũ khí, **vật phẩm bí mật**.
  - Vật lý Kai: hỗ trợ bệ di động (`Platform`) và `hitHazard`.
  - Dữ liệu: `03-Data/stages.json` thêm `mechanics` (mọi con số M7), có kiểm tra: hồi sinh ≤ 1,5 s, gai/hố không giết ngay Kai cấp 1 ở độ khó nặng nhất, dây không ngắn hơn biên độ.
  - Hiển thị: vẽ gai, cờ checkpoint, dây leo, cửa phòng khóa, vật chắn, bí mật; HUD "Còn N kẻ địch"; thông báo checkpoint/nhặt đồ; camera khóa trong phòng khóa.
- **Quyết định:**
  - Rơi hố không còn là chết (theo đặc tả Stage 1 mục 3): `world.falls` đếm riêng; nhật ký chơi thử vẫn tính rơi hố là một lần hỏng ở đoạn đó để so sánh được với số liệu cũ.
  - Sát thương gai/hố nhân `damageTaken` của độ khó như đòn kẻ địch.
  - Bất tử khi lướt không cứu khỏi gai; đang bất tử sau cú đánh thì chạm gai chỉ bị đưa về, không mất máu.
  - Thắng boss rồi ra khỏi phòng thì về checkpoint cuối, không về điểm xuất phát.
- **Lỗi tìm thấy / đã sửa:** **lỗi chết lặp có từ Sprint 3–5**: sau lần chết đầu tiên, sự kiện "chết" cũ còn trong `PlayerPhysics.events` nên Kai hồi sinh rồi chết lại mãi (đã tái hiện trên bản cũ: 7 lần chết trong 400 bước sau một cú đánh). Sửa: `respawn()` xóa sự kiện; thêm test. Bản build trên Pages trước bản này có lỗi đó, đã ghi chú trong `05-Cong-Prototype.md`.
- **Kiểm tra:** `npm test` 192/192 (thêm 20 test ở `tests/stage-mechanics.test.ts` và 1 test hồi sinh), `npm run lint`, `npm run format:check`, `npm run build` đều đạt. Chạy bản build bằng Chromium: vào phòng thử màn chơi, xem dây leo, phòng khóa (khóa cửa, khóa camera, đếm 2 kẻ địch), vật chắn và bí mật; không có lỗi console.
- **Còn dở / chưa làm của M7:** bản đồ thật Prologue và Stage 1 (chờ qua cổng Prototype), thang và dây leo đứng yên (cần leo trèo, thuộc M3), bệ dây di chuyển (đoạn B), lớp parallax, lưu checkpoint và vật phẩm bí mật (M11), Bramble Golem.
- **Tiếp theo:**
  1. Người dùng: bật GitHub Pages và chạy đợt chơi thử cổng Prototype với bản build mới (đã sửa lỗi chết lặp).
  2. Code: M6 Thorna thật (khung 3 pha đã có từ boss xám) + Bramble Golem, rồi M11 lưu cục bộ (checkpoint, vật phẩm bí mật), M10 HUD cơ bản, TutorialManager.
