# Định hướng asset thử 3D · Cyber Vanguard

## Khung xem trong game

| Mục | Quy ước |
| --- | --- |
| Bản thử | three.js r170. Trạm phản lực dùng Kai và kit địa hình. Thorna là model dành cho phòng boss 3D. |
| Góc nhìn | Camera phối cảnh góc 3/4. Kiểm ở kích thước đang chơi, gồm cả màn ngang 960 × 576 CSS px và Pixel 7 ngang giả lập. |
| Tỉ lệ | Gốc ở chân hoặc mặt lắp ghép. GLB dùng +Y lên và +Z về trước cho nhân vật. Dùng kích thước theo dữ liệu của phòng và so với thể tích va chạm. |
| Dữ liệu | Model cung cấp hình dạng, vật liệu và điểm xoay. Hộp va chạm và vùng báo đòn lấy từ gameplay. |

## Ngôn ngữ hình khối

- **Kai — mục tiêu cần khôi phục:** chủ dự án nhắc lại ngày 02/12/2026: thân gọn, giáp xanh. Tài liệu hình cũ ghi xanh navy `#1F2A44`/`#2E3B5E`, viền cyan, kính/lõi cyan, tay phải có pháo gọn. Chưa tìm được model 3D đúng để thay; GLB giáp sáng trong runtime chỉ là bản prototype cũ, không được coi là tạo hình đã duyệt.
- **Địa hình:** mặt bước xanh xám `#2B5B5F`, kết cấu chịu lực `#2B434C`, mép `#84E7D3`. Đặt chi tiết sát mép để người chơi ước lượng chiều sâu và điểm đáp.
- **Thorna:** khối thân tỏa từ cụm rễ nặng ở chân. Tán lá mở thành quạt, hai dây leo có khoảng hở với thân. Vỏ cây `#414936` và lá `#4D9068` làm nền cho lõi máy `#E8FB8B`. Khi báo đòn, dành cam `#FFA94D` hoặc tím `#C084FC` cho phản hồi của game. Lớp vùng nguy hiểm giữ độ tương phản trên sàn.
- **Verdant:** sàn men xám lục mờ `#344944`, vân ôxy hóa `#405649`, gờ thấp và khung tối `#23352F`. Bục đáp có đai sứ xanh nhạt `#8CC4AA` gắn vào mặt trên. Giữ dải cam và tím trên nền cho đòn của Thorna.
- **Cảnh quan Verdant:** tán cây lệch trên nhánh chẻ, dây leo rủ và các ô khung thép xanh xám `#51655F`. Xếp mô-đun bên ngoài sàn đấu, về phía xa và bên trái camera. Dùng vật liệu mờ và xanh trầm cho hậu cảnh.
- **Hệ tưới Verdant:** bồn thép thấp, viền xanh xám và mầm non trên nền đất sẫm. Ống xanh bạc có mặt bích và vòi ngắn. Tay quay xanh ngọc xỉn để nhận ra van từ góc 3/4. Xếp bồn phía trước ống, ngoài vách sàn đấu.
- **Cụm bơm Verdant:** mô-tơ có gân, bể trụ có đai và thước nước xanh mờ `#77AE9C`. Máng đúc có lớp nước xanh tối và song chắn ở các mối nối. Dùng cụm này ở lối kỹ thuật bên ngoài sàn đấu.
- **Cụm cửa Verdant:** cánh đôi có nẹp chéo, tủ điều khiển với ô hiển thị nhỏ và đèn cột thấp. Thân dùng thép xanh xám. Mặt đèn xanh dịu `#93C7BE` đặt ngoài sàn đấu để dành màu cam và tím cho vùng báo đòn.
- **Cụm sang chậu Verdant:** mặt bàn màu xám be `#AEAB8F`, kệ thép ba tầng có khoảng hở và xe đẩy thấp có tay nắm. Khay có viền nhạt, đất sẫm và lá nhỏ. Đặt ngoài vách sàn để giữ đường viền của bục đáp và vùng báo đòn rõ ràng.
- **Lối kỹ thuật Verdant:** ghép tấm nền bê tông xanh xám `#4B5C53` có khe nối. Lan can hai thanh và thùng vật tư thấp hơn mặt sàn đấu. Chừa khoảng mở cạnh xe đẩy.
- **Cây tầng thấp Verdant:** dương xỉ xòe lá kép theo cung, bụi lá bản rộng có cuống vươn lên, thảm lá mọc thành cụm sát đất. Phối xanh lá trầm `#416551` và xanh ngọc xỉn `#568879` quanh chân cây và cạnh ngoài lối kỹ thuật.
- **Mái sau Verdant:** xà thép theo dốc khung cũ, kính mờ xanh xám `#76948B` và năm lá sách mở trên dốc phải. Dùng gờ và pát bản lề thấp, để lộ khoảng hở giữa các lá khi mở.
- **Vách Verdant:** dùng ô kính hé với tay nắm xỉn, tấm chân vách có gân và giằng chéo bắt vào thanh ngang. Lắp xen các khoảng trống để vẫn thấy cây và dây leo.
- **Giàn ươm Verdant:** ray thép hẹp gắn bằng hai tay đỡ. Đèn có dải tán quang xanh bạc `#8AA99E`, giỏ màu xám đất `#817661` và lá rủ qua miệng. Cặp đèn và giỏ lệch nhau dọc ray để đọc rõ từng hình từ góc 3/4.
- **Hoa Verdant:** hoa màu ngà `#D9DAC1` có hai lớp cánh, cụm tháp xanh bạc `#789F93` thuôn dần về ngọn. Dùng vật liệu mờ cho cả hai loại và phối độ cao khác nhau trên cùng bồn.
- **Cầu kỹ thuật Verdant:** dùng song thép xám lục `#6C8178` để nhìn xuyên xuống nước. Hai bậc có gờ chạy ngang, tay vịn thấp đặt một bên để giữ dáng cầu thoáng.
- **Thiết bị khí hậu Verdant:** quạt năm cánh màu xanh xám `#739084`, có vỏ tròn và lồng nan thưa. Cánh quay đều sau khi vào trận, lồng giữ cố định. Hộp cảm biến nhỏ gắn cột, có khe gió ngang và ba vạch xanh dịu.
- **Trạm soi mẫu Verdant:** bàn thép chân thoáng có mặt xám be, kính soi có thị kính nghiêng và lam mẫu lá. Khay chia bốn ngăn chứa ba mẫu hạt màu đất.
- **Giàn dây leo Verdant:** hai nhánh lá xanh bám vào khung ô vuông, quả non xanh ô liu `#8A9869` rủ ở mặt trước. Giữ khoảng trống giữa các nhánh để thấy cấu trúc giàn.
- **Trạm rửa Verdant:** lòng bồn mở màu xanh xám `#749189`, vòi cổ cao bằng thép xỉn. Cuộn vòi xanh trầm gắn bên hông, cọ nằm trên khay hong có nan.

- **Bộ bảo trì Verdant (ST-22-32):** máng cáp hở để thấy ba tuyến dây, tủ nối thấp có chốt rộng và giá đỡ yên ngang. Dùng lại vật liệu Service chassis/enamel/trim/recess, không thêm màu phát sáng. Máng nối theo đoạn 2,8 m, chân giá đỡ đặt trên lối kỹ thuật ngoài sàn đấu.

## Quy cách bàn giao

- Dùng các model Kai và kit hiện có làm mẫu tỉ lệ và mật độ chi tiết. Thorna là mẫu đầu cho boss thực vật–cơ khí. Ưu tiên mặt phẳng rõ, mảng màu lớn và điểm phát sáng nhỏ. Đo trước tại góc camera của game.
- Lưu nguồn `.blend` và mã dựng cùng thư mục. Bản chạy là GLB, dùng vật liệu PBR và màu trực tiếp cho gói này. Ghi dung lượng và tam giác theo model trong manifest. Ngân sách thử riêng Thorna là tối đa 2.500 tam giác và 250 KiB.
- Họa sĩ ghi trục, gốc, điểm xoay và clip nếu có. QA kiểm tại bố cục trong game, cả lúc chờ và lúc báo đòn. Các model trong gói này theo [ADR-003](../../04-Dev-Plan/adr/ADR-003-platformer-3d-threejs.md).
