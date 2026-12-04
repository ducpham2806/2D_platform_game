# Bắt đầu phiên · Cyber Vanguard 3D

## Mốc hiện tại

- Cyber Vanguard là action-platformer 3D. Kai đi theo chiều sâu, camera phối cảnh bám góc 3/4. [Quyết định kỹ thuật](adr/ADR-003-platformer-3d-threejs.md).
- Trang gốc mở thẳng [Trạm phản lực](../game/README.md). Đã chạy trọn tuyến với bàn phím và cảm ứng giả lập. [Bản tập Verdant](../qa/cyber-verdant-3d-rehearsal/README.md) có tuyến riêng cho V-B, V-C, Bramble và V-D.
- Kai, kit địa hình và Thorna có nguồn Blender và GLB. Chọn **Đấu với Thorna** ở màn đầu để mở trận tập Verdant 3D. [Gói asset và manifest](../05-Assets/prototype-3d/README.md). Nguồn thử đã bàn giao: [Kai / Unit-K](../05-Assets/prototype-3d/review/kai-unit-k/README.md), [asset 3D rời](../05-Assets/prototype-3d/review/detached-3d/README.md), [nghiên cứu Bramble](../05-Assets/prototype-3d/review/bramble-studies/README.md). Đây là nguồn chỉnh sửa, không thay Kai mặc định.
- Sàn, bục và vách trong đấu trường dùng kit Verdant riêng. [ST-22-10](stories/EP-22-platformer-3d.md), [ảnh kit trong trận](../05-Assets/prototype-3d/verdant-trong-tran.png).
- Cây, dây leo và khung nhà kính nằm quanh trận Thorna. [ST-22-11](stories/EP-22-platformer-3d.md), [ảnh cảnh quan](../05-Assets/prototype-3d/verdant-canh-quan-thorna.png).
- Bồn ươm, ống tưới và van tay quay đã đặt dọc hai cạnh nhà kính. [ST-22-12](stories/EP-22-platformer-3d.md), [ảnh hệ tưới](../05-Assets/prototype-3d/verdant-tuoi-trong-tran.png).
- Bể chứa và máy bơm nối vào tuyến tưới phía tây, với máng thoát chạy dọc lối kỹ thuật. [ST-22-13](stories/EP-22-platformer-3d.md), [ảnh cụm bơm](../05-Assets/prototype-3d/verdant-bom-va-mang-trong-tran.png).
- Nước chảy trong máng, rô-to bơm quay và hai van chuyển động lệch nhịp trong trận. [ST-22-14](stories/EP-22-platformer-3d.md), [video](../05-Assets/prototype-3d/verdant-nuoc-chay-trong-tran.webm).
- Vòi phun vào bồn ươm. Tiếng từ máng nước và máy bơm nghe rõ hơn khi Kai tiến lại gần. [ST-22-15](stories/EP-22-platformer-3d.md), [video có tiếng](../05-Assets/prototype-3d/verdant-voi-tuoi-va-am-thanh.webm).
- Năm bồn thoát nước xuống máng phía tây và phía sau, với gợn lan ở từng điểm rơi. [ST-22-16](stories/EP-22-platformer-3d.md), [video cận cảnh](../05-Assets/prototype-3d/verdant-xa-nuoc-trong-tran.webm).
- Hai máng nối qua bơm hồi về bể hở. Nước đổ vào bể và tạo gợn tại điểm chạm. [ST-22-17](stories/EP-22-platformer-3d.md), [video hồi nước](../05-Assets/prototype-3d/verdant-hoi-nuoc-ve-be.webm).
- Bể có bọt, mực nước dao động và nguồn tiếng nước đổ riêng. [ST-22-18](stories/EP-22-platformer-3d.md), [ảnh và video có tiếng](qa/ST-22-18/README.md).
- Cửa kỹ thuật, tủ điều khiển và bốn đèn bảo trì có bản thử trong đấu trường. [ST-22-19](stories/EP-22-platformer-3d.md), [ảnh PC và màn ngang](qa/ST-22-19/README.md).
- Cửa kỹ thuật khép khi vào trận, mở lại khi hạ Thorna. Tủ điều khiển đổi độ sáng cùng cửa. [ST-22-20](stories/EP-22-platformer-3d.md), [ảnh và video](qa/ST-22-20/README.md).
- Bốn đòn Thorna có âm báo riêng phát cùng tín hiệu trên sàn. [ST-22-21](stories/EP-22-platformer-3d.md), [video có tiếng](qa/ST-22-21/README.md).
- Arc Cannon có tiếng bắn và tiếng trúng Thorna. Khi có âm báo đòn, nhóm âm chiến đấu giảm âm lượng. [ST-22-22](stories/EP-22-platformer-3d.md), [video có tiếng](qa/ST-22-22/README.md).
- Bốn đòn Thorna có tiếng riêng lúc kích hoạt, sau khoảng lặng cuối thời gian báo trước. [ST-22-23](stories/EP-22-platformer-3d.md), [video có tiếng](qa/ST-22-23/README.md).
- Thorna có âm đổi pha và âm choáng sau Hoa Nở. Hai kết quả thắng và thua có âm riêng. [ST-22-24](stories/EP-22-platformer-3d.md), [kết quả kiểm](qa/ST-22-24/README.md).
- Bản 3D có bảng Âm thanh với Tổng, Hiệu ứng, Cảnh báo đòn boss, Giao diện và nút tắt tiếng nhanh. [ST-22-25](stories/EP-22-platformer-3d.md), [ảnh PC và màn ngang](qa/ST-22-25/README.md).
- Trạm phản lực có nhạc riêng. Trận Thorna dùng ba lớp vào theo pha, với thanh Nhạc trong bảng Âm thanh. [ST-22-26](stories/EP-22-platformer-3d.md), [video và kết quả kiểm](qa/ST-22-26/README.md).
- Lối kỹ thuật Verdant có bàn sang chậu, kệ khay ươm và xe đẩy cây non. [ST-22-27](stories/EP-22-platformer-3d.md), [ảnh PC và màn ngang](qa/ST-22-27/README.md).
- Nền ghép, lan can thấp và thùng vật tư tạo thành lối kỹ thuật phía đông quanh cụm sang chậu. [ST-22-28](stories/EP-22-platformer-3d.md), [ảnh trong trận](qa/ST-22-28/README.md).
- Dương xỉ, bụi lá bản rộng và thảm lá phủ các dải đất cạnh lối kỹ thuật và chân cây. [ST-22-29](stories/EP-22-platformer-3d.md), [ảnh mẫu và trong trận](qa/ST-22-29/README.md).
- Ba khung sau nhà kính có xà nối mái, hai bộ kính mờ và một ô thông gió lá sách. [ST-22-30](stories/EP-22-platformer-3d.md), [ảnh Blender và góc chơi](qa/ST-22-30/README.md).

- Rà soát 02/12/2026 và kiểm kê nhánh: [báo cáo](qa/2026-12-02-ra-soat-main.md). PR #9 được gộp lịch sử, mã 2D giữ trong [gói tham khảo](../qa/legacy-2d-pr9/README.md); chuyển tính năng vẫn theo EP-21.

- Đợt [OWR 02/12](owr/2026-12-02-assets-3d.md): bộ bảo trì Verdant ST-22-32 và smoke 3D ST-21-02 đã qua kiểm độc lập. Kai phải thân gọn/giáp xanh; [đang tìm model đúng](qa/kai-provenance-2026-12-02.md), bản chỉnh giáp sáng đã loại.

## Đợt gần nhất · [OhMyGame](qa/ST-21-02c/README.md) · [VFX fit](qa/ST-22-45/README.md) · [Shoot prediction taper](qa/ST-22-61/README.md)

- [ST-12-03a](stories/ST-12-03a-station-audio.md): chín âm hành động/mục tiêu Trạm phản lực; [ST-21-02b](stories/ST-21-02b-route-3d.md): hồi quy trọn tuyến PC/cảm ứng và retry đã đạt. [Bàn giao OWR](owr/2026-12-02-station-audio-route.md); chưa thay nghiệm thu G1/máy thật.

- [Cổng asset ST-22-33](stories/ST-22-33-asset-contract.md) đã kiểm đủ năm GLB và được nối CI; [bảng âm ST-12-07a](stories/ST-12-07a-audio-access.md) có nút −/+ và kiểm UI/AX độc lập. [Bàn giao OWR](owr/2026-12-02-asset-gate-audio-access.md).

- [ST-22-07a](stories/ST-22-07a-g1-feedback.md) đã bổ sung bộ câu hỏi G1 trong biểu mẫu Trạm phản lực và kiểm lưu/mở lại/gửi báo cáo.

- Gộp thêm nhà kính, lối kỹ thuật và hoạt ảnh quạt/cửa mái Verdant từ PR #16. QB-93 đã có trên main. [Đối chiếu và kết quả kiểm](qa/2026-12-03-gop-verdant/README.md).

## Việc đang chờ

1. Kai: [canvas Unit-K](../canvas/documents/unit-k-production.md) có concept/bốn góc; [study VFX](qa/ST-22-45/README.md) đã kiểm lắp trên rig phục hồi. [Curve chân](qa/ST-22-49/README.md) và [Shoot mới](qa/ST-22-50/README.md) đã kiểm kỹ thuật; preview/mixer đạt phạm vi nháp. [Fall](qa/ST-22-51/README.md) và [Land recovery](qa/ST-22-52/README.md) đã kiểm kỹ thuật nháp, đủ bảy tên clip; [ST-22-53](qa/ST-22-53/README.md) thêm pha giữ target chân trên bản sao. [ST-22-54](qa/ST-22-54/README.md) kiểm moving-source blend: 24 preset ngắn đạt hữu hạn, tám baseline fade dài cần xử lý; [ST-22-55](qa/ST-22-55/README.md) có retiming riêng cho32 preset đạt hữu hạn, đổi lại plant/end trễ0,21s. [ST-22-56](qa/ST-22-56/README.md) có Shoot tay phải giữ body/feet và Muzzle VFX trong dải thử. [ST-22-57](qa/ST-22-57/README.md) so restart/queue: body theo base; restart nhảy pose tay, queue trễ0,4s. [ST-22-58](qa/ST-22-58/README.md) có pose carry giữ C0 tại cut và lịch fire nguồn trong mẫu. [ST-22-59](qa/ST-22-59/README.md) đo mismatch vận tốc Muzzle default0,307m/s/rapid8,290m/s dù pose liền; cần candidate giữ vận tốc. [ST-22-60](qa/ST-22-60/README.md) có candidate giảm mismatch default còn2,736e−5m/s, rapid≤1,932e−5m/s; arc rapid khác control345mm. [ST-22-61](qa/ST-22-61/README.md) thử integrated taper3: max rapid deviation vs oldC0 còn170,308mm (giảm50,65% so constant), finite cut gaps default/rapid≤2,719e−5m/s tại h1/15360. Còn duyệt remaining arc/C1/C2/retrigger policy, full-state cancellation, world contact và mỹ thuật. Model/rig mới chờ Tripo provider trong OhMyGame. Theo dõi mục tiêu cũ ở [ST-22-31](stories/ST-22-31-kai-silhouette.md).
2. Lượt đo trên điện thoại thật tạm hoãn theo yêu cầu. [Trạm phản lực](qa/ST-22-07/README.md), [Thorna](qa/ST-22-08/do-lan.md).
3. Ghi kết quả chơi thử ở [cổng G1](05-Cong-Prototype.md). G2 và MVP theo [kế hoạch](01-Ke-hoach-lam-viec.md) và [cổng MVP](08-Cong-MVP.md).
4. Chốt kênh gửi đo lường MVP trong [ADR-002](adr/ADR-002-do-luong-mvp.md).

## Đọc theo việc

| Việc | Nguồn |
| --- | --- |
| Tiếp tục phiên | [Nhật ký gần nhất](06-Nhat-ky-phien.md) |
| Chạy và sửa game | [Cách chạy](../game/README.md), [kiến trúc](../game/CONTEXT.md) |
| Thiết kế | [GDD](../01-GDD/01-GDD-chinh.md), [danh mục hệ thống](07-Ban-do-he-thong.md), [quy tắc biên](../01-GDD/17-Quy-tac-bien.md) |
| Kế hoạch gameplay và asset | [EP-22](stories/EP-22-platformer-3d.md), [Stage 2–4](stories/EP-15-stage-2-4.md) |
| Dựng asset | [Nguồn Blender](../05-Assets/prototype-3d/README.md), [định hướng hình khối](../05-Assets/prototype-3d/art-direction.md) |
| Chơi thử và phát hành | [QA](qa/README.md), [Test và Launch](04-Test-va-Launch.md), [việc chủ dự án](06-Viec-can-lam.md) |
