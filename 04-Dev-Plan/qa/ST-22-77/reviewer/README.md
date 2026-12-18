# ST-22-77 · Fresh studio_qa review

**9 nhóm PASS (8 kỹ thuật +1 quan sát ảnh/challenge tám mục),0 NEEDS WORK sau sửa,2 phạm vi NOT VERIFIED.** Đây là kiểm độ tin cậy/giới hạn của gói AI nháp, không duyệt model/art hoặc thay phản hồi người duyệt. Sáu mục DRAFT và hai mục NOT VERIFIED được giữ;0 human art approvals, G1 mở.

## Tái lập

```sh
node review-art-packet.mjs REPO PACKET FRESH_EXTERNAL_OUT
```

Dùng Node24/Three0.170.0/Vite/Playwright trong game/node_modules và Chromium /usr/bin/chromium. Output mới ngoài repo, không symlink; không cài/gọi provider. Runner build source76, phục vụ local và đóng browser/server. report.json/input-pins.json/independent-inventory.json/fresh-selected-snapshots.json ổn định để Parent so byte; buildlog có output path và ảnh có thể khác khi đổi raster/GPU.

47 file pins gồm16packetfiles,30repo files và runner; thêm1canonical Gitdocument blob.24source files tracked được so byte ở workingtree và Gitbaseff92;6dependency files được so byte tại chỗ. Không dùng script capture/inventory của Worker làm oracle. Browser setup theo pattern QA76; parser GLB và evidence checks viết riêng.

## Đã kiểm

- Inventory/SHA/source pins/canonical Gitdocument, findings schema/status/author, ref/hash/region/frame/action/limit và Markdown local links.
- Metadata6PNG nguyên byte/header1280CSS fullpage; frame0/Runphase0,12/zoom1/guideẩn; exact receipt/rawpose/observer hash so frozen76. Hai bridge cùng pose ởframe0 không chọn winner.
- Parser GLB JSON/BIN riêng đọc Float32 time data:1rawmesh/6primitives,6.832vertices/3.626triangles/13joints,11clips gồm7runtime names,39channels mỗi clip,6materials/0texture-image; Muzzle rawparentForearm.R. Các số không là chất lượng/assetgate approval.
- GLTFLoader độc lập xác nhận6SkinnedMeshes/13sanitizedbones/Muzzle.parentForearmR và clipdurations/trackcounts.
- Freshbuild source76 chạy3góc front/helmet/cannon bằng DOMselector: pose/clock/observer/camera exact,3PNG khớp packet trong môi trường này. NormalURL không debugAPI,0console/pageerrors/requests ngoài. Source/packet không đổi sau chạy.
- Đã mở5conceptimages+6packetPNG+3freshPNG; từng ART77-01…08 được ghi ở finding-review.json. Sáu quan sát có bằng chứng nhìn thấy, hai giới hạn hand/neutralproportions phù hợp; không suy pixelratio/palettehex/IoU/hole/topology hoặc số ngón từ bonecount.

## Sửa và giới hạn

Một lỗiS3 ở README: QA77link dùng4lần../ thay vì5, đi vào05-Assets/04-Dev-Plan. Parent điều phối Worker sửa README/DELIVERABLES/SHA; finalrun4 kiểm link đạt. Reviewer không sửa packet. test-corrections.json tách lỗi thật này với giới hạn maxBuffer của harness khi đọc Gitblob ảnh>1MiB.

Chưa human art/mesh/skin/animationquality/naturalness/contact/target/C1/profile/runtime/performance/G1; điện thoại thật/độ phủ trình duyệt/provider/login/credit/job chưa kiểm. Concept phụ là generated reference, không chứng minh một mesh/tỉ lệ bất biến. Runphase0,12 khác neutralconcept; mọi câu hỏi art vẫn cần người duyệt.
