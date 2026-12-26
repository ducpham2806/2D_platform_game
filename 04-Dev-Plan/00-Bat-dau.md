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

## Đợt gần nhất · [OhMyGame](qa/ST-21-02c/README.md) · [VFX fit](qa/ST-22-45/README.md) · [Dash và Shoot](qa/ST-22-166/README.md)

- [ST-12-03a](stories/ST-12-03a-station-audio.md): chín âm hành động/mục tiêu Trạm phản lực; [ST-21-02b](stories/ST-21-02b-route-3d.md): hồi quy trọn tuyến PC/cảm ứng và retry đã đạt. [Bàn giao OWR](owr/2026-12-02-station-audio-route.md); chưa thay nghiệm thu G1/máy thật.

- [Cổng asset ST-22-33](stories/ST-22-33-asset-contract.md) đã kiểm đủ năm GLB và được nối CI; [bảng âm ST-12-07a](stories/ST-12-07a-audio-access.md) có nút −/+ và kiểm UI/AX độc lập. [Bàn giao OWR](owr/2026-12-02-asset-gate-audio-access.md).

- [ST-22-07a](stories/ST-22-07a-g1-feedback.md) đã bổ sung bộ câu hỏi G1 trong biểu mẫu Trạm phản lực và kiểm lưu/mở lại/gửi báo cáo.

- Gộp thêm nhà kính, lối kỹ thuật và hoạt ảnh quạt/cửa mái Verdant từ PR #16. QB-93 đã có trên main. [Đối chiếu và kết quả kiểm](qa/2026-12-03-gop-verdant/README.md).

## Việc đang chờ

1. Kai: [canvas Unit-K](../canvas/documents/unit-k-production.md) giữ nguồn/concept DRAFT. [ST91](qa/ST-22-91/README.md) có hai GLB nháp đủ 11 clip. [ST103](qa/ST-22-103/README.md) kiểm Pose_Check. [ST104](qa/ST-22-104/README.md) kiểm 11 clip. [ST106](qa/ST-22-106/README.md) loại thử nghiệm Shin.R. [ST107](qa/ST-22-107/README.md) thử chân phải. [ST108](qa/ST-22-108/README.md) so toàn thân. [ST109](qa/ST-22-109/README.md) chọn 12,5/25/12,5%. [ST110](qa/ST-22-110/README.md) giữ tiếp đất. [ST111](qa/ST-22-111/README.md) loại nâng chân. [ST112](qa/ST-22-112/README.md) kiểm IK. [ST113](qa/ST-22-113/README.md) loại XYZ. [ST114](qa/ST-22-114/README.md) giữ tiếp đất. [ST115](qa/ST-22-115/README.md) thử xoay gối. [ST116](qa/ST-22-116/README.md) đo độ nhạy. [ST117](qa/ST-22-117/README.md) thử xoay trước IK. [ST118](qa/ST-22-118/README.md) bù hướng chân. [ST119](qa/ST-22-119/README.md) tách vận tốc. [ST120](qa/ST-22-120/README.md) giữ Y. [ST121](qa/ST-22-121/README.md) loại chỉnh riêng. [ST122](qa/ST-22-122/README.md) giảm biên độ. [ST123](qa/ST-22-123/README.md) đo sai lệch. [ST124](qa/ST-22-124/README.md) bù đúng 0%, chặn 25%. [ST125](qa/ST-22-125/README.md) trùng 164 đỉnh. [ST126](qa/ST-22-126/README.md) thử 9 tỷ lệ. [ST127](qa/ST-22-127/README.md) tìm 7 đỉnh mới. [ST128](qa/ST-22-128/README.md) thử tâm 21,5%. [ST129](qa/ST-22-129/README.md) so bước đo. [ST130](qa/ST-22-130/README.md) tách vận tốc nền. [ST131](qa/ST-22-131/README.md) loại nâng bậc năm. [ST132](qa/ST-22-132/README.md) loại nối cục bộ. [ST133](qa/ST-22-133/README.md) tách hai khớp. [ST134](qa/ST-22-134/README.md) đo hướng giảm. [ST135](qa/ST-22-135/README.md) thử bước 10,24. [ST136](qa/ST-22-136/README.md) thử thời lượng. [ST137](qa/ST-22-137/README.md) quay chậm. [ST138](qa/ST-22-138/README.md) đo ở 60 Hz. [ST139](qa/ST-22-139/README.md) lỗi nhả chạy. [ST140](qa/ST-22-140/README.md) thử đảo chiều. [ST141](qa/ST-22-141/README.md) thử Jump và Dash. [ST142](qa/ST-22-142/README.md) đo lúc nhảy. [ST143](qa/ST-22-143/README.md) so pha Idle. [ST144](qa/ST-22-144/README.md) thử tỷ lệ Run. [ST145](qa/ST-22-145/README.md) đo đỉnh Jump. [ST146](qa/ST-22-146/README.md) thử giảm trọng số Jump. [ST147](qa/ST-22-147/README.md) thử giảm tốc cuối. [ST148](qa/ST-22-148/README.md) giữ Run hoặc Idle. [ST149](qa/ST-22-149/README.md) bù thời gian Run. [ST150](qa/ST-22-150/README.md) giảm tốc Run. [ST151](qa/ST-22-151/README.md) đo vận tốc giày. [ST152](qa/ST-22-152/README.md) kiểm phát lại. [ST153](qa/ST-22-153/README.md) ngắt Jump. [ST154](qa/ST-22-154/README.md) kiểm đầu vào. [ST155](qa/ST-22-155/README.md) đo chân khi bắn và lướt. [ST156](qa/ST-22-156/README.md) ghi hình Dash. [ST157](qa/ST-22-157/README.md) phát lại ở hai tốc độ. [ST158](qa/ST-22-158/README.md) kiểm 300 cặp Dash → Jump. [ST159](qa/ST-22-159/README.md) giữ Kai hiện tại. [ST160](qa/ST-22-160/README.md) xem toàn thân Unit-K nháp. [ST161](qa/ST-22-161/README.md) kiểm chớp lửa và đạn. [ST162](qa/ST-22-162/README.md) so hình chớp lửa. [ST163](qa/ST-22-163/README.md) đo góc lệch. [ST164](qa/ST-22-164/README.md) nâng tay sớm làm tăng đỉnh Δv. [ST165](qa/ST-22-165/README.md) nâng tay cuối Dash vẫn cần 5 bước. [ST166](qa/ST-22-166/README.md) cả 21 tổ hợp tăng đỉnh Δv. Tiếp theo làm mềm bước 4–5 của Shoot nháp. Chờ review độc lập, hợp đồng asset, hai phòng, art và G1.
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
