# Review độc lập frozen ST-22-71/72

**PASS trong phạm vi diagnostic; không có lỗi chặn tìm thấy.** 20 nhóm PASS (18 kiểm/quan sát riêng +2 nhóm tái lập CLI dùng mã gốc),0 NEEDS WORK;2 nhóm ngoài phạm vi NOT VERIFIED. Asset/model/preview/runtime tiếp tục DRAFT, G1 mở.

Điểm cần giữ rõ khi tích hợp:

- Oracle native71 do reviewer tự đọc glTF JSON/binary, tự nội suy STEP/LINEAR/CUBICSPLINE và FK có residual tối đa **8,66662e−8** ở ma trận,2,46677e−8 ở quaternion. Witness `pose67/mid/sample85`,wall `.30000000000000004`,shot-age `5.551115123125783e−17`,weight `7.919302844717607e−45`: đường chuẩn hóa tại trọng số cực nhỏ khác giữa phép tính độc lập và r170. Đây là đối chiếu xấp xỉ có sai số khai báo, không phải rawGLB exactness. Các metric tính lại từ ma trận retained residual≤8,89e−16. Xem witness đầy đủ trong `raw/raw-report.json`.
- Dispose72 ẩn group chứa6 primitive và trả aim/guide DTO null. Buffer Float32, mesh/material và tọa độ cũ vẫn được giữ trong đối tượng debug. Probe live xác nhận sau dispose không còn vẽ guide/model; không có kết luận GPU disposal/GC.
- Caption “NOT VERIFIED / agent credit” nằm trong media frozen là trạng thái lịch sử. Review mới này độc lập và không ghi đè media cũ.

Build kiểm: `6e9060fc9be5d43554b0ebcc72e4d54eaa2ae31d`,nhánh `feat/ohmygame-studio-integration`,Three r170,Linux Chromium/SwiftShader. Hash file đã kiểm nằm trong `input-pins.json`; runner kiểm hash, không ép HEAD khi parent thêm tài liệu. Chỉ ghi scratch review này; không sửa repo/install/provider/new agent/commit/merge.

71: tính lại **7.688 rows /7.586 live /22 variant-profile groups** và toàn bộ summary/witness/subset. Mỗi variant có260 aim→fire rows,777 source-flash-age rows,167 actual-manualFX rows,3.218 ngoài carry. Ngoài carry gap0 trong mẫu. Rapid maxima17,621945° pose67 và30,194023° velocity70,tương ứng sample108/wall.39166666666666666 và sample109/wall.3958333333333333. Các số này là góc tới native hiện tại, không phải lỗi ngắm mục tiêu.

Ledger **322 cues =188 reachable annotation /132 superseded /2 near-equal ties**,tất cả dispatched=false. Hai tie là `mid/aim-start`,`.17+.13=.30000000000000004` so với next trigger `.3`; exact-double tie count0. Hai lần Shoot cùng `.55` vẫn giữ thứ tự và before/after riêng. `exact_scheduled_cues` được đối chiếu bằng double exact, không gộp thời gian gần nhau.

Observer có9 nhóm probe riêng trên GLB/helper thật: metric affine/+Y/nonuniform/invalid; không gọi update/clone hay cấp rig/mixer; output deep copy; copied FK/current native cache; ancestor ngoài có rotation/nonuniform scale; dirty TRS/world/static errors; pause/manual FX/reset/dispose; nguồn geometry/tracks/TRS bất biến. Native reference có thể nhảy khi retrigger (probe transformed fixture matrix-component jump≈.87350); observer không hứa C1.

`sourceClock` là bản sao **global characterMixerTime + shot age + carry age** hiện tại; là thời gian authored của character, không phải absolute source-wall clock. Pause giữ character/source ages và guide; FX mixer riêng vẫn chạy/hết hạn. Reset giữ global mixer clocks,khởi động lại local Run phase/counters. Source AGE annotation không phát Burst. Manual Burst có thể sáng ngoài source flash AGE và trong carry.

72: đối chiếu **162 rows /148 live**,81/74 mỗi variant. Native từ raw GLB residual≤8,89e−16; actual FK từ raw local TRS/GLB topology≤3,34e−16; actor/bone/effect/action/clock receipt khớp frozen70 exact. Float32 positions khớp exact phép round-to-Float32 của raw endpoints; sai số endpoint≤1,064e−7m; marker0 trong phép tính riêng; camera NDC residual≤4,45e−16. Màu cyan solid/amber dashed,depthTest=false,dash.09/gap.05,4 marker,NDC/UI bounds và44px touch targets đạt trong mẫu.

Probe Chromium mới đọc actual buffers/style/visibility tại frames11,13,19,23,34,54,71,72;0 browser errors. Nút pause/step giữ guide/clock; manual FX hết hạn khi paused; Retry giữ mixer/global clock và reset counters; Dispose ẩn guide và null DTO. Đây là client frozen có instrumentation đọc riêng, không phải renderer được viết độc lập.

Media: **11 PNG /3 H264 MP4**; mỗi MP4 đủ79frames/30fps,candidate/control960×576,compare1920×576.8 still-to-encoded comparisons MAE≤1,582/255;4 hstack-half comparisons≤.186/255. Reviewer mở2 plot71,retained PC paused/control early/postbridge/disposed,touch cut,decoded compare frame23,và3 capture Chromium mới: guide/model/text nhìn thấy,không cắt/đè trong các ảnh này. Khi actual=native,các line/marker chồng nhau đúng hình học. DepthTest=false cho phép diagnostic xuyên mặt sàn. Media30fps manual fixture maxima55,442579° control/66,291145° candidate khác dense240Hz rapid maxima; không thay thế lẫn nhau.

Tái lập trên output **mới,ngoài repo**,giữ `input-pins.json` cạnh4 script:

```sh
python3 review_raw.py REPO FRESH_EXTERNAL/raw
node probe_observer.mjs REPO FRESH_EXTERNAL/observer
node probe_render.mjs REPO FRESH_EXTERNAL/render
node reproduce_cli.mjs REPO FRESH_EXTERNAL/cli
```

Các lệnh thực chạy dùng `REPO=/workspace/work/2D_platform_game`,output ban đầu `.../unit-k-review73/final-{raw,observer,render,cli}`,sau đó chỉ đổi tên thư mục kết quả cho bàn giao. Logs `*-final-run.txt`. CLI sinh3 output byte-identical và thử guard root/repo/child/ancestor/symlink/hardlink; đây chỉ là bổ sung dùng mã gốc,không được tính làm oracle độc lập. Bản sinh trùng nguồn đã bỏ để tránh lặp bằng chứng. `report.json` là báo cáo máy tổng; các report con và hashes giữ chi tiết.

**NOT VERIFIED:** toàn game/controller/performance/thiết bị thật/human playtest/art/G1; C1/C2 liên tục,target/range/miss/hit/contact hoặc chọn profile/policy.2m chỉ là chiều dài diagnostic; nguồn67/70 không được sửa và reference không tạo rig/mixer. Review này không promote runtime hay đóng G1.
