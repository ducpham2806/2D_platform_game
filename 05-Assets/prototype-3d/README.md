# Asset mẫu three.js của Cyber Vanguard

[Định hướng hình khối](art-direction.md) và [manifest 3D](manifest.json) dùng cho asset game 3D.

| Nguồn Blender | Tệp chạy trong game | Nội dung |
| --- | --- | --- |
| [kai.blend](kai.blend) | [kai.glb](../../game/public/assets/prototype3d/kai.glb) | Kai low-poly, 2.020 tam giác, 11 xương, điểm `Muzzle` và bảy clip `Idle`, `Run`, `Jump`, `Fall`, `Land`, `Dash`, `Shoot` |
| [terrain-kit.blend](terrain-kit.blend) | [terrain-kit.glb](../../game/public/assets/prototype3d/terrain-kit.glb) | Bốn mô-đun `Floor`, `Platform`, `Edge`, `Wall`, tổng 704 tam giác |
| [thorna.blend](thorna.blend) | [thorna.glb](../../game/public/assets/prototype3d/thorna.glb) | Warden thực vật–cơ khí, 1.668 tam giác. Tán lá, hai dây leo và tâm lõi có điểm xoay riêng. Dùng trong đấu trường Verdant 3D. |
| [verdant-kit.blend](verdant-kit.blend) | [verdant-kit.glb](../../game/public/assets/prototype3d/verdant-kit.glb) | Sàn nhà kính, bục đáp viền sáng, gờ và vách phủ rêu. 360 tam giác, khoảng 26 KiB. |
| [verdant-scenery.blend](verdant-scenery.blend) | [verdant-scenery.glb](../../game/public/assets/prototype3d/verdant-scenery.glb) | Cảnh quan Verdant gồm cụm bảo trì, nhà kính, hệ nước, khu ươm và các trạm kỹ thuật. Số đo hiện tại trong [manifest](manifest.json). |

**Kai đang chờ tìm nguồn đúng:** chủ dự án yêu cầu bản thân gọn, giáp xanh. GLB giáp sáng ở bảng vẫn là prototype cũ, không phải mẫu tạo hình được duyệt. [Báo cáo rà nguồn/worktree](../../04-Dev-Plan/qa/kai-provenance-2026-12-02.md).

Kai dùng gốc ở chân, chiều cao gần 1,8 m và hướng mặt về −Y trong Blender. Sau khi xuất GLB, trục Y hướng lên và mặt hướng +Z trong three.js. Nòng pháo gắn vào xương tay phải. Hai clip lặp là `Idle` và `Run`. Các clip giữ Kai tại gốc, còn chuyển động và sát thương chạy theo dữ liệu phòng.

Mặt đi của sàn và bục tại z = 0 trong Blender. Chân vách tại z = 0. Các mô-đun có dấu chân danh định 1 × 1 m, có thể ghép trong Blender hoặc đặt từ JSON. Vật liệu phẳng và màu phát sáng nằm trong GLB.

Đây là asset dựng riêng cho Cyber Vanguard. Tái tạo từ gốc repo bằng Blender 4.5 LTS.

```sh
blender --background --python 05-Assets/prototype-3d/build_assets.py
```

Script tái tạo cả hai nguồn `.blend` và hai bản `.glb`. Khi chỉnh asset thủ công, lưu nguồn trước rồi xuất GLB với tên mô-đun và clip như trong bảng. Trong tùy chọn xuất GLB, bật **Set All glTF Animation Starting at 0** để mỗi clip phát từ giây 0, dù các dải NLA đặt nối tiếp nhau trên timeline Blender.

Thorna dùng gốc chân, GLB hướng +Z và cao 3,15 đơn vị. `ThornaCrown` và `ThornaVineLeft`/`ThornaVineRight` giữ điểm xoay khi xuất. `ThornaCoreFocus` nằm ở lõi. Điểm xoay và vật liệu `ThornaShell`/`ThornaCore` cho phép lớp vẽ biểu đạt trạng thái boss. Dựng lại riêng Thorna từ gốc repo.

```sh
blender --background --python 05-Assets/prototype-3d/build_thorna.py
```

[Ảnh xem riêng model Thorna](thorna-goc-3-4.png) dùng cùng GLB, render ở góc trực giao 3/4. [Ảnh trong trận Verdant](../../04-Dev-Plan/qa/ST-22-08/README.md) cho thấy hoạt ảnh và vùng báo trên sàn. [Trạm phản lực](../../game/README.md) dùng Kai và kit địa hình.

Kit Verdant giữ các tên `Floor`, `Platform`, `Edge`, `Wall`. Mặt sàn và bục ở Y=0 trong GLB. Gờ nằm dưới mặt đáp, chân vách ở Y=0. Bốn mẫu đặt cách nhau trong Blender để dễ chọn, khi chạy game dùng gốc riêng của từng mô-đun và kích thước từ dữ liệu phòng. [Ảnh kit khi Thorna báo Gai Quạt](verdant-trong-tran.png).

```sh
blender --background --python 05-Assets/prototype-3d/build_verdant_kit.py
```

`CanopyTree` và `GreenhouseBay` lấy gốc ở chân. `ClimbingVine` lấy gốc tại điểm treo và rủ xuống khoảng 3,2 m ở tỉ lệ 1. Mặt khung và dây nhìn về +Z trong GLB. Chỉnh tọa độ, hướng quay và tỉ lệ ở trường `scenery` của [thorna-arena.json](../../03-Data/thorna-arena.json). [Ảnh cảnh quan trong trận Thorna](verdant-canh-quan-thorna.png).

`SeedlingBed`, `IrrigationPipe` và `WaterValve` lấy gốc giữa dấu chân ở Y=0. Tâm ống ở Y=0,91 và chạy dọc X. Ống dài 3,2 m, van rộng 1,04 m tính từ đầu nối này sang đầu nối kia. Vòi tưới và tay quay hướng +Z. [Ảnh hệ tưới quanh sàn đấu](verdant-tuoi-trong-tran.png).

`WaterPump`, `WaterTank` và `DrainChannel` dùng gốc đặt trên nền tại Y=0. Máy bơm có hai đầu nối X=±0,80 m, bể có một đầu nối X=+1,55 m. Cả hai dùng tâm ống Y=0,91 để ghép với tuyến tưới. Mỗi đoạn máng dài 2,8 m dọc X và có song chắn. [Ảnh cụm bơm, bể và máng trong trận](verdant-bom-va-mang-trong-tran.png).

Giữ tên `PumpRotor` và `ValveHandwheel` cùng trục quay +Z khi chỉnh nguồn. Three.js quay hai bộ phận từ đồng hồ trận. Vật liệu `Drain water` nhận shader với gợn chảy theo −X cục bộ và nối pha giữa các đoạn máng. Sửa tốc độ và chu kỳ trong trường `waterAnimation` của [thorna-arena.json](../../03-Data/thorna-arena.json). [Video hiệu ứng trong trận](verdant-nuoc-chay-trong-tran.webm).

Mép vòi tưới tại X=±0,94, Y=1,065 và Z=+0,43 trong mô-đun ống. Khi dời vòi hoặc bồn trong đấu trường, chỉnh cặp điểm thế giới `from` và `to` trong `waterAnimation.spray.jets`. Điểm `to` nằm vừa trên lớp đất của bồn. Tiếng nước và tiếng bơm được tạo bằng Web Audio khi bắt đầu trận. [Video có tiếng trong đấu trường](verdant-voi-tuoi-va-am-thanh.webm).

`waterAnimation.drainage.outlets` đặt điểm bắt ống vào bồn (`from`) và điểm rơi trên mặt máng (`to`) theo tọa độ thế giới. Đầu xả nằm phía trên `to` một khoảng `dropHeight`. Các đoạn máng dùng lại mô-đun `DrainChannel`. Gợn được vẽ trong vật liệu mặt nước ngay tại điểm rơi. [Video nước xả và gợn trong máng](verdant-xa-nuoc-trong-tran.webm).

`waterAnimation.returnFlow.routes` đặt ba nhánh ống gồm hai đường thu về bơm hồi và một đường đẩy lên bể. Miệng bể hở để thấy mặt nước `Tank water` ở Y=2,32 tính từ gốc bể. Chỉnh điểm rơi trong `returnFlow.outlets` khi đổi miệng xả hoặc vị trí bể. [Video nước đổ lại vào bể](verdant-hoi-nuoc-ve-be.webm).

`returnFlow.tank` đặt biên độ và chu kỳ dao động mực nước, bán kính bọt cùng âm lượng nước đổ. Three.js dịch mặt nước và chân dòng đổ theo cùng độ cao để dòng luôn chạm bể. Nguồn tiếng nằm ở điểm rơi. [Cận cảnh bể và bản ghi có tiếng](../../04-Dev-Plan/qa/ST-22-18/README.md).

`ServiceGate`, `ServiceCabinet` và `ServiceLamp` hướng mặt về +Z, gốc giữa chân ở Y=0. Chiều cao lần lượt là 3,24 m, 1,68 m và 1,08 m ở tỉ lệ 1. Dựng lại bằng script cảnh quan ở trên, dùng hình học trong [build_verdant_service.py](build_verdant_service.py). Các vị trí đặt nằm trong `scenery`. [Ảnh cụm cửa trong đấu trường](../../04-Dev-Plan/qa/ST-22-19/README.md).

Hai cánh `ServiceLeafLeft` và `ServiceLeafRight` lấy tư thế đóng trong GLB. Runtime trượt mỗi cánh theo X cục bộ vào hốc hai bên. `serviceAnimation` đặt quãng trượt và thời gian đóng. Vật liệu `Service lens` trên cửa và tủ đổi độ sáng cùng chuyển động. [Ảnh và video cửa chạy trong trận](../../04-Dev-Plan/qa/ST-22-20/README.md).

`PottingBench`, `NurseryRack` và `NurseryCart` lấy gốc giữa chân hoặc bánh tại Y=0, hướng mặt về +Z. Ba mô-đun cao lần lượt 1,40 m, 2,11 m và 1,08 m ở tỉ lệ 1. Bàn và kệ dùng chung hình khay, xe đẩy có khay cây non và tay nắm. Dựng lại bằng script cảnh quan với hình học trong [build_verdant_nursery.py](build_verdant_nursery.py). [Ảnh cụm sang chậu trong trận](../../04-Dev-Plan/qa/ST-22-27/README.md).

`ServiceSlab` lấy gốc ở đáy, rộng 2,90 m theo X và ghép mỗi 3,60 m theo Z. Mặt kê đạo cụ cao 0,10 m. `ServiceGuardrail` dài theo X cục bộ và cao 0,81 m tính từ chân. `SupplyCase` lấy gốc giữa chân thùng, tay xách hướng +Z. Dựng lại cùng GLB cảnh quan với [build_verdant_walkway.py](build_verdant_walkway.py). [Ảnh lối kỹ thuật trong trận](../../04-Dev-Plan/qa/ST-22-28/README.md).

`FernCluster`, `BroadleafCluster` và `GroundcoverPatch` lấy gốc ở chân tại Y=0 và cao lần lượt 0,87 m, 1,64 m và 0,32 m ở tỉ lệ 1. Dựng lại bằng script cảnh quan với hình học trong [build_verdant_understory.py](build_verdant_understory.py). [Ba mẫu Blender và ảnh trong trận](../../04-Dev-Plan/qa/ST-22-29/README.md).

`RoofSpan` và `RoofGlazing` dùng cùng gốc và hướng với `GreenhouseBay`, lắp phía sau khung theo −Z trong GLB. Xà mái nối sâu 2,20 m tính từ mặt khung. Kính dùng vật liệu hai mặt với alpha 0,43. `RoofVent` lấy gốc ở tâm ô trên mặt dốc phải. Dựng lại cùng GLB cảnh quan với [build_verdant_roof.py](build_verdant_roof.py). [Ảnh Blender và góc chơi](../../04-Dev-Plan/qa/ST-22-30/README.md).

`WallGlazing`, `WallKickplate` và `WallBrace` lấy gốc trên mặt đất, lùi 0,12 m sau mặt khung theo −Z trong GLB. Ray kính và gối giằng bám hai thanh ngang ở cao độ 0,75 m và 3,75 m. Ô kính dùng vật liệu của mái, với hai cánh cố định trên hai ray để tạo dáng cửa hé. [Mã dựng](build_verdant_wall.py) · [Ảnh Blender và góc chơi](../../04-Dev-Plan/qa/ST-22-41/README.md).

`GrowRail` lấy gốc tại cao độ thanh ngang của khung. Tâm ray nhô 1,01 m theo +Z trong GLB và thấp hơn gốc 0,16 m. Gốc của `GrowLamp` và `HangingPlanter` nằm trên đường tâm ray, có thể dịch dọc ray theo chiều X. Đèn dùng vật liệu phát sáng dịu trên mặt tán quang. [Mã dựng](build_verdant_grow_station.py) · [Ảnh lắp thử](../../04-Dev-Plan/qa/ST-22-42/README.md).

`SeedlingTrough` dùng hình bồn của `SeedlingBed` với mặt đất ở Y=0,81 m tính từ chân. `IvoryRosette` và `VerdantSpire` lấy gốc ngay dưới mặt đất trồng, cao lần lượt khoảng 0,78 m và 1,04 m ở tỉ lệ 1. Có thể phối vị trí, góc quay và tỉ lệ riêng của từng cây trong `scenery`. [Mã dựng cây](build_verdant_flowers.py) · [Ảnh mẫu](../../04-Dev-Plan/qa/ST-22-43/README.md).

`CrossingDeck` lấy gốc ở giữa cầu, trên mặt đất. Cầu dài theo Z trong GLB và cao 0,422 m đến mép sàn. Cặp `CrossingStep` đặt cách tâm cầu 0,93 m về hai đầu, quay mặt bậc thấp ra ngoài. `CrossingRail` đặt trên mép dầm ở cao độ mặt sàn. [Mã dựng](build_verdant_crossing.py) · [Ảnh lắp qua máng](../../04-Dev-Plan/qa/ST-22-34/README.md).

`CirculationFan` lấy gốc ở thanh ngang của khung và có đường kính ngoài khoảng 1,39 m. `ClimateSensor` lấy gốc giữa pát kẹp vào cột và cao 0,74 m ở tỉ lệ 1. Cả hai hướng mặt +Z trong GLB. [Mã dựng](build_verdant_climate.py) · [Ảnh lắp trên khung](../../04-Dev-Plan/qa/ST-22-35/README.md).

`CirculationRotor` chứa năm cánh và lấy gốc ở tâm trục của quạt, thấp hơn giá treo 0,82 m. Game quay mô-đun con quanh Z cục bộ theo `climateAnimation` và đồng hồ trận. [Video hoạt ảnh](../../04-Dev-Plan/qa/ST-22-36/README.md).

`RoofVent` có năm bản lề `RoofLouver1` đến `RoofLouver5`. Trục X cục bộ của từng lá bám dốc mái. Bản lề được kê lên 0,168 m so với mặt dốc tại tâm ô để lá có khoảng hở với xà. Game điều khiển góc mở từ `climateAnimation.roofVent`. [So hai tư thế và video](../../04-Dev-Plan/qa/ST-22-37/README.md).

`InspectionDesk` lấy gốc ở giữa chân bàn, với mặt kê cao 1 m. `InspectionScope` và `SpecimenTray` lấy gốc ở đáy, hướng mặt +Z trong GLB. Lắp riêng kính và khay trên mặt bàn qua `scenery`. [Mã dựng](build_verdant_inspection.py) · [Ảnh trạm soi mẫu](../../04-Dev-Plan/qa/ST-22-38/README.md).

`TrellisPlanter` lấy gốc giữa chân bồn, mặt đất trồng cao 0,44 m. Ở tỉ lệ 1, gốc `TrellisScreen` cao 0,42 m và lùi 0,24 m theo −Z so với gốc bồn. `TrellisVine` có gốc cao 0,43 m và lùi 0,15 m. Nhân các độ lệch này theo tỉ lệ của cả bộ trong `scenery`. [Mã dựng](build_verdant_trellis.py) · [Ảnh giàn dây leo](../../04-Dev-Plan/qa/ST-22-39/README.md).

`WashStation` lấy gốc giữa chân bồn. `HoseReel` lấy gốc ở pát gắn, đặt tại (0,83, 0,64, 0,15) trong hệ X/Y/Z cục bộ của bồn và quay thêm 90° quanh Y. `WashTray` lấy gốc ở đáy và đặt trên mặt hong cao 1,066 m. [Mã dựng](build_verdant_wash_station.py) · [Ảnh bộ lắp](../../04-Dev-Plan/qa/ST-22-40/README.md).

`ServiceCanopy` và `ServiceMarker` ghép bên cửa kỹ thuật từ `scenery`. [Nguồn dựng](build_verdant_entry.py), [kiểm tích hợp](../../04-Dev-Plan/qa/2026-12-03-gop-verdant/README.md).

```sh
blender --background --python 05-Assets/prototype-3d/build_verdant_scenery.py
```

## Nhạc nền hai phòng

[build_music.py](build_music.py) chứa phần phối nguyên bản, tạo nhạc từ sóng tổng hợp và bộ gõ tạo bằng mã. Nhạc Trạm phản lực gồm một lớp stereo. Nhạc Verdant gồm lớp nền stereo và hai lớp bổ sung mono. Tệp M4A/AAC có sẵn trong [thư mục âm thanh bản phát hành](../../game/public/assets/audio/). BPM, số ô nhịp, âm lượng và thứ tự lớp lấy từ [audio.json](../../03-Data/audio.json).

Dựng lại trên macOS từ thư mục gốc bằng Python 3 và `afconvert` có sẵn.

```sh
python3 05-Assets/prototype-3d/build_music.py
```

[Video nhạc Verdant qua ba pha](../../04-Dev-Plan/qa/ST-22-26/README.md).

`CableTray`, `JunctionCabinet` và `ServiceSupport` dùng lại vật liệu của cụm kỹ thuật. Máng dài 2,8 m dọc X, đáy tại Y=0; tủ và chân giá đỡ đặt trên nền tại Y=0. Yên giá đỡ cao 0,72 m, trùng đáy máng khi ghép. Đặt tuyến ngoài vách đông từ cấu hình `scenery`; hình học không thêm va chạm. [Nguồn dựng](build_verdant_maintenance.py), [ảnh và kiểm ST-22-32](../../04-Dev-Plan/qa/ST-22-32/README.md).

Đợt ST-22-32 dựng lại scenery bằng Blender 4.3.2, giữ nguyên hình học/vật liệu/pivot cũ. Lệnh tái tạo từ gốc repo: `blender --background --python 05-Assets/prototype-3d/build_verdant_scenery.py`. Các nguồn asset khác vẫn giữ phiên bản và quy trình riêng ghi trong manifest.

Âm hành động/mục tiêu Trạm phản lực ở `audio.json → station` được tạo trực tiếp bằng bộ tổng hợp Web Audio của dự án trong `verdant-audio.ts`, không tải thêm file âm hoặc dùng nguồn ngoài. Chín cue có biến thể/ngưỡng được kiểm khi nạp. [Phạm vi, nguồn và bản ghi ST-12-03a](../../04-Dev-Plan/qa/ST-12-03a/README.md); đây là âm tạm, chưa phải duyệt âm cuối hoặc phép đo mệt tai.

## Cổng kiểm asset trước tích hợp

Trong `game/`, `npm run assets-check -- --out .prototype3d-playtests/assets/report.json` đối chiếu năm GLB với manifest; `npm run assets-test` kiểm các ca lỗi. CI chạy cả hai. Manifest giữ hash, số liệu và tên module/clip/socket/pivot/vật liệu được runtime sử dụng; khi nguồn đổi có chủ đích, phải cập nhật và review hợp đồng tương ứng.

[ST-22-33](../../04-Dev-Plan/stories/ST-22-33-asset-contract.md) chỉ kiểm cấu trúc/hợp đồng kỹ thuật nội bộ, không thay cho Khronos glTF Validator, kiểm topology, rig deformation, hướng trục bằng mắt hoặc duyệt tạo hình trong game. Kai hiện tại vẫn là prototype cũ, `art_direction_accepted: false`; cổng đạt không làm model này thành mẫu Kai đúng.
