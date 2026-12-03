# EP-22 · Platformer 3D

Hướng sản phẩm theo [ADR-003](../adr/ADR-003-platformer-3d-threejs.md). Các mốc dưới đây theo dõi điều khiển theo chiều sâu, khả năng đọc địa hình, asset và kiểm trên thiết bị thật.

| Mã | Phạm vi | Trạng thái |
| --- | --- | --- |
| ST-22-06 | Trạm phản lực, camera 3/4, Kai low-poly và kit địa hình | Hoàn tất bản thử ngày 23/11/2026 |
| ST-22-07 | Đo tải, FPS và độ rõ điểm đáp của Trạm phản lực trên điện thoại thật | Tạm hoãn lượt đo |
| ST-22-07a | [Phản hồi G1 trong biểu mẫu Trạm phản lực](ST-22-07a-g1-feedback.md) | Đã kiểm 03/12/2026 |
| ST-22-08 | Model Thorna và trận tập trong đấu trường Verdant 3D | Hoàn tất bản tập 30/11/2026 |
| ST-22-09 | Trạm phản lực là trang chơi mặc định và duy nhất trong build | Hoàn tất 30/11/2026 |
| ST-22-10 | Kit địa hình low-poly riêng cho đấu trường Verdant | Có bản thử trong game |
| ST-22-11 | Cây, dây leo và khung nhà kính của Verdant | Có bản thử trong game |
| ST-22-12 | Bồn ươm, ống tưới và van nước của nhà kính Verdant | Có bản thử trong game |
| ST-22-13 | Máy bơm, bể chứa và máng thoát nước của Verdant | Có bản thử trong game |
| ST-22-14 | Hiệu ứng nước chảy, máy bơm và van nước Verdant | Có bản thử trong game |
| ST-22-15 | Vòi tưới và âm thanh nhà kính Verdant | Có bản thử trong game |
| ST-22-16 | Nước thoát từ bồn và gợn tại điểm rơi | Có bản thử trong game |
| ST-22-17 | Đường hồi nước từ máng về bể Verdant | Có bản thử trong game |
| ST-22-18 | Bọt, mực nước dao động và tiếng nước đổ vào bể | Có bản thử trong game |
| ST-22-19 | Cửa kỹ thuật, tủ điều khiển và đèn bảo trì Verdant | Có bản thử trong game |
| ST-22-20 | Hoạt ảnh cửa và đèn tủ kỹ thuật Verdant | Có bản thử trong game |
| ST-22-21 | Âm báo cho bốn đòn Thorna trong đấu trường Verdant | Có bản thử trong game |
| ST-22-22 | Âm bắn Arc Cannon và phản hồi khi trúng Thorna | Có bản thử trong game |
| ST-22-23 | Âm ra đòn cho bốn đòn Thorna | Có bản thử trong game |
| ST-22-24 | Âm đổi pha, choáng và kết quả trận Thorna | Có bản thử trong game |
| ST-22-25 | Cài đặt âm thanh, âm mẫu và tắt tiếng nhanh trong bản 3D | Có bản thử cho bốn nhóm âm đang dùng |
| ST-22-26 | Nhạc Trạm phản lực, nhạc boss ba lớp và thanh Nhạc | Có bản thử trong game |
| ST-22-27 | Bàn sang chậu, kệ khay ươm và xe đẩy cây non Verdant | Có bản thử trong game |
| ST-22-28 | Nền ghép, lan can và thùng vật tư cho lối kỹ thuật Verdant | Có bản thử trong game |
| ST-22-29 | Bộ cây tầng thấp của nhà kính Verdant | Có bản thử trong game |
| ST-22-30 | Xà nối mái, kính mờ và ô thông gió Verdant | Có bản thử trong game |
| ST-22-31 | [Tìm đúng Kai thân gọn, giáp xanh](ST-22-31-kai-silhouette.md) | BLOCKED — chờ nguồn đúng; bản chỉnh giáp sáng đã loại |
| ST-22-32 | [Bộ máng cáp, tủ nối và giá đỡ Verdant](ST-22-32-verdant-maintenance.md) | Có bản thử trong game — Reviewer PASS 02/12/2026 |
| ST-22-33 | [Cổng kiểm hợp đồng GLB từ manifest](ST-22-33-asset-contract.md) | DONE hợp đồng kỹ thuật; Reviewer PASS 02/12/2026 |
| ST-22-34 | Cầu kỹ thuật qua máng Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-35 | Quạt và cảm biến khí hậu Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-36 | Hoạt ảnh quạt tuần hoàn Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-37 | Hoạt ảnh lá sách trên mái Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-38 | Trạm soi mẫu cây Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-39 | Giàn dây leo Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-40 | Trạm rửa dụng cụ Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-41 | Bộ vách nhà kính Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-42 | Giàn ươm treo Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-43 | Bồn hoa Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-44 | Mái che và biển lối kỹ thuật Verdant | Có trong bản thử tích hợp PR #16 |
| ST-22-45 | [Kiểm lắp VFX trên rig Unit-K phục hồi](ST-22-45-unit-k-vfx-fit.md) | DONE study kỹ thuật; chưa nghiệm thu gameplay |
| ST-22-46 | [Thư viện clip Unit-K phục hồi](ST-22-46-unit-k-motion-library.md) | DRAFT: review giữ nguyên nguồn đạt, feet/gameplay còn chờ |

## ST-22-06 · Trạm phản lực

- [x] Một tuyến thử khoảng 60–90 giây có hai dãy bục lệch chiều sâu, bắn mở cổng, lướt, checkpoint và vòng thoát.
- [x] Kai có rig, clip chuyển động và điểm gắn nòng. Bộ địa hình có sàn, bục, mép và vách. So vị trí các mặt đứng được bằng chế độ khối xám.
- [x] Hoàn thành tuyến trong Chromium bằng bàn phím và Pixel 7 ngang giả lập. [Kết quả và ảnh](../qa/ST-22-06/README.md).

Mở `/` khi Vite đang chạy. Tham số `?gray=1` dùng hình khối, `?q=low` dùng chất lượng thấp.

## ST-22-07 · Điện thoại thật

- [x] Bộ đo tải đến khung 3D đầu tiên và FPS trong lượt chơi.
- [x] Biểu mẫu ghi mẫu máy, trình duyệt, chất lượng, nhận xét điểm đáp và số lần rơi theo đoạn.
- [ ] Có báo cáo từ điện thoại thật. [Quy trình đo](../qa/ST-22-07/README.md).

Tạm hoãn lượt đo để ưu tiên asset 3D.

## ST-22-08 · Thorna trong đấu trường Verdant

- [x] Nguồn Blender, GLB, điểm xoay tán và dây leo, điểm sáng ở lõi. Model 1.668 tam giác, khoảng 107 KiB. [Tệp nguồn và ảnh model](../../05-Assets/prototype-3d/README.md).
- [x] Mở `/?arena=thorna` từ bản build. Gắn model theo gốc chân và hướng quay X/Z. Tán, dây và lõi phản ứng theo tư thế chờ, báo đòn, ra đòn, choáng và hạ gục.
- [x] Kiểm bốn đòn Gai Quạt, Dây Quất, Rễ Trồi và Hoa Nở, vùng báo trên sàn và hướng né từ nhiều góc. Mỗi đòn báo trước ít nhất 0,5 giây.
- [x] Kiểm tạm dừng, chơi lại, điều khiển bàn phím và Pixel 7 ngang giả lập. Kiểm đường dự phòng khi GLB lỗi.

[QA độc lập và ảnh trong trận](../qa/ST-22-08/README.md).

## ST-22-09 · Trang chơi mặc định 3D

- [x] Vào game trực tiếp từ trang gốc trên bản dev và bản build, kể cả khi đặt build trong thư mục con.
- [x] Gói phát hành chỉ có trang chơi Three.js. Lệnh build và đồng bộ dữ liệu phục vụ Trạm phản lực.
- [x] Link đo LAN mở trang gốc. Link đo đã gửi trước đó giữ được tham số và báo cáo còn mở lại được.

[Ảnh và kết quả QA](../qa/ST-22-09/README.md).

## ST-22-10 · Kit địa hình Verdant

- [x] Bốn mô-đun Blender và GLB dùng cho nền nhà kính, bục đáp, viền và vách.
- [x] Đấu trường nạp kit Verdant theo bố trí hiện tại. Khi GLB lỗi, phòng nạp kit mẫu.

[Nguồn và ảnh trong trận](../../05-Assets/prototype-3d/README.md).

## ST-22-11 · Cảnh quan nhà kính Verdant

- [x] Có nguồn Blender và GLB cho `CanopyTree`, `ClimbingVine` và `GreenhouseBay`.
- [x] Đặt cảnh quan phía sau và bên trái sàn đấu từ cấu hình. Lặp mô-đun bằng `InstancedMesh` và dùng phông nền dự phòng khi GLB lỗi.

[Ảnh cảnh quan khi Thorna báo Gai Quạt](../../05-Assets/prototype-3d/verdant-canh-quan-thorna.png).

## ST-22-12 · Hệ tưới nhà kính Verdant

- [x] Có bồn ươm cây non, đoạn ống có mặt bích và van tay quay trong nguồn Blender và GLB.
- [x] Đặt hai tuyến ống nối van dọc cạnh xa và cạnh trái, cùng năm bồn ươm. Cảnh quan nằm ngoài mô phỏng trận.

[Ảnh hệ tưới trong trận Thorna](../../05-Assets/prototype-3d/verdant-tuoi-trong-tran.png).

## ST-22-13 · Cụm bơm và máng thoát Verdant

- [x] Có nguồn Blender và GLB cho máy bơm, bể chứa có thước nước và máng thoát có song chắn.
- [x] Ghép bể với máy bơm rồi nối vào tuyến tưới phía tây. Xếp ba đoạn máng liền nhau ngoài vách sàn đấu.

[Ảnh cụm bơm và máng trong trận Thorna](../../05-Assets/prototype-3d/verdant-bom-va-mang-trong-tran.png).

## ST-22-14 · Hoạt ảnh hệ nước Verdant

- [x] Dòng nước có gợn chảy qua ba đoạn máng. Tốc độ lấy từ cấu hình trận.
- [x] Rô-to bơm quay và hai tay van xoay theo chu kỳ lệch nhau. Hiệu ứng dùng thời gian trận, giữ pha khi tạm dừng và về pha đầu khi chơi lại.

[Video hiệu ứng trong trận Thorna](../../05-Assets/prototype-3d/verdant-nuoc-chay-trong-tran.webm).

## ST-22-15 · Vòi tưới và âm thanh Verdant

- [x] Tám tia nối đầu vòi với năm bồn ươm, có giọt bắn nhẹ tại điểm chạm đất.
- [x] Tiếng nước chảy từ máng và tiếng mô-tơ từ máy bơm theo vị trí của Kai. Bật sau thao tác vào trận và dừng theo trạng thái chơi.

[Video có tiếng trong đấu trường Thorna](../../05-Assets/prototype-3d/verdant-voi-tuoi-va-am-thanh.webm).

## ST-22-16 · Nước thoát từ bồn ươm Verdant

- [x] Năm ống đưa nước từ bồn đến hai tuyến máng ngoài sàn đấu.
- [x] Nước rơi thành giọt từ đầu ống. Gợn mở rộng rồi mờ dần tại điểm chạm, trong phạm vi mặt nước của máng.

[Video nước xả và gợn trong máng](../../05-Assets/prototype-3d/verdant-xa-nuoc-trong-tran.webm).

## ST-22-17 · Hồi nước về bể Verdant

- [x] Hai máng nối về bơm hồi, qua ống đứng rồi xả lại vào bể cấp tuyến tưới.
- [x] Bể hở có dòng nước đổ xuống và gợn bên trong. Hiệu ứng dùng đồng hồ trận.

[Video nước hồi vào bể trong trận Thorna](../../05-Assets/prototype-3d/verdant-hoi-nuoc-ve-be.webm).

## ST-22-18 · Mặt nước và âm thanh bể Verdant

- [x] Bọt hiện tại điểm đổ rồi tỏa và tan trên mặt bể. Mực nước dao động theo thời gian trận.
- [x] Độ dài dòng đổ theo mực nước. Tiếng nước đổ phát tại điểm chạm và giảm khi Kai đi xa.

[Kết quả kiểm trình duyệt và video có tiếng](../qa/ST-22-18/README.md).

## ST-22-19 · Cụm cửa kỹ thuật Verdant

- [x] Ba mô-đun low-poly dùng lại được trong nguồn Blender và GLB cảnh quan.
- [x] Đặt một cửa, một tủ và bốn đèn ngoài sàn đấu Thorna. Dùng ánh xanh dịu cho cảnh quan.

[Ảnh tại góc chơi và kết quả trình duyệt](../qa/ST-22-19/README.md).

## ST-22-20 · Hoạt ảnh cửa kỹ thuật Verdant

- [x] Hai cánh có điểm trượt riêng trong Blender và GLB. Cửa mở ở màn chờ, khép khi vào trận và mở lại khi thắng.
- [x] Đèn cửa và tủ đổi sáng theo hành trình. Tạm dừng giữ tư thế giữa hành trình, chơi lại bắt đầu chu kỳ đóng mới.

[Kết quả kiểm và video cửa mở](../qa/ST-22-20/README.md).

## ST-22-21 · Âm báo đòn Thorna 3D

- [x] Gai Quạt, Dây Quất, Rễ Trồi và Hoa Nở có âm riêng theo định hướng EP-12. Âm kết thúc trước lúc đòn kích hoạt.
- [x] Mỗi âm phát một lần cùng bước báo đòn, hoạt động cả khi dùng cảnh quan dự phòng. Tạm dừng ngắt âm đang phát và tiếp tục trận không phát lại tín hiệu cũ.

[Kết quả kiểm và video có tiếng](../qa/ST-22-21/README.md).

## ST-22-22 · Âm bắn và âm trúng Thorna

- [x] Âm bắn gắn với viên đạn thực sự rời nòng. Âm trúng gắn với bước Thorna mất máu, kể cả đạn kết liễu và lúc chạm ngưỡng chuyển pha. Bắn hụt hoặc chạm khi boss bất tử chuyển pha chỉ có âm bắn (QB-30, QB-31).
- [x] Hai âm ngắn có biến thể cao độ. Nhóm âm bắn và trúng giảm khi âm báo đòn phát và trở lại mức thường sau tín hiệu.

[Kết quả kiểm và video có tiếng](../qa/ST-22-22/README.md).

## ST-22-23 · Âm ra đòn Thorna

- [x] Gai Quạt có tiếng gai xòe, Dây Quất có tiếng quất ngắn, Rễ Trồi có tiếng đất bật cho cả cụm và Hoa Nở có tiếng bung rồi ngân.
- [x] Mỗi âm phát một lần ở bước đòn kích hoạt, kể cả khi đòn hạ Kai ngay trong bước đó. Nếu đạn Kai đổi pha hoặc hạ Thorna trước lúc kích hoạt, âm ra đòn cũng bị hủy (QB-30, QB-31).
- [x] Tạm dừng ngắt âm đang phát. Tiếp tục trận giữ nhịp mô phỏng và cảnh quan dự phòng vẫn có âm ra đòn.

[Kết quả kiểm và video có tiếng](../qa/ST-22-23/README.md).

## ST-22-24 · Âm đổi pha, choáng và kết quả Thorna

- [x] Âm đổi pha phát một lần khi chạm mỗi ngưỡng của Thorna (QB-31). Âm choáng báo lúc Kai có thể tận dụng cửa sổ tấn công sau Hoa Nở (QB-14).
- [x] Âm thắng phát khi hạ Thorna, âm thua phát khi Kai hết máu. Mỗi âm nằm gọn trong hoạt ảnh kết trận và phát cùng tiếng trúng hoặc ra đòn đã được mô phỏng chấp nhận (QB-30).
- [x] Tạm dừng ngắt âm đang phát. Tiếp tục và chơi lại giữ đúng lượt phát theo các bước mới.

[Kết quả kiểm và video có tiếng](../qa/ST-22-24/README.md).

## ST-22-25 · Cài đặt âm thanh 3D

- [x] Mở bảng Âm thanh ở màn đầu, màn tạm dừng và màn kết quả. Điều chỉnh Tổng, Hiệu ứng, Cảnh báo đòn boss và Giao diện theo nấc 0–10. Có nút tắt tiếng nhanh khi tạm dừng.
- [x] Lưu `cv.audio` dùng chung hai phòng. Tắt tiếng giữ các mức đã chọn. Khi đọc lại, trường lỗi về mặc định, khi ghi bị chặn vẫn áp dụng trong phiên.
- [x] Âm mẫu nghe được trong bảng khi trò chơi đứng yên. Âm trận tạm dừng, mẫu dừng khi đóng bảng hoặc mất tiêu điểm (QB-140, QB-145).
- [x] Thanh Nhạc đi cùng phần nhạc nền của EP-12 ở ST-22-26.

[Ảnh và kết quả kiểm](../qa/ST-22-25/README.md).

## ST-22-26 · Nhạc nền hai phòng 3D

- [x] Trạm phản lực có một bản nhạc vòng. Thorna khởi chạy đồng bộ ba lớp và trộn thêm lớp ở mỗi ngưỡng pha, cùng tốc độ phát (QB-31, QB-146).
- [x] Nhạc hạ trong lúc báo đòn, tạm dừng và cửa sổ choáng theo thiết lập. Mất tiêu điểm ngắt âm, tiếp tục giữ vị trí phát và chơi lại trở về lớp đầu (QB-140, QB-145).
- [x] Thanh Nhạc thay đổi và lưu mức riêng qua `cv.audio`. Thiếu tệp nhạc vẫn vào được trận với âm hiệu ứng.

[Video ba pha, ảnh và kết quả kiểm](../qa/ST-22-26/README.md).

## ST-22-27 · Cụm sang chậu Verdant

- [x] Có nguồn Blender và GLB cho bàn sang chậu, kệ ba tầng và xe đẩy bốn bánh. Dùng chung hình khay và vật liệu nhà kính.
- [x] Đặt ba mô-đun dọc lối kỹ thuật phía đông, bên ngoài vách sàn đấu. Kiểm cả góc máy tính và màn ngang khi Thorna báo Gai Quạt.

[Ảnh và kết quả kiểm](../qa/ST-22-27/README.md).

## ST-22-28 · Lối kỹ thuật phía đông Verdant

- [x] Có ba mô-đun Blender và GLB cho tấm nền, lan can thấp và thùng vật tư có tay xách.
- [x] Ghép bốn tấm dưới cụm sang chậu, chừa khoảng mở cạnh xe đẩy. Đặt thùng vật tư và đèn trên nền, bên ngoài vách đông của sàn đấu.
- [x] Kiểm tại góc chơi máy tính và màn ngang giả lập khi Thorna báo Gai Quạt.

[Ảnh và kết quả kiểm](../qa/ST-22-28/README.md).

## ST-22-29 · Cây tầng thấp Verdant

- [x] Có ba mô-đun dựng riêng trong Blender và GLB gồm dương xỉ, bụi lá bản rộng và thảm lá.
- [x] Bố trí mười cụm quanh mép nhà kính, bên ngoài sàn đấu và lối kỹ thuật phía đông.
- [x] Kiểm từng mẫu ở cùng tỉ lệ và xem bố cục trong trận trên máy tính và màn ngang giả lập.

[Ảnh ba mẫu và kết quả kiểm](../qa/ST-22-29/README.md).

## ST-22-30 · Bộ mái sau Verdant

- [x] Có nguồn Blender và GLB cho xà nối, kính mờ và ô thông gió lá sách. Xà dùng cùng đường dốc với khung sau.
- [x] Lắp xà ở ba khung, kính trên hai khung ngoài và ô lá sách trên dốc phải của khung giữa. Chừa khoảng hở để thấy tán cây.
- [x] Kiểm bộ mái trên ảnh Blender và góc chơi của đấu trường.

[Ảnh và kết quả kiểm](../qa/ST-22-30/README.md).

## ST-22-31 · Nguồn model Kai

Chủ dự án xác nhận mẫu Kai giáp sáng không đúng. Đã loại bản chỉnh của Worker khỏi cây sản phẩm và trả các file Kai về main; tiếp tục tìm model thân gọn/giáp xanh từ worktree hoặc nhánh nguồn. [Story và phạm vi đã rà](ST-22-31-kai-silhouette.md). Không nghiệm thu tạo hình bằng kết quả kiểm rig/clip của mẫu bị từ chối.

## ST-22-32 · Bộ bảo trì Verdant

Ba module `CableTray`, `JunctionCabinet`, `ServiceSupport` dùng lại vật liệu và pipeline đặt cảnh theo dữ liệu, nằm ngoài vách đông. Thêm 1.132 tam giác/64.200 byte, giữ hình học và pivot cũ. [Story](ST-22-32-verdant-maintenance.md), [bằng chứng](../qa/ST-22-32/README.md).

## ST-22-34 · Cầu kỹ thuật qua máng Verdant

- [x] Có nguồn Blender và GLB cho mặt cầu sàn song, bậc lên xuống và tay vịn.
- [x] Ghép hai cầu ngoài sàn đấu. Chân cầu nằm ngoài lòng máng và chừa khoảng trống ở các điểm nước rơi.
- [x] Kiểm điểm lắp Blender, hai góc chơi máy tính và màn ngang giả lập khi Thorna báo Gai Quạt.

[Ảnh và kết quả kiểm](../qa/ST-22-34/README.md).

## ST-22-35 · Quạt và cảm biến khí hậu Verdant

- [x] Có nguồn Blender và GLB cho quạt tuần hoàn năm cánh có lồng bảo vệ và hộp cảm biến có khe gió.
- [x] Lắp hai bộ tĩnh trên thanh ngang và cột của khung sau, khung tây, ngoài sàn đấu.
- [x] Kiểm điểm lắp trong Blender, hai góc máy tính và màn ngang giả lập khi Thorna báo Gai Quạt.

[Ảnh và kết quả kiểm](../qa/ST-22-35/README.md).

## ST-22-36 · Hoạt ảnh quạt tuần hoàn Verdant

- [x] Cánh có trục riêng trong Blender và GLB. Lồng, vỏ và giá treo giữ nguyên vị trí.
- [x] Hai quạt tăng tốc theo thời gian trận. Tạm dừng giữ đúng góc quay, tiếp tục quay từ góc đó, chơi lại khởi động lại.
- [x] Kiểm quạt trong trình duyệt máy tính và màn ngang giả lập. GLB thiếu trục quay vẫn hiển thị quạt tĩnh.

[Video và kết quả kiểm](../qa/ST-22-36/README.md).

## ST-22-37 · Hoạt ảnh lá sách trên mái Verdant

- [x] Năm lá sách có bản lề theo dốc mái trong Blender và GLB. Khung ô giữ cố định, lá mở qua xà với khoảng hở.
- [x] Ô mái mở từ từ tới 42° trong 2,6 giây và giữ ở góc mở. Tạm dừng giữ góc hiện tại, chơi lại đưa về tư thế đóng.
- [x] Kiểm tư thế đóng và mở trong Blender, các bước điều khiển trong Chromium và màn ngang giả lập. GLB cũ vẫn hiển thị ô mái tĩnh.

[Video và kết quả kiểm](../qa/ST-22-37/README.md).

## ST-22-38 · Trạm soi mẫu cây Verdant

- [x] Nguồn Blender và GLB có bàn thao tác, kính soi với lam mẫu lá và khay bốn ngăn chứa hạt.
- [x] Nối thêm một tấm nền ở lối phía đông. Chân bàn kê trên nền, kính và khay kê trên mặt bàn.
- [x] Kiểm vị trí lắp trong Blender và bố cục đấu trường khi Kai tiến về mép đông nam.

[Ảnh và kết quả kiểm](../qa/ST-22-38/README.md).

## ST-22-39 · Giàn dây leo Verdant

- [x] Có nguồn Blender và GLB cho bồn, khung ô vuông và dây leo mang quả non.
- [x] Lắp hai bồn theo hai tỉ lệ ở ngoài mép lối phía đông. Gốc dây và chân khung ghép đúng mặt đất trong bồn.
- [x] Kiểm bộ lắp trong Blender, góc chơi phía đông và màn ngang giả lập.

[Ảnh và kết quả kiểm](../qa/ST-22-39/README.md).

## ST-22-40 · Trạm rửa dụng cụ Verdant

- [x] Có nguồn Blender và GLB cho bồn rửa có vòi, cuộn vòi treo và khay hong có cọ.
- [x] Kê chân bồn trên lối phía đông, ghép cuộn vòi và khay đúng cao độ. Chừa khoảng hở với bàn sang chậu, lan can và xe đẩy.
- [x] Kiểm bộ lắp trong Blender, góc chơi phía đông và màn ngang giả lập.

[Ảnh và kết quả kiểm](../qa/ST-22-40/README.md).
## ST-22-41 · Bộ vách nhà kính Verdant

- [x] Có nguồn Blender và GLB cho ô kính hé, tấm chân vách có gân và giằng chéo. Ray kính và gối giằng ăn vào hai thanh ngang của khung.
- [x] Lắp tám mô-đun quanh hai khung sau và một khung tây. Chừa khoảng trống giữa các ô kính để nhìn thấy cây và dây leo.
- [x] Kiểm điểm lắp Blender và góc chơi trên máy tính và màn ngang giả lập khi Thorna báo Gai Quạt.

[Ảnh và kết quả kiểm](../qa/ST-22-41/README.md).

## ST-22-42 · Giàn ươm treo Verdant

- [x] Có nguồn Blender và GLB cho ray treo, đèn ươm và giỏ lá rủ. Đèn và giỏ lắp ở các vị trí khác nhau dọc ray.
- [x] Ba giàn treo gắn vào thanh ngang của hai khung sau và một khung tây, phía trên các bồn hiện có.
- [x] Kiểm điểm lắp Blender và góc chơi trên máy tính và màn ngang giả lập lúc Thorna báo Gai Quạt.

[Ảnh và kết quả kiểm](../qa/ST-22-42/README.md).

## ST-22-43 · Bồn hoa Verdant

- [x] Có nguồn Blender và GLB cho hoa cánh màu ngà, cụm hoa xanh bạc dạng tháp và bồn để phối cây riêng.
- [x] Trồng chín cụm vào ba bồn bên ngoài sàn đấu. Giữ chân bồn, cao độ mặt đất trồng và các điểm của hệ tưới.
- [x] Kiểm mẫu Blender và góc chơi trên máy tính và màn ngang giả lập khi Thorna báo Gai Quạt.

[Ảnh và kết quả kiểm](../qa/ST-22-43/README.md).

## ST-22-44 · Mái che và biển lối kỹ thuật Verdant

Mô-đun `ServiceCanopy` che cửa trượt và `ServiceMarker` chỉ lối vào bằng ký hiệu nổi. Cả hai lấy vị trí từ `scenery` ngoài sàn đấu. Nguồn từ commit `d63e18f`. [Kiểm tích hợp](../qa/2026-12-03-gop-verdant/README.md).

## ST-22-45 · Kiểm lắp VFX Unit-K

Study ghép hai VFX Blender lên rig phục hồi, đo đúng Muzzle +Y, kiểm trục/tỉ lệ và vị trí chân. Có nguồn, GLB, ba ảnh, video, lấy mẫu hoạt ảnh và dựng hình Three.js riêng. [Tiêu chí và giới hạn](ST-22-45-unit-k-vfx-fit.md), [bằng chứng](../qa/ST-22-45/README.md). Chưa có model/rig Tripo hoặc clip gameplay mới.
