# Cyber Vanguard · Kiến trúc và trạng thái 3D

[ADR-003](../04-Dev-Plan/adr/ADR-003-platformer-3d-threejs.md) quy định hướng triển khai. [EP-22](../04-Dev-Plan/stories/EP-22-platformer-3d.md) theo dõi các mốc bàn giao.

## Runtime Trạm phản lực

| Thành phần                                      | Trách nhiệm                                                                                      |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `index.html`                                    | Điểm vào duy nhất của bản build, gồm Trạm phản lực, HUD, hướng dẫn và nút cảm ứng                |
| `src/prototype3d/main.ts`                       | Khởi tạo phòng, vòng lặp, trạng thái bắt đầu, tạm dừng, kết thúc và thử lại                      |
| `src/prototype3d/input.ts`                      | Bàn phím và Pointer Events. Chuyển điều hướng màn hình thành hướng di chuyển X/Z theo góc camera |
| `src/prototype3d/view.ts`                       | Cảnh Three.js, camera bám góc 3/4, mesh môi trường, hiệu ứng và mặt đáp                          |
| `src/prototype3d/models.ts`                     | Nạp Kai và kit địa hình, điều khiển hoạt ảnh từ trạng thái logic                                 |
| `src/logic/prototype3d/`                        | Mô phỏng thuần theo bước cố định, va chạm, bắn, relay, checkpoint và vòng thoát                  |
| `src/core/prototype3d-config.ts`                | Kiểm cấu hình phòng từ [prototype3d.json](../03-Data/prototype3d.json)                           |
| `src/prototype3d/measurement.ts`                | Đo thời gian tải, FPS trong lượt và lưu nhận xét theo phòng                                      |
| `scripts/prototype3d-lan.mjs`                   | Phục vụ bản build trên Wi-Fi cục bộ, kiểm đường nhận báo cáo                                     |
| [Asset 3D](../05-Assets/prototype-3d/README.md) | Nguồn Blender, GLB và manifest                                                                   |

Kai đứng và di chuyển trên mặt phẳng X/Z, nhảy theo Y. Hướng camera, vị trí bục, thể tích va chạm, checkpoint và thông số phòng nằm trong cấu hình. Renderer đọc mô phỏng. Dựng và kiểm tuyến với `?gray=1` khi cần đối chiếu hình mẫu với luật đáp.

`src/logic/audio/station-feedback.ts` phân loại thay đổi trạng thái Trạm phản lực sau từng bước cố định. `audio.json → station` định nghĩa chín tone tạm và ngưỡng đáp; parser kiểm trước khi chạy. `VerdantAudio.playStation` phát qua SFX/UI hiện có; cue về đích qua bus UI riêng để không bị cắt khi gameplay chuyển idle, nhưng dừng khi retry/ẩn tab/mute. Không dùng clip hoặc nút bấm để suy ra âm, không đổi mô phỏng. [ST-12-03a](../04-Dev-Plan/stories/ST-12-03a-station-audio.md).

`npm run route -- all` kiểm riêng trọn tuyến Trạm phản lực và retry bằng input thật/read-only `cv3d()`: PC dùng RAF tự nhiên, cảm ứng dùng RAF ảo trong lát tối đa 80 ms. Có hash build, timeout, ảnh và JSON; không thay `npm run smoke` tám ca và không phải đo hiệu năng/G1. [ST-21-02b](../04-Dev-Plan/qa/ST-21-02b/README.md).

`RoomMeasurement` ghi phản hồi G1 tùy chọn trong báo cáo v1 của Trạm phản lực: kiểu điều khiển, điểm Nhảy/Lướt/Bắn và ý muốn chơi tiếp. Form và bản sao JSON dùng chung luồng lưu cục bộ/gửi LAN. [ST-22-07a](../04-Dev-Plan/stories/ST-22-07a-g1-feedback.md).

Theo QB-93, thiết bị có con trỏ chính dạng cảm ứng mở native modal khi khung nhìn dọc. Lượt đang chơi chuyển qua luồng tạm dừng hiện có và cần Tiếp tục sau khi quay ngang. Modal xếp trên Âm thanh và Kết quả đo để giữ focus và nội dung đang điền. [ST-14-02a](../04-Dev-Plan/stories/ST-14-02a-qb93-xoay-ngang.md).

## Đấu trường Verdant

`?arena=thorna` mở trận tập trong cùng điểm vào. [thorna-arena.json](../03-Data/thorna-arena.json) định nghĩa bố trí, thời gian báo đòn và thông số. `ThornaRoom` dùng bước cố định và đầu vào của `PrototypeRoom`. Các vùng báo trên sàn và gai bay lấy tọa độ thế giới từ mô phỏng. Lớp vẽ điều khiển tán, dây leo và lõi của GLB từ trạng thái trận. Giao diện có máu Kai, máu Thorna, tên đòn và nút chơi lại.

Thêm `&measure=1` để đo tải, FPS, các đòn đã vào pha báo và phản hồi về vùng nguy hiểm. Công cụ LAN dùng `--arena` và chỉ nhận báo cáo `thorna-arena` cho phiên đó. Bản lưu trình duyệt và dấu vân tay bản build của trận Verdant có định danh riêng. [Cách kiểm qua LAN](../04-Dev-Plan/qa/ST-22-08/do-lan.md).

Verdant nạp `verdant-kit.glb` với bốn mô-đun dùng chung quy ước của kit Trạm phản lực. `terrain.ts` ghép theo vị trí và kích thước trong dữ liệu phòng. Khi GLB của Verdant lỗi hoặc thiếu hình học, đấu trường dùng kit mẫu và bộ đo ghi `art: fallback`. [Nguồn kit Verdant](../05-Assets/prototype-3d/README.md).

`verdant-scenery.glb` chứa cây, dây leo, khung nhà kính và các mô-đun nước gồm bồn ươm, ống tưới, van, máy bơm, bể và máng thoát. Trường `scenery` của cấu hình đặt mô-đun theo X/Y/Z, góc quay và tỉ lệ. `terrain.ts` hiển thị các bản lặp bằng `InstancedMesh`. Đồ trang trí nằm ngoài mô phỏng. Khi GLB lỗi hoặc ở chế độ khối xám, đấu trường dùng phông nền cây đơn giản. [Ảnh cảnh quan và cụm bơm](../05-Assets/prototype-3d/verdant-bom-va-mang-trong-tran.png).

`verdant-water.ts` cập nhật shader mặt nước, rô-to máy bơm và tay van theo thời gian trong trận. Shader dùng tọa độ thế giới dọc máng để các đoạn thẳng nối tiếp có cùng pha. Các đạo cụ động giữ điểm xoay từ GLB, dừng cùng trận và về pha ban đầu khi chơi lại. [Video hiệu ứng](../05-Assets/prototype-3d/verdant-nuoc-chay-trong-tran.webm).

`verdant-spray.ts` gom vệt phun và giọt bắn vào hai lô hình học theo cặp vòi–bồn trong `waterAnimation.spray`. `verdant-audio.ts` tạo hai vòng âm và đặt nguồn tại các đoạn máng và máy bơm. Âm thanh bắt đầu bằng thao tác vào trận, giảm theo khoảng cách từ Kai và dừng khi tạm dừng hoặc kết thúc. [Video có tiếng](../05-Assets/prototype-3d/verdant-voi-tuoi-va-am-thanh.webm).

`verdant-drainage.ts` lắp ống và vẽ nước rơi từ `waterAnimation.drainage`. Shader trong `verdant-water.ts` dùng cùng pha để mở gợn ở điểm chạm và giới hạn gợn trong mặt nước. Hai tuyến máng phía tây và phía sau nhận nước từ năm bồn. [Video thoát nước](../05-Assets/prototype-3d/verdant-xa-nuoc-trong-tran.webm).

`waterAnimation.returnFlow` dẫn nước từ cuối hai tuyến máng qua bơm hồi đến miệng bể hở. Dùng lại ống và hiệu ứng nước rơi của `verdant-drainage.ts`. Vật liệu `Tank water` dùng shader gợn theo đồng hồ trận với điểm rơi riêng. Bể cấp lại tuyến tưới qua máy bơm cũ. [Video hồi nước](../05-Assets/prototype-3d/verdant-hoi-nuoc-ve-be.webm).

`returnFlow.tank` bổ sung bọt, dao động mặt nước và tiếng nước đổ theo vị trí. Shader bể và độ dài dòng hồi đọc cùng độ lệch mực nước. Bọt hiện quanh điểm rơi và tan trên mặt nước. Tiếng nước đổ dùng chung vòng đời Web Audio của các nguồn Verdant. [Kết quả kiểm ST-22-18](../04-Dev-Plan/qa/ST-22-18/README.md).

Ba mô-đun cửa kỹ thuật, tủ điều khiển và đèn bảo trì nạp từ cùng GLB cảnh quan. Cửa và tủ ở ngoài sàn đấu. `verdant-service.ts` trượt hai cánh theo đồng hồ trận, mở lại theo tiến trình kết trận khi hạ Thorna. Vật liệu đèn cửa và tủ có bản riêng để đổi sáng, đèn cột vẫn vẽ theo lô cảnh quan. [Kiểm hoạt ảnh ST-22-20](../04-Dev-Plan/qa/ST-22-20/README.md).

`PottingBench`, `NurseryRack` và `NurseryCart` dùng lại GLB cảnh quan cùng quy trình đặt `scenery`. Các mô-đun nằm dọc lối kỹ thuật phía đông, bên ngoài vách sàn và mô phỏng chiến đấu. [Ảnh góc chơi ST-22-27](../04-Dev-Plan/qa/ST-22-27/README.md).

`ServiceSlab`, `ServiceGuardrail` và `SupplyCase` bổ sung nền ghép, lan can và thùng vật tư cho lối phía đông. Dữ liệu `scenery` kê cụm sang chậu cùng hai đèn lên mặt nền. Lối này thuộc lớp cảnh quan bên ngoài vách đấu. [Ảnh góc chơi ST-22-28](../04-Dev-Plan/qa/ST-22-28/README.md).

`FernCluster`, `BroadleafCluster` và `GroundcoverPatch` bổ sung cây tầng thấp. Dùng cùng cách đặt `scenery` và vẽ theo lô. Các cụm mọc dọc cạnh ngoài lối kỹ thuật và quanh chân cây, bên ngoài sàn đấu. [Kiểm asset ST-22-29](../04-Dev-Plan/qa/ST-22-29/README.md).

`RoofSpan`, `RoofGlazing` và `RoofVent` là mô-đun cảnh quan cho hàng khung phía sau. Gốc xà và kính trùng gốc khung trong `scenery`. Kính dùng vật liệu trong mờ của GLB. [Ảnh và kết quả ST-22-30](../04-Dev-Plan/qa/ST-22-30/README.md).

`CableTray`, `JunctionCabinet` và `ServiceSupport` nối tiếp lối kỹ thuật phía đông bằng cùng GLB và `InstancedMesh`. Ba tên được parser kiểm; giá đỡ kê máng ở cao độ 0,72 m. Tủ và tuyến cáp nằm ngoài sàn đấu, không thêm mô phỏng hoặc vòng cập nhật. [Kiểm ST-22-32](../04-Dev-Plan/qa/ST-22-32/README.md).

`WallGlazing`, `WallKickplate` và `WallBrace` lắp sau mặt khung ở hai ô phía sau và một ô phía tây. Ô kính dùng chung vật liệu với mái. Ba mô-đun tĩnh dùng danh sách `scenery` và nằm ngoài sàn đấu. [Ảnh và kết quả ST-22-41](../04-Dev-Plan/qa/ST-22-41/README.md).

`GrowRail`, `GrowLamp` và `HangingPlanter` ghép thành ba giàn trên thanh ngang nhà kính, hai ở phía sau và một ở phía tây. Đèn phát sáng qua vật liệu GLB. Các giàn dùng cùng danh sách `scenery` bên ngoài sàn đấu. [Ảnh và kết quả ST-22-42](../04-Dev-Plan/qa/ST-22-42/README.md).

`SeedlingTrough` dùng hình bồn của `SeedlingBed` để trồng riêng `IvoryRosette` và `VerdantSpire`. Ba bồn hoa nằm đúng vị trí của bồn cũ và dùng lại các cặp tọa độ phun, thoát nước đã đặt. [Ảnh và kết quả ST-22-43](../04-Dev-Plan/qa/ST-22-43/README.md).

`CrossingDeck`, `CrossingStep` và `CrossingRail` ghép thành hai cầu qua máng thuộc lớp `scenery`. Một cầu đặt trước cửa bảo trì và một cầu cạnh cụm bể phía tây. Dòng nước và vùng va chạm vẫn đọc từ các cấu hình hiện có. [Ảnh và kết quả ST-22-34](../04-Dev-Plan/qa/ST-22-34/README.md).

`CirculationFan` gắn thanh ngang, `ClimateSensor` kẹp vào cột. Hai bộ gắn trên khung sau và khung tây. [Ảnh và kết quả ST-22-35](../04-Dev-Plan/qa/ST-22-35/README.md).

`verdant-climate.ts` tính góc quay của `CirculationRotor` từ `arena.elapsed`, với tốc độ và thời gian khởi động trong `climateAnimation`. Tạm dừng giữ góc quay, chơi lại đưa góc về tư thế đầu. GLB thiếu trục quay vẫn vẽ quạt tĩnh qua lớp `scenery`. [Video và kết quả ST-22-36](../04-Dev-Plan/qa/ST-22-36/README.md).

`climateAnimation.roofVent` mở năm lá sách của `RoofVent` từ tư thế đóng theo cùng đồng hồ trận. Mỗi lá xoay quanh trục X cục bộ đã đặt theo dốc mái trong GLB. GLB cũ vẫn hiển thị ô mái tĩnh. [Video và kết quả ST-22-37](../04-Dev-Plan/qa/ST-22-37/README.md).

`InspectionDesk`, `InspectionScope` và `SpecimenTray` ghép thành trạm soi mẫu trên tấm `ServiceSlab` cuối lối kỹ thuật phía đông. Cụm dùng hình học tĩnh trong `scenery` ngoài sàn đấu. [Ảnh và kết quả ST-22-38](../04-Dev-Plan/qa/ST-22-38/README.md).

`TrellisPlanter`, `TrellisScreen` và `TrellisVine` ghép thành hai bồn dây leo quay mặt về lối kỹ thuật phía đông. Các mô-đun dùng hình học tĩnh trong `scenery`. [Ảnh và kết quả ST-22-39](../04-Dev-Plan/qa/ST-22-39/README.md).

`WashStation`, `HoseReel` và `WashTray` ghép thành trạm rửa dụng cụ trên nền phía đông, giữa bàn sang chậu và xe đẩy. Bộ là đạo cụ tĩnh trong `scenery`. [Ảnh và kết quả ST-22-40](../04-Dev-Plan/qa/ST-22-40/README.md).

`ServiceCanopy` và `ServiceMarker` là hai mô-đun tĩnh ở lối vào kỹ thuật. Blender, GLB và hợp đồng module/pivot được cập nhật cùng nhau khi gộp PR #16. [Kiểm tích hợp](../04-Dev-Plan/qa/2026-12-03-gop-verdant/README.md).

`attacks.*.warningAudio` định nghĩa âm tạm cho bốn đòn. Vòng lặp gọi `verdant-audio.ts` đúng lúc mô phỏng vào pha báo. Âm báo phát đều hai bên qua cùng Web Audio với âm nền, kể cả khi cảnh quan GLB lỗi. Tạm dừng ngắt âm báo đang phát. [Kiểm âm báo ST-22-21](../04-Dev-Plan/qa/ST-22-21/README.md).

`combatAudio` định nghĩa âm bắn và âm trúng Thorna. Vòng lặp so số viên đã bắn và máu boss trước với sau mỗi bước cố định. `verdant-audio.ts` dùng lại bộ tạo âm, luân phiên cao độ khi bắn và giảm nhóm âm chiến đấu trong lúc phát âm báo đòn. [Kiểm âm bắn ST-22-22](../04-Dev-Plan/qa/ST-22-22/README.md).

`attacks.*.releaseAudio` dùng cùng nhóm âm chiến đấu. `ThornaRoom.attackReleased` chỉ tồn tại trong bước kích hoạt, kể cả khi đòn làm trận chuyển sang kết quả thua ngay trong bước đó. Vòng lặp đọc tín hiệu sau mỗi bước cố định để phát đúng một lần. [Kiểm âm ra đòn ST-22-23](../04-Dev-Plan/qa/ST-22-23/README.md).

`statusAudio` định nghĩa âm đổi pha, choáng, thắng và thua. Hàm `stepArena` đọc đúng thay đổi trạng thái sau bước mô phỏng và ưu tiên kết quả ở bước cuối trận. Âm kết quả dùng nhóm âm chiến đấu và kết thúc trước màn kết quả. [Kiểm âm trạng thái ST-22-24](../04-Dev-Plan/qa/ST-22-24/README.md).

`audio-panel.ts` lưu thiết lập hai phòng ở `cv.audio` và áp dụng mặc định từ [audio.json](../03-Data/audio.json). Nhóm Hiệu ứng điều khiển âm trận và tiếng môi trường, còn Cảnh báo điều khiển âm báo trước và âm đổi pha. Nút tắt tiếng đặt mức tổng về im lặng và giữ các thanh. Âm mẫu đi qua một đường riêng để nghe khi trận tạm dừng. [Kiểm bảng Âm thanh ST-22-25](../04-Dev-Plan/qa/ST-22-25/README.md).

Bảng âm có nút −/+ theo `config.sliderSteps`, chặn ở 0/max và giữ focus ở biên; range vẫn dùng bàn phím/native dialog. Giá trị có số/min/max và văn bản hỗ trợ; thay bằng nút có live feedback. Mẹo iOS/Bluetooth và cuộn trong dialog thuộc UI, không thay vòng đời âm hoặc mô phỏng. [ST-12-07a](../04-Dev-Plan/stories/ST-12-07a-audio-access.md).

`room-music.ts` giải mã nhạc khi vào phòng và phát các lớp cùng mốc thời gian Web Audio. Nhạc Trạm phản lực có một lớp, nhạc Thorna đổi mức ba lớp theo pha và trạng thái choáng. Nhóm Nhạc đứng riêng để chỉnh được khi tạm dừng. Khi mất tiêu điểm, Web Audio ngưng từ vị trí hiện tại. [Nguồn nhạc](../05-Assets/prototype-3d/README.md) · [Kiểm ST-22-26](../04-Dev-Plan/qa/ST-22-26/README.md).

## Hợp đồng model trước build

OhMyGame dùng `ohmygame.json` và `.ohmygame/settings.json` ở gốc repo, chạy npm trong `game/`. `ohmygame-playtest.ts` cài snapshot khi URL có `ohmygamePlaytest=1`; đọc world hiện hành qua getter, sao chép dữ liệu và không cung cấp mutation. Smoke tám ca kiểm bridge gray và sự vắng mặt ở URL thường. `studio:check` dùng validator từ upstream đã ghim để kiểm project, preview và canvas. Canvas Kai lưu tham chiếu và VFX nháp, hai node Tripo chưa tạo mesh/rig/clip. [ST-22-45](../04-Dev-Plan/qa/ST-22-45/README.md) kiểm lắp VFX trên rig phục hồi trong cảnh riêng; Muzzle +Y cần wrapper đổi trục, không thay runtime. [Bàn giao ST-21-02c](../04-Dev-Plan/qa/ST-21-02c/README.md).

`npm run assets-check` đối chiếu năm GLB/manifest bằng Node, kiểm cấu trúc embedded/indexed, số liệu/hash, clip/socket, module reachable, pivot đúng cha và material thực sự được dùng. `npm run assets-test` có fixture lỗi và đối chiếu hợp đồng với consumer TypeScript; CI chạy cả hai trước build. Không thay cho DCC/GLTFLoader/Khronos Validator hoặc duyệt tạo hình. [ST-22-33](../04-Dev-Plan/qa/ST-22-33/README.md).

## Phạm vi đã kiểm

[Thư viện review](../05-Assets/prototype-3d/review/kai-unit-k/README.md) giữ nguồn/concept DRAFT. [ST91](../04-Dev-Plan/qa/ST-22-91/README.md) có hai GLB nháp đủ 11 clip. [ST103](../04-Dev-Plan/qa/ST-22-103/README.md) kiểm Pose_Check. [ST104](../04-Dev-Plan/qa/ST-22-104/README.md) kiểm 11 clip. [ST106](../04-Dev-Plan/qa/ST-22-106/README.md) loại thử nghiệm Shin.R. [ST107](../04-Dev-Plan/qa/ST-22-107/README.md) thử chân phải. [ST108](../04-Dev-Plan/qa/ST-22-108/README.md) so toàn thân. [ST109](../04-Dev-Plan/qa/ST-22-109/README.md) chọn 12,5/25/12,5%. [ST110](../04-Dev-Plan/qa/ST-22-110/README.md) giữ tiếp đất. [ST111](../04-Dev-Plan/qa/ST-22-111/README.md) loại nâng chân. [ST112](../04-Dev-Plan/qa/ST-22-112/README.md) kiểm IK. [ST113](../04-Dev-Plan/qa/ST-22-113/README.md) chưa đạt tiếp đất. Chờ review độc lập, hợp đồng asset, hai phòng, art và G1.

- **Trạm phản lực:** đã chạy trọn tuyến bằng bàn phím và cảm ứng mô phỏng. [Kết quả ST-22-06](../04-Dev-Plan/qa/ST-22-06/README.md).
- **Đo thiết bị thật:** đã làm biểu mẫu và đường nhận cục bộ. Tạm hoãn lượt đo. [ST-22-07](../04-Dev-Plan/qa/ST-22-07/README.md).
- **Verdant:** [bản tập 3D riêng](../qa/cyber-verdant-3d-rehearsal/README.md) có V-B, V-C, Bramble và bài tập V-D. Trận Thorna trong bản build `game/` là phòng tập ST-22-08. Chiến dịch còn chờ tích hợp.

## Tích hợp lịch sử 02/12/2026

Mười nhánh đã có trên main; hai nhánh 2D còn lại được nối lịch sử và giữ nguyên nguồn trong [gói PR #9](../qa/legacy-2d-pr9/README.md). Runtime 3D và các Story EP-21 giữ trạng thái hiện hành. [Rà soát tiến độ và kiểm tra](../04-Dev-Plan/qa/2026-12-02-ra-soat-main.md).

## Đợt OWR 02/12/2026

[OWR](../04-Dev-Plan/owr/2026-12-02-assets-3d.md) chạy Worker độc lập cho nhân vật, môi trường và smoke; Reviewer kiểm lại bản tích hợp. Model Kai được yêu cầu phải thân gọn/giáp xanh: bản chỉnh giáp sáng đã loại, runtime giữ nguồn cũ trong lúc tìm model đúng. [Rà nguồn Kai](../04-Dev-Plan/qa/kai-provenance-2026-12-02.md). Smoke ngắn hai phòng qua `npm run smoke` và job CI riêng không chặn kiểm chính; không thay cho đi trọn tuyến hoặc G1.

## Nguồn đặc tả hệ thống

Dùng [bản đồ hệ thống](../04-Dev-Plan/07-Ban-do-he-thong.md) cho GDD và Story của vũ khí, boss, nhiệm vụ, RPG, lưu dữ liệu và giao diện. Dùng [quy tắc biên](../01-GDD/17-Quy-tac-bien.md) làm đầu vào cho ca hồi quy khi nối các hệ thống ấy vào chiến đấu 3D. Mốc hoàn tất của quy tắc logic và mốc nghiệm thu trong 3D theo dõi riêng.

Lệnh chạy, build và kiểm nằm trong [README](README.md).
