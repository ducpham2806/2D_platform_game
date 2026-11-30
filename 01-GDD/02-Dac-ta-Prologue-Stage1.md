# Đặc tả chi tiết: Prologue & Stage 1 (Verdant Gardens)

Đặc tả nhịp, cơ chế và nội dung cho hai màn 3D đầu: Prologue (\~4 phút) và Stage 1 kèm boss Thorna (\~10 phút). Mọi con số đánh dấu `[PLACEHOLDER]` cần chỉnh sau playtest. Dựng bố trí theo chiều sâu và kiểm cự ly theo chuyển động thực tế của Kai.

## 1. Tổng quan hai màn

| Hạng mục | Prologue | Stage 1: Verdant Gardens |
| --- | --- | --- |
| Thời lượng | \~4 phút | \~10 phút (người chơi trung bình) |
| Mục tiêu học | Chạy, nhảy, bắn, bắn nạp, lướt | Bám tường, né mẫu đòn, đọc telegraph, nhận vũ khí boss |
| Kẻ địch | Drone Lính, Tháp Pháo Tập Sự | 4 loại (Drone Lính, Bướm Sắt, Tháp Gai, Lính Kén; mục 4), mini-boss Bramble, boss Thorna |
| Checkpoint | 1 (giữa màn) | 4 ở Thường (sau mỗi đoạn A–D); Thử thách bỏ CP1, Cốt truyện thêm checkpoint (`11-Do-kho.md` mục 2.4) |
| Phần thưởng | Mở Hub Arkon, gặp Mira | Vine Lash, Memory Log 1, 1 Két giáp (cần Prism Beam), EXP |
| Cấp khuyến nghị | 1 | 2–4 |
| Độ khó | Không có độ khó (số như Thường) | Cốt truyện, Thường, Thử thách (`11-Do-kho.md`); số trong tài liệu này là của Thường |

## 2. Prologue: Nova Prime bị tấn công

Mục tiêu: người chơi thấy mình giỏi trong 30 giây đầu và biết đủ năm động tác cốt lõi trước khi ra khỏi phòng thí nghiệm. Không có chữ hướng dẫn dài: mỗi cơ chế được dạy bằng một tình huống, kèm biểu tượng nút hiện đúng lúc.

Mã bước P01–P13 theo `07-Kich-ban-huong-dan.md` mục 3.2.

| Thời điểm | Nhịp (mã bước) | Cơ chế dạy | Thiết kế |
| --- | --- | --- | --- |
| 0:00–0:20 | Kai tỉnh dậy (P01) | Chạy | Cảnh tỉnh ngắn, NOVA nói, biểu tượng nút di chuyển; không kẻ địch |
| 0:20–0:45 | Khe sàn (P02–P03) | Nhảy, nhảy biến thiên | Khe có sàn an toàn và hai mặt đáp lệch chiều sâu. Tăng dần cao độ ở đoạn kế tiếp để dạy đọc bóng chân và mép bục |
| 0:45–1:10 | Hộp phế liệu (P04) | Bắn | Thùng chắn đường, bắn 2 phát để phá; Core Bit rơi ra |
| 1:10–1:50 | Drone đầu tiên (P05) | Chiến đấu cơ bản | Drone Lính chậm, xuất hiện từ xa, **chưa gây sát thương** (vô hại tới hết P09); thắng được ngay lần đầu |
| 1:50–2:20 | Tường và drone bay (P06–P07) | Nhảy + bắn trên không | Drone bay trên tầm đứng của Kai, vẫn vô hại; **checkpoint 1** ở cuối nhịp (P07) |
| 2:20–2:50 | Khối chắn cam (P08) | Bắn nạp | Khối cần 1 phát nạp để phá; NOVA gợi ý giữ nút bắn; hiệu ứng ánh sáng rõ |
| 2:50–3:05 | Hành lang đạn huấn luyện (P09) | Lướt | Hành lang hẹp buộc lướt qua khe đạn; đạn huấn luyện chỉ đẩy lùi, chưa gây sát thương |
| 3:05–3:20 | Tháp pháo tập sự (P10–P11) | Không dạy thao tác mới: đọc telegraph, né bằng nhảy và lướt đã học | Sau một khoảng nghỉ ngắn; tháp bắn đạn lặp, telegraph 0,8 s; **từ P10 kẻ địch gây sát thương thật** (10 máu); vật phẩm hồi máu hiện sau lần mất máu đầu (P11) |
| 3:20–3:50 | Tiền sảnh (P12) | Cốt truyện | Cutscene ≤ 8 giây (bỏ qua được): Vex xuất hiện, bắn một phát vào cột |
| 3:50–4:00 | Thoát ra (P13) | Chuyển cảnh | Kai rời phòng thí nghiệm; tiêu đề màn, mở Hub Arkon |

**Quy tắc vô hại (P01–P09, tới hết Hành lang đạn huấn luyện):** không có hố chết, kẻ địch và đạn huấn luyện gây 0 sát thương (chỉ đẩy lùi), nên không mất máu. Cờ `harmless` gắn theo đoạn trên bản đồ, phủ P01–P09. Sát thương thật bắt đầu từ P10 (Tháp pháo), nơi không dạy thao tác mới (GDD chính mục 12). Chết từ P10 trở đi thì hồi sinh tại checkpoint trong 1 giây.

**Kịch bản thoại chính** (mỗi lần tối đa 3–4 dòng, có nút bỏ qua; giọng theo `08-Giong-nhan-vat.md`):

- NOVA (0:05): "Khởi động lại... xong. Kai, nghe rõ không? Tôi là NOVA."
- Kai: "Tôi... không nhớ gì cả."
- NOVA: "Không sao, tôi nhớ hộ cậu. Chân cậu có điện rồi, đi về phía cửa."
- NOVA (0:50): "Pháo tay còn nguội. Bắn thử vào thùng kia."
- NOVA (2:25): "Khối này dày quá. Giữ nút bắn cho Arc tích điện, rồi thả."
- Vex (3:30): "Unit-K... vậy là chúng vẫn chọn mày."
- Kai: "Ai vậy?" NOVA (ngập ngừng): "Tôi... không có dữ liệu về người này."

## 3. Stage 1: Verdant Gardens

Chủ đề: khu vườn sinh học bị Eclipse biến dị, ánh sáng xanh lục trên nền tối. Người chơi chọn được Stage 2–8 sau khi hoàn thành màn này.

| Đoạn | Thời lượng dự kiến | Nội dung chính | Kẻ địch | Cơ chế mới | Checkpoint |
| --- | --- | --- | --- | --- | --- |
| **A. Lối vào vườn** | \~2 phút | Tuyến cao dạy bám tường, thang và dây leo đứng yên | Drone Lính ×3, Bướm Sắt ×2 | Bám tường, nhảy tường | CP1 cuối đoạn |
| **B. Rừng dây leo** | \~2,5 phút | Dây leo đu bắc qua bẫy gai; platform dây di chuyển | Tháp Gai ×2, Bướm Sắt ×3 | Dây leo đu, bẫy gai | CP2 cuối đoạn |
| **C. Nhà kính** | \~2,5 phút | Phòng khóa cho đến khi diệt hết kẻ địch; mini-boss ở cuối | Lính Kén ×2, Drone Lính ×2, Bramble Golem | Bắn nạp phá khiên, phòng khóa | CP3 trước mini-boss |
| **D. Hành lang rễ cây** | \~1,5 phút | Tổng hợp bám tường, dây leo và lướt | Hỗn hợp (1 mỗi loại + Drone ×2) | Không có cơ chế mới | CP4 trước cửa boss |
| **Phòng boss** | \~1,5 phút | Thorna, bục tránh đòn theo chiều cao và chiều sâu | Thorna | Không | Hồi sinh trong phòng boss, kẻ địch phụ không hồi |

**Cơ chế môi trường**

- **Dây leo đu:** chu kỳ lắc 2,4 s, biên độ 3 tile; người chơi đứng trên được mang theo, nhảy khỏi dây được cộng 10% lực nhảy `[PLACEHOLDER]`.
- **Thang và dây leo đứng yên (đoạn A):** leo 3 ô/s; không bắn được khi đang leo; nhảy rời thang hoặc dây được 2 ô `[PLACEHOLDER]`. **Cần Story** (chưa có trong dữ liệu; đề xuất `player.json → climb`).
- **Platform dây di chuyển (đoạn B):** chạy 2 ô/s, dừng 0,5 s ở mỗi đầu mút `[PLACEHOLDER]`. **Cần Story** (chưa có trong dữ liệu; đề xuất `stages.json → mechanics.movingVine`).
- **Bẫy gai (Thường):** gây 30 sát thương và đưa người chơi về ô an toàn gần nhất, có bất tử 1 giây; module Spike Guard miễn nhiễm. Gai không giết ngay.
- **Phòng khóa:** cửa đóng khi vào, mở khi diệt hết kẻ địch; có biểu tượng đếm số kẻ địch còn lại.
- **Hố rơi:** rơi dưới ngưỡng hồi sinh thì mất 20 máu và về checkpoint gần nhất.

**Bí mật và thu thập**

| Mục | Vị trí | Cách mở |
| --- | --- | --- |
| Memory Log 1 | Phòng bí mật đoạn B | Bám tường lên nhánh cao, không cần vũ khí |
| Két giáp: Đầu Mk I | Phòng bí mật đoạn C | Cần **Prism Beam** (từ Stage 2: Prism Institute) để đốt rễ khô chắn phòng; quay lại sau |
| Nano Cell | Phòng bí mật đoạn D | Lướt qua khe gai hẹp |
| 5 Hạt Giống Phát Quang | Rải trong đoạn A–D, mỗi hạt có cột sáng mờ nhìn thấy từ đường chính (MVP không có bản đồ nhỏ) | Nhiệm vụ phụ nhận ở Bảng Nhiệm Vụ, mở sau boss 3 (`15-Nhiem-vu-phu.md`); hạt chỉ xuất hiện khi nhiệm vụ đang làm, quy tắc đặt ở `15-…` mục 2.8; người chơi quay lại Stage 1 để nhặt |

Phần thưởng nhiệm vụ phụ "Hạt giống thất lạc": 1 Data Chip và module Magnet Core.

**Nano Cell** (luật đầy đủ ở GDD chính mục 5.3; mọi số `[PLACEHOLDER]`, **cần Story**, chưa có trong dữ liệu): đây là Nano Cell đầu tiên, tối đa 4 cho cả game. Mỗi cái hồi 40% máu tối đa (Nano Cell Cap tối đa: 80%). Dùng bằng nút riêng (hành động `heal`: phím H, tay cầm RT, chạm biểu tượng dưới thanh máu), khóa thao tác 0,4 s; đầy máu thì không dùng được. Nạp đầy khi vào màn mới; chết không nạp lại.

## 4. Kẻ địch

HP kẻ địch tính bằng số phát Arc Cannon ở sát thương gốc; máu người chơi cấp 1 là 100. Mọi chỉ số lưu trong tệp cấu hình (JSON), không viết cứng trong mã.

| Kẻ địch | HP | Sát thương | Hành vi | Telegraph | EXP | Core Bit |
| --- | --- | --- | --- | --- | --- | --- |
| Drone Lính (Prologue) | 2 | 10 (0 ở P01–P09) | Đi tuần 1,5 tile/s, bắn 1 viên khi người chơi trong 6 tile, hồi 2 s giữa các phát | Nhấp nháy đỏ 0,4 s | 4 | 1 |
| Tháp Pháo Tập Sự | 4 | 10 | Cố định, bắn 1 viên mỗi 2 s | Sáng lên 0,8 s | 6 | 2 |
| Drone Lính | 3 | 8 | Như trên, hồi 1,5 s giữa các phát | Nhấp nháy đỏ 0,4 s | 6 | 2 |
| Bướm Sắt | 2 | 6 | Bay sóng sin biên độ 2 tile, thả hạt nổ mỗi 2,5 s | Phình ra 0,5 s | 8 | 3 |
| Tháp Gai | 6 | 10 | Cố định, bắn 3 gai quạt 30° mỗi 2,2 s | Co lại 0,6 s | 10 | 4 |
| Lính Kén | 8 | 12 | Khiên phía trước chặn đạn thường; bắn nạp phá khiên (2 phát); lao tới 3 tile | Khiên sáng 0,5 s trước khi lao | 14 | 6 |
| Bramble Golem (mini-boss) | 60 | 15 (đập), 10 (hạt) | Pha 1: đập đất tạo sóng 2 bên; pha 2 (dưới 50%): thả 3 hạt nổ rồi lao 4 tile | 0,7 s (đập, hạt); 0,5 s (lao) | 60 | 30 |

Quy tắc chung: mọi đòn có telegraph ≥ 0,4 s; không có kẻ địch xuất hiện sát người chơi (khoảng cách xuất hiện ≥ 6 tile); kẻ địch rơi vật phẩm hồi máu theo xác suất 8% (không rơi khi người chơi đầy máu) `[PLACEHOLDER]`.

Số liệu và hành vi nằm ở `03-Data/enemies.json` (game kiểm tra telegraph ≥ 0,4 s và không đòn nào chết ngay mỗi khi nạp dữ liệu). Cách hiểu khi làm M5 `[PLACEHOLDER]`:

- **Drone Lính** bay lơ lửng đi tuần, bắn nhắm vào người chơi (Prologue cần drone bay cao 3 tile). Bản Prologue chậm hơn và có cờ "vô hại" (`harmless`) gắn theo đoạn trên bản đồ, phủ P01–P09 (mục 2).
- **Lính Kén:** "2 phát" là 2 phát nạp đầy làm vỡ khiên; bắn từ phía sau thì trúng ngay. Người chơi đứng sau lưng quá 0,8 s thì nó quay lại. Nó không bước khỏi mép gờ.
- **Core Bit** rơi thành tối đa 3 viên phải nhặt (để module Magnet Core có ý nghĩa), biến mất sau 10 s; EXP cộng ngay khi hạ. Viên hồi máu hồi 20 máu, biến mất sau 8 s.
- Kẻ địch chỉ hoạt động khi người chơi cách trong 12 tile theo chiều ngang (`activeRangeTiles`) và 7 tile theo chiều dọc (`activeRangeTilesY 7`). Kẻ địch chỉ bắt đầu báo trước đòn khi nằm trong khung camera thu vào 1 tile mỗi cạnh (`attackRequiresOnScreen`), để Tháp Gai không bắn từ ngoài màn hình. Hai luật này **cần Story** (dữ liệu hiện chỉ có tầm ngang). Khi người chơi hồi sinh ở checkpoint, mọi kẻ địch dựng lại; Core Bit và EXP đã nhặt vẫn giữ. Kẻ địch đã hạ trong lượt vào màn này không cho lại Core Bit và EXP, chỉ còn rơi viên máu (`stages.json → mechanics.enemyRewardOncePerRun`).

## 5. Boss Thorna

**Chủ đề:** Warden của Vườn Sinh Học, một cây khổng lồ có lõi máy. Đây là boss đầu tiên nên mẫu đòn rõ ràng, khe né rộng, và có thể thắng chỉ bằng Arc Cannon.

| Thông số | Giá trị `[PLACEHOLDER]` |
| --- | --- |
| HP | 250 (đơn vị phát Arc Cannon gốc). Bản đầu ghi 100, đổi 14/11/2026: Arc Cannon bắn 7,5 phát/giây nên 100 máu chỉ là khoảng 15 s bắn, không khớp mục tiêu cũ 60–90 s. Mô phỏng bot không né: 100 máu thì thắng sau 15 s; 250 máu thì thua ở cấp 4, kể cả build Core đủ bậc (`game/tests/power-cap.test.ts`). Rà soát 14/11/2026 giữ 250 máu và đổi thời gian trận mục tiêu thành 45–65 s (dòng dưới) |
| Đấu trường | Sàn vòng quanh boss và các bục lệch theo chiều sâu. Giữ rõ chân boss, vùng báo đòn và mặt đáp từ góc chơi. |
| Điểm yếu | Ember Burst (từ Stage 8, dùng ở trận tái đấu trong Citadel): 2,5× sát thương và choáng 0,5 s. Lần đầu luôn đánh bằng Arc Cannon |
| Thắng chỉ bằng Arc Cannon | Có, thời gian dự kiến 45–65 giây với người né được (cấp 4: 7,40 × 1,06 ≈ 7,84 sát thương/s, bắn 50–75% thời gian) |
| Phần thưởng | Vũ khí Vine Lash, 120 EXP, 80 Core Bit, 1 SP |

| Pha | Ngưỡng máu | Chiêu | Telegraph | Sát thương | Cách né |
| --- | --- | --- | --- | --- | --- |
| 1 | 100–60% | **Gai Quạt:** bắn 5 gai quạt 60° ngang tầm người, mỗi 2 s | Thân sáng xanh 0,6 s (pha 3 tăng tốc 20% còn 0,5 s) | 12 | Nhảy qua hoặc lướt |
| 1 | 100–60% | **Dây Quất:** vung dây ngang mặt đất, tầm 6 tile | Dây rung 0,6 s | 15 | Nhảy cao, đứng bục |
| 2 | 60–30% | Giữ hai chiêu trên, thêm **Rễ Trồi:** 3 cột rễ mọc từ sàn, lần lượt trái sang phải | Vết nứt trên sàn 0,7 s | 15 | Di chuyển liên tục, lên bục |
| 3 | Dưới 30% | Tốc độ +20% và **Hoa Nở** (đòn đỉnh): co lại 1 s, nở ra phát tán 12 hạt rơi sau 1,5 s | Co lại 1 s, hạt bay lên trước | 18 | Có 3 khe an toàn; sau đòn này Thorna choáng 2 s (cửa sổ tấn công) |

**Quy tắc thiết kế boss:** không có đòn nào gây quá 18 sát thương; không tung hai đòn trong cùng một lúc ở pha 1; luôn có khe né; khi người chơi chết, hồi sinh trong phòng boss sau 1 giây với máu đầy.

**Vũ khí Vine Lash:** roi dây quét ngang tầm 4 tile, sát thương 2× Arc Cannon, tốn 4/28 thanh năng lượng mỗi lần; kéo được thùng và móc dây leo, cắt được dây leo chắn đường ở các màn sau.

**Thoại trước trận:** Thorna: "Vườn của ta đang khát. Ngươi đến để cho nó uống... hay để chặt nó?"

**Thoại sau trận (hạt giống cốt truyện):** Thorna: "Ngươi... không phải đến để chữa cho ta. Hãy hỏi AEGIS... ai đã ra lệnh." Thorna tan thành hạt sáng, Kai nhận Vine Lash, NOVA: "Trong này còn mã của Thorna... lạ thật, tôi thấy nó quen."

## 6. Cân bằng

Mốc EXP tích lũy theo công thức mục 6.1 của GDD chính (làm tròn từng cấp như code): cấp 2 tại 40, cấp 3 tại 146, cấp 4 tại 332. Ngân sách EXP các màn sau: `10-He-thong-RPG-Xuong.md` mục 0.

| Chỉ số | Mục tiêu `[PLACEHOLDER]` |
| --- | --- |
| EXP nhận ở Prologue | \~25 |
| EXP nhận ở Stage 1 (gồm mini-boss và boss) | \~350, người chơi chạm cấp 4 ở cuối màn |
| Core Bit Stage 1 | \~225 (gồm rương và thùng), đủ mua 1 booster hoặc 1 upgrade cấp 1 sau Stage 2 |
| Điểm kỹ năng (SP) nhận được | 4 (3 từ cấp 2–4, 1 từ boss) |
| Số lần chết trung bình | Prologue ≤ 0,3; Stage 1 từ 3 đến 6; Thorna từ 1 đến 3 lần thử đầu |
| Thời lượng | Prologue 4 phút; Stage 1 khoảng 10 phút (A 2, B 2,5, C 2,5, D 1,5, boss 1,5) |
| Tỷ lệ hoàn thành | Prologue ≥ 90%; Stage 1 ≥ 70% ở phiên đầu |
| Sát thương nhận trung bình mỗi đoạn | ≤ 40% thanh máu khi chơi trung bình |

Quy tắc điều chỉnh: nếu quá 30% người thử chết ở cùng một điểm, nới khe né hoặc thêm checkpoint trước khi chỉnh chỉ số kẻ địch.

## 7. Tài nguyên cần dựng

| Loại | Danh sách | Ghi chú |
| --- | --- | --- |
| Nhân vật Kai | Model, rig và clip đứng yên, chạy, nhảy, lướt, bám, bị đánh, bắn, nạp và hồi sinh | Blender và GLB theo manifest |
| Kẻ địch | Drone Lính, Tháp Pháo Tập Sự, Bướm Sắt, Tháp Gai, Lính Kén, Bramble Golem (mỗi loại: đứng, di chuyển, tấn công, trúng đòn, chết) | Dáng và hiệu ứng báo đòn riêng |
| Boss Thorna | Đứng, Gai Quạt, Dây Quất, Rễ Trồi, Hoa Nở, choáng, trúng đòn, chết | 3 pha dùng chung model, đổi dáng và màu lõi |
| Môi trường 3D | Kit phòng thí nghiệm và vườn. Dây leo, gai, thùng, vật chắn và cửa có model và thể tích tương ứng | Dung lượng Stage 1 ≤ 8 MB |
| UI | Biểu tượng nút (cảm ứng, bàn phím, tay cầm), thanh máu, thanh năng lượng, hộp thoại, tiêu đề màn | Nút cảm ứng ≥ 48 dp |
| Cutscene | Bóng dáng Vex, cảnh Kai tỉnh dậy | Bỏ qua được |
| SFX | Bắn, nạp (3 mức), lướt, nhảy, đáp, bị thương, phá thùng, nhặt Core Bit, telegraph kẻ địch/boss, boss chết. Danh sách id và quy cách: `12-Am-thanh.md` mục 2 | Mỗi vũ khí một âm sắc |
| Nhạc | Prologue (hồi hộp, \~90 BPM), Stage 1 (\~120 BPM), bản boss chung 3 lớp theo pha (\~140 BPM; nhạc riêng Thorna từ Alpha), jingle thắng. Chi tiết: `12-Am-thanh.md` mục 3 | Chiptune pha synth |

## 8. Tiêu chí nghiệm thu

- [ ] Chạy, nhảy, lướt, bắn, bắn nạp đúng thông số mục 5.1 của GDD chính.
- [ ] Prologue hoàn thành trong 3–5 phút bởi tester lần đầu, ≥ 90% không cần trợ giúp.
- [ ] Prologue P01–P09 không mất máu (Drone và đạn huấn luyện chỉ đẩy lùi); sát thương thật bắt đầu từ P10.
- [ ] Mỗi cơ chế mới có tình huống dạy riêng; biểu tượng nút đúng theo nền tảng (cảm ứng, bàn phím, tay cầm).
- [ ] 4 checkpoint của Stage 1 hoạt động, hồi sinh ≤ 1,5 giây, giữ nguyên Core Bit và EXP.
- [ ] Mọi đòn kẻ địch có telegraph ≥ 0,4 giây; đòn boss ≥ 0,5 giây; mọi telegraph có âm báo (`12-Am-thanh.md`).
- [ ] Thorna đúng 3 pha tại 60% và 30% máu; Ember Burst gây 2,5× (kiểm tra bằng bản debug); thắng được chỉ với Arc Cannon.
- [ ] Nhận được Vine Lash, Memory Log 1, Nano Cell; Két giáp chỉ mở được khi có Prism Beam.
- [ ] Nano Cell dùng bằng nút `heal`, hồi 40% máu tối đa, khóa thao tác 0,4 s, không dùng được khi đầy máu, nạp đầy khi vào màn, không nạp lại khi chết (cần Story).
- [ ] Bẫy gai gây 30 sát thương, đưa về ô an toàn, Spike Guard miễn nhiễm.
- [ ] Cảm ứng: bố cục nút tùy chỉnh và được lưu; 60 FPS trên điện thoại tầm trung; Stage 1 tải ≤ 8 MB.
- [ ] Thoát giữa màn rồi vào lại về đúng checkpoint; mã sao lưu khôi phục đúng checkpoint (MVP chỉ lưu cục bộ, cloud save ở Beta).
- [ ] Với 10 playtester: số lần chết, thời lượng và EXP nằm trong ±25% mục tiêu ở mục 6.
