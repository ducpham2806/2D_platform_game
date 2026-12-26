# ST-22-77 · Ghi nhận tạo hình Unit-K · NHÁP

**Đây là ghi nhận ảnh và câu hỏi của AI Worker, không phải phản hồi người chơi/người duyệt, không duyệt model hoặc chọn profile.** G1 còn mở.

Bộ ảnh thực dùng room76 đóng băng, PC1280×800, toàn trang; timelineframe0 nhưng clip Run ở phase0,12 s, không phải tư thế trung tính. Zoom1, guide ẩn, FX chưa phát; cùng pose và ánh sáng ở cả sáu góc. Hai panel có cùng raw pose ở frame0 nên bộ này không so chuyển động hai bridge.

Concept chính: [tờ đã chọn](../concept/Kai-Unit-K-concept-review.png). Bốn [trước](../ohmygame-inputs/views/Unit-K-front.png), [trái](../ohmygame-inputs/views/Unit-K-left.png), [sau](../ohmygame-inputs/views/Unit-K-back.png), [phải](../ohmygame-inputs/views/Unit-K-right.png) là ảnh sinh phụ trợ, không chứng minh một mesh hoặc tỉ lệ bất biến. Không so IoU/tỉ lệ pixel/hex màu giữa ảnh khác pose, ánh sáng và phối cảnh.

## Ghi nhận có nguồn

### ART77-01 · Mảng mũ và đường tối giữa đỉnh

**DRAFT_OBSERVATION_NOT_APPROVAL** · độ chắc của quan sát: HIGH_VISIBLE_FEATURE.

**Thấy trong ảnh:** Render cận cho thấy các mặt giáp sáng đa giác và một đường tối dọc giữa đỉnh; ảnh concept cũng có các đường chia mảng trên mũ.

**Câu hỏi nháp:** Mức độ nhấn đường giữa và nhịp gập panel trong bản nháp có phải sắc thái người duyệt muốn giữ? Đây là câu hỏi tạo hình, chưa gọi đường tối là lỗ hoặc mesh hỏng.

**Giới hạn:** Góc/ánh sáng và tư thế đầu khác ảnh concept Screenshot không chứng minh manifold, khe hở hoặc topology lỗi

**Bước duyệt tiếp:** Người duyệt mở ảnh cận mũ cùng ô concept, chốt đường chia mảng; chỉ yêu cầu kiểm topology trong DCC nếu nghi vấn còn tồn tại.

**Nguồn:** [Ô cận mũ phía trên bên phải: mảng giáp sáng, đường chia panel và đỉnh mũ](../concept/Kai-Unit-K-concept-review.png) · [Đỉnh mũ nhìn trước](../ohmygame-inputs/views/Unit-K-front.png); **render:** [helmet-detail, frame0](captures/helmet-detail.png). Hash đầy đủ ở [findings.json](findings.json).

### ART77-02 · Dải visor sáng trên mặt tối

**DRAFT_OBSERVATION_NOT_APPROVAL** · độ chắc của quan sát: HIGH_VISIBLE_FEATURE.

**Thấy trong ảnh:** Một dải sáng gấp khúc chạy ngang mặt tối hiện rõ trong render; concept dùng một dải cyan tạo nét chữ V ở mặt trước.

**Câu hỏi nháp:** Cần người duyệt chốt độ gập và độ đọc của dải visor ở bản nháp; chưa khẳng định độ dày hoặc độ bão hòa khớp concept.

**Giới hạn:** Tone mapping/exposure và ánh sáng ảnh concept khác nhau Không đo pixel, mã màu hoặc tỉ lệ dải trên hai ảnh

**Bước duyệt tiếp:** So cận visor với concept chính, ghi nhận mức độ nhận diện mong muốn; kiểm lại dưới ánh sáng dự kiến trong game khi tới bước nhập asset.

**Nguồn:** [Ô cận mũ: dải visor cyan gấp khúc trên mặt petrol](../concept/Kai-Unit-K-concept-review.png) · [Visor nhìn trước](../ohmygame-inputs/views/Unit-K-front.png); **render:** [helmet-detail, frame0](captures/helmet-detail.png). Hash đầy đủ ở [findings.json](findings.json).

### ART77-03 · Vai bất đối xứng ở phía có bàn tay

**DRAFT_OBSERVATION_NOT_APPROVAL** · độ chắc của quan sát: HIGH_VISIBLE_FEATURE.

**Thấy trong ảnh:** Trong góc trước/cận, mảng vai sáng phía có bàn tay tách biệt với mảng vai petrol phía pháo; hai vai không đối xứng màu và hình. Concept chính có cùng dấu hiệu vai trái sáng nổi bật.

**Câu hỏi nháp:** Dấu hiệu bất đối xứng đã nhìn thấy; độ vươn, bo mép và mối nối vai-ngực vẫn là quyết định art của người duyệt.

**Giới hạn:** Tay đang ở pha Run, không cùng tư thế tay với concept Không dùng chiều rộng screenshot để kết luận tỉ lệ vai chuẩn

**Bước duyệt tiếp:** Người duyệt xác nhận ngôn ngữ mảng vai và độ vươn ở tư thế trung tính trước khi đặt yêu cầu chỉnh mesh.

**Nguồn:** [Toàn thân trước: vai trái sáng lớn, đối diện vai petrol phía pháo](../concept/Kai-Unit-K-concept-review.png) · [Vai sáng nhìn bên của nhân vật](../ohmygame-inputs/views/Unit-K-left.png); **render:** [front-z-plus, frame0](captures/front-z-plus.png) · [helmet-detail, frame0](captures/helmet-detail.png). Hash đầy đủ ở [findings.json](findings.json).

### ART77-04 · Vỏ pháo, khe dọc và miệng nòng

**DRAFT_OBSERVATION_NOT_APPROVAL** · độ chắc của quan sát: HIGH_VISIBLE_FEATURE.

**Thấy trong ảnh:** Góc cận nhìn từ ngoài/bên dưới cho thấy vỏ sáng dạng khối, các khe tối dọc và mặt miệng tối với viền sáng; những nhóm chi tiết này cũng có trong concept.

**Câu hỏi nháp:** Cần chốt độ vát, độ nổi khe và hình miệng nòng; không gắn số khe hay kích thước chuẩn từ ảnh.

**Giới hạn:** Cận cảnh cố ý cắt thân và không là hình chiếu kỹ thuật Không suy độ sâu nòng, tính kín mesh hoặc hướng bắn gameplay từ ảnh

**Bước duyệt tiếp:** Người duyệt mở concept cận pháo và render cận, ghi các cạnh/miệng cần ưu tiên; khi có model ứng viên mới phải đo lại socket theo hợp đồng nhập.

**Nguồn:** [Ô cận pháo dưới bên phải: vỏ sáng, khe tối dọc, miệng tối viền cyan](../concept/Kai-Unit-K-concept-review.png) · [Pháo tay nhìn bên](../ohmygame-inputs/views/Unit-K-right.png); **render:** [cannon-detail, frame0](captures/cannon-detail.png) · [side-x-minus, frame0](captures/side-x-minus.png). Hash đầy đủ ở [findings.json](findings.json).

### ART77-05 · Nhóm màu và bề mặt vật liệu nháp

**DRAFT_OBSERVATION_NOT_APPROVAL** · độ chắc của quan sát: HIGH_VISIBLE_FEATURE.

**Thấy trong ảnh:** Render có các mảng giáp sáng, petrol tối, khớp tối và điểm sáng nhỏ; concept cũng dùng các nhóm màu này. Các mặt đa giác lớn đọc rõ trong render cận.

**Câu hỏi nháp:** Đây là nhận diện nhóm màu, chưa là khớp palette/PBR hoặc mức hoàn thiện bề mặt được duyệt. Inventory ghi 0 texture/images và 6 material records, chỉ là dữ liệu file.

**Giới hạn:** Ánh sáng cố định, ACES/exposure và nền khác concept Không lấy tên material làm bằng chứng màu nhìn thấy, không so hex/roughness với ảnh concept 0 texture/images không tự chứng minh thiếu chi tiết hình học hoặc yêu cầu phải thêm texture

**Bước duyệt tiếp:** Người duyệt chọn mức chi tiết bề mặt phù hợp bản nháp; ghi rõ trước khi yêu cầu texture/PBR cho ứng viên mới.

**Nguồn:** [Toàn thân và hai ô cận: giáp sáng/petrol, khớp tối, điểm sáng cyan và khóa vàng](../concept/Kai-Unit-K-concept-review.png); **render:** [front-z-plus, frame0](captures/front-z-plus.png) · [cannon-detail, frame0](captures/cannon-detail.png). Hash đầy đủ ở [findings.json](findings.json).

### ART77-06 · Chi tiết bàn tay trái

**NOT_VERIFIED** · độ chắc của quan sát: INSUFFICIENT_FOR_REQUESTED_DETAIL.

**Thấy trong ảnh:** Có silhouette bàn tay ở tay không gắn pháo trong góc trước/bên, nhưng kích thước trong góc toàn thân và tư thế co tay không đủ đọc rõ từng phần ngón.

**Câu hỏi nháp:** Chưa xác minh hình/ngón, độ tách ngón hoặc articulation của bàn tay; không suy từ số bone.

**Giới hạn:** Không có preset cận bàn tay trong bộ sáu góc này 13 skin joints không chứng minh số ngón hoặc chất lượng skin tay

**Bước duyệt tiếp:** Khi người duyệt cần quyết định bàn tay, mở nguồn trong DCC hoặc yêu cầu ảnh cận riêng ở tư thế trung tính; chưa tự thêm yêu cầu số bone/ngón.

**Nguồn:** [Bàn tay ở tay không gắn pháo trong toàn thân trước/sau](../concept/Kai-Unit-K-concept-review.png) · [Bàn tay trong ảnh bên](../ohmygame-inputs/views/Unit-K-left.png); **render:** [front-z-plus, frame0](captures/front-z-plus.png) · [side-x-plus, frame0](captures/side-x-plus.png). Hash đầy đủ ở [findings.json](findings.json).

### ART77-07 · Độ gọn thân và tỉ lệ toàn thân

**NOT_VERIFIED** · độ chắc của quan sát: INSUFFICIENT_FOR_REQUESTED_DETAIL.

**Thấy trong ảnh:** Model render ở pha Run với một chân nâng và tay gập; concept/ảnh phụ là tư thế đứng khác. Thân và chân đều hiện trong các góc toàn thân này.

**Câu hỏi nháp:** Chưa kết luận tiêu chí thân gọn hoặc tỉ lệ đầu/thân/tay chân khớp concept từ hai bộ ảnh khác pose/camera.

**Giới hạn:** Frame0 của timeline có Run source phase0,12, không phải neutral/T-pose Không đo IoU, tỉ lệ pixel hoặc chiều rộng silhouette giữa các ảnh

**Bước duyệt tiếp:** Thu góc trung tính/cùng chuẩn camera của model ứng viên để người duyệt chốt độ gọn; không dùng pose Run hiện tại làm ngưỡng hình thể.

**Nguồn:** [Hai hình toàn thân trước/sau ở tư thế đứng](../concept/Kai-Unit-K-concept-review.png) · [Toàn thân nhìn trước đứng tương đối thẳng](../ohmygame-inputs/views/Unit-K-front.png); **render:** [front-z-plus, frame0](captures/front-z-plus.png) · [side-x-plus, frame0](captures/side-x-plus.png) · [side-x-minus, frame0](captures/side-x-minus.png). Hash đầy đủ ở [findings.json](findings.json).

### ART77-08 · Mảng lưng và giới hạn đọc mặt sau

**DRAFT_OBSERVATION_NOT_APPROVAL** · độ chắc của quan sát: HIGH_VISIBLE_FEATURE.

**Thấy trong ảnh:** Góc sau render cho thấy mảng sáng dạng V ở trên lưng và các mảng tối phía dưới; vùng lưng/khớp sau tối hơn phía trước dưới cùng ánh sáng cố định. Concept sau cũng có mảng sáng trên lưng.

**Câu hỏi nháp:** Có thể ghi dấu hiệu phân mảng lưng, nhưng chưa đánh giá đủ độ chia panel, màu hoặc bề mặt ở vùng tối.

**Giới hạn:** Không xoay ánh sáng theo camera Góc sau tối không tự chứng minh material sai hoặc thiếu mesh

**Bước duyệt tiếp:** Người duyệt đối chiếu dấu hiệu mảng lưng trước; nếu cần duyệt chi tiết vùng tối, yêu cầu kiểm dưới ánh sáng kiểm nhập phù hợp, chưa đổi material chỉ từ capture này.

**Nguồn:** [Toàn thân sau: mảng giáp sáng trên lưng và các mảng petrol](../concept/Kai-Unit-K-concept-review.png) · [Vai/lưng/đai phía sau](../ohmygame-inputs/views/Unit-K-back.png); **render:** [back-z-minus, frame0](captures/back-z-minus.png). Hash đầy đủ ở [findings.json](findings.json).

## Bàn giao cho lần kiểm nhập tiếp theo

Giữ concept chính và các câu hỏi trên khi đánh giá ứng viên mesh mới. Không tự đổi mesh/material từ ghi nhận này. Sau khi có model mới: ghi nguồn/taskID/hash, kiểm hướng/scale/weights/socket, đủ tên clip và chất lượng thực, kiểm asset gate và hai phòng theo hợp đồng hiện hành; G1 vẫn cần người chơi.

Inventory nháp hiện tại có1 raw glTF mesh/6 primitives, loader tạo6 SkinnedMeshes với6.832 position vertices;13 skin joints;11clip tổng, trong đó có7 tên runtime bắt buộc. `Muzzle` theo raw `Forearm.R`, loader `ForearmR`; local+Y là quy ước source đã ghi bởi observer71, không phải quy tắc trục nhập mới. Đủ tên và số liệu không duyệt clip, topology, contact hoặc art. Xem [inventory](glb-inventory.json).
