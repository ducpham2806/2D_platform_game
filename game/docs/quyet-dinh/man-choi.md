# Màn chơi và cơ chế màn 3D (M7)

Trạm phản lực dùng [prototype3d.json](../../../03-Data/prototype3d.json) cho vị trí và kích thước bục, cổng, lõi và checkpoint. Nạp qua `prototype3d-config.ts`. Luật bố trí chiến dịch lấy từ GDD và kiểm lại trong bố trí 3D.

- Đặt checkpoint theo thứ tự tuyến và vùng kiểm trong không gian. Kiểm hồi sinh một lần, đúng vị trí và giữ tiến trình trong lượt.
- Hố và vùng nguy hiểm cần báo rõ ranh giới. Cửa phòng khóa và vật chắn dùng hình, trạng thái và thể tích nhất quán. Bệ di động chở Kai khi còn đứng trên mặt đỡ.
- Dùng chung đường tia cho báo đòn, hình vẽ và sát thương. Kiểm che chắn, phản xạ và điểm an toàn từ góc camera.

## Quy tắc gameplay dùng cho chiến dịch

- **Không cày bằng cách chết (rà soát 14/11/2026, E01, QB-20).** `stages.json → mechanics.enemyRewardOncePerRun: true`: mỗi kẻ địch (theo id trên bản đồ) chỉ cho EXP và Core Bit một lần mỗi lượt vào màn; dựng lại sau khi Kai chết thì hạ lại chỉ có thể rơi viên máu. `EnemyField` giữ tập id đã trả thưởng; Chơi lại (StageWorld mới) làm mới tập này.
- **Dữ liệu Stage 2–4 dùng chung (ST-15-01a, 15/11/2026).** `stages.json`: `expBudget`, `enemyRewardMul {exp, coreBit}` (≥ 1, bắt buộc với màn có `expectedMin`); thưởng kẻ địch thường = round(base × (hệ số màn × hệ số độ khó)), mini-boss của màn không nhân (`StageReward.exempt`), boss nhân độ khó như cũ; StageScene lấy theo `def.campaign`. `mechanics.minTelegraphSec`, `laser`, `mirror`, `sensor` đã nạp và được dùng từ ST-15-02. Prism Beam có dữ liệu `beam` và được cấp từ ST-15-03. Kiểm lúc nạp: ngân sách năng lượng 14 ± 15% và sức mạnh khắc chế ≥ 12/s (`weapons.json → balance`, ở `energyMax` gốc), trần đòn boss theo màn (`bosses.json → rules.maxAttackDamage`, cả Thử thách), laser không chết một đòn, EXP cộng dồn nằm trong cấp khuyến nghị màn kế. Σ EXP ± 5% (`logic/stage/stage-exp.ts`) dùng khi có bản đồ. Dữ liệu kẻ địch, mini-boss, boss Stage 2 vào cùng Story làm hành vi của chúng.

- **Phòng thử laser Stage 2 (ST-15-02, 21/11/2026).** Đường tia gặp vật chắn hoặc mặt phản xạ của gương. Các nguồn giữ đường tia giữa các bước. Thay góc gương hoặc đổi trạng thái cửa/vật chắn thì tính lại ở bước kế tiếp. Renderer vẽ trực tiếp hộp sát thương khi bật, dùng đường tâm đó cho vạch báo 1 px.
  - Nguồn theo nhịp bắt đầu ở lần báo đầy đủ kế tiếp theo độ lệch pha. Tia theo nhịp đẩy Kai vuông góc và ghi lần trúng theo xung. Tia liên tục đưa Kai về nền an toàn gần nhất; khi chỗ cũ vừa bị tia chiếu, dò ngang trên cùng cao độ mà không xuyên tường.
  - Gương hấp thụ Arc Cannon; đạn nạp đủ ngưỡng mới đổi góc. Cảm biến cần một khoảng sáng liên tục. Hồi sinh trả gương và tiến độ cảm biến về ban đầu, giữ cửa đã mở trong lượt. Dữ liệu đặt cảm biến tham chiếu cửa bằng `door`.
  - Góc, vị trí trong phòng thử dùng để kiểm cơ chế. Bố cục bản đồ chiến dịch kiểm đường chính ở ST-17-02.

- **Prism Beam (ST-15-03, 21/11/2026).** Dùng đường tia theo hướng nhìn lúc bắn. Va chạm xét theo thứ tự từng đoạn. Tia gây sát thương tức thời một lần mỗi mục tiêu và giữ vệt theo `activeSec`. Khiên Lính Kén chặn tới mặt trước, tính một lượt mòn khiên (QB-16, QB-18). Dùng đoạn đã cắt để vẽ vệt và xét cảm biến, rễ khô. Một xung vào cảm biến mở cửa ngay. Tia dừng ở rễ trong phát đốt rễ, đường phía sau thông từ phát sau.
- **Dữ liệu băng (ST-15-01b, 21/11/2026).** `mechanics.coolant.frozenSteps` là số nguyên dương dùng ở ST-15-04. `mechanics.ice` có gia tốc và giảm tốc dương, dùng ở ST-15-08b. `mechanics.crumble` có hai mốc nứt tăng dần giữa lúc kích hoạt và lúc vỡ, dùng ở ST-15-08a. Frost Shard có `behavior.type = "shard"` và được kiểm ngân sách từ lúc nạp; Loadout cấp khi ST-15-04 triển khai đạn và `freezeSec` (QB-19).

- **Frost Shard và dòng làm mát (ST-15-04, 21/11/2026).** Đạn băng gây sát thương một lần và gọi `Enemy.disable` theo QB-19 nếu địch còn sống. `disabledSec` lấy thời gian lớn hơn, đồng hồ chạy ngoài tầm AI. Trong lúc vô hiệu, địch không đi, tấn công hay gây sát thương chạm thân. Lính Kén vẫn có khiên. Golem miễn vô hiệu; boss dùng choáng điểm yếu riêng.
  - Frost Shard chạm vùng dòng lỏng thì dừng và tạo các mặt đỡ một chiều trên độ cao chia đều. Dòng đã đông cho đạn đi qua. Các bậc giữ qua hồi sinh, làm mới khi chơi lại. Vị trí lối Két Thân Mk I chốt cùng phòng 3D Stage 2.

- **Dữ liệu Stage 4 (ST-15-01c, 21/11/2026).** `mechanics.wind` kiểm mốc báo trước và thời gian đổi dần trong mỗi chu kỳ. `mechanics.cloud` mô tả bệ một chiều và tốc độ trôi. `crumble.sink` dùng chung hai mốc nứt với băng vỡ, cả hai phải xảy ra trước khi bệ chìm. Bệ dùng từ ST-15-08a và gió từ ST-15-08b.
- **Gale Cutter và Két Tay Mk I (ST-15-05).** Lưỡi bay thẳng từ tâm Kai, quay đầu khi hết tầm hoặc gặp vật chắn, rồi hướng về vị trí hiện tại của Kai và xuyên địa hình. Đổi vũ khí vẫn giữ lưỡi trong lượt. Chết hoặc rơi hố thì thu hồi. Đo sức mạnh khắc chế theo chu kỳ đón lưỡi khi làm Terra ở Alpha.
  - Q4 dùng nhãn nguồn địch thường do nơi bắn gắn lúc tạo đạn, độc lập với nhãn đo lường. Hủy `enemyShot` và `bomb` trước bước gây sát thương cho Kai. Giới hạn hai viên tính cả hai chiều. Mỗi chiều chỉ xét một lần trên mỗi mục tiêu. Khiên chặn mặt trước; QB-31 làm tan lưỡi nếu chạm boss đang bất tử đổi pha.
  - Phòng thử có vật chắn `requiresWeapon: "Gale Cutter"` và bí mật Két Tay Mk I. Vật chắn giữ trạng thái qua hồi sinh. Vị trí chính thức của Két ở ST-17-03, phần thưởng khi hạ Aeris ở ST-15-12.

- **Bục băng và mây (ST-15-08a, 22/11/2026).** Kai chạm mặt đỡ trước khi băng nứt hoặc mây chìm. Đồng hồ tiếp tục dù Kai rời bệ. Mây chìm chở Kai tới nền hoặc hết bản đồ. Tính 4 s từ lúc vỡ hay bắt đầu chìm và chờ vị trí gốc trống. Tới checkpoint sau khi chết hoặc rơi hố thì dựng lại bệ và đưa mây trôi về đầu đường.
  - Băng vỡ dùng mặt đỡ một chiều. Khi bục vỡ, địch đất đang mất mặt đỡ rơi, đáp lên sàn bên dưới hoặc mất dưới đáy. Trường hợp sau chỉ thưởng EXP một lần theo QB-20. Kai đứng trên băng vỡ hoặc bệ di động không chạm checkpoint theo QB-40.
  - Bệ mây trôi phản xạ phần quãng đường dư ở đầu mút và giữ tốc độ trên đường chéo. Bệ mây chìm và trôi dùng `Platform` của dây leo và thao tác Xuống + Nhảy sẵn có.
