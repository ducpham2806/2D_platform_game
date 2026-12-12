# ST-22-78 — source Idle@0 và cận bàn tay

**AI_DRAFT_NOT_HUMAN_APPROVAL. NEW_EVIDENCE_CAPTURED_HUMAN_REVIEW_PENDING.** Không thay đổi record/status của ST77. `ModelArtAccepted=false`, `humanFeedbackCollected=false`, G1 còn mở.

Nguồn duy nhất là `Unit-K-Land-Plant-draft.glb` SHA256 `c036e1cf11fa47b17a811615cb78eb76183e95f9497eb5b5c81a6c676b46f971`. Render clip gốc duy nhất tên `Idle`, authored time 0, duration `1.2000000476837158`, 39 channel/13 joint có first key 0; action/mixer time 0, weight 1. **Idle@0 chỉ là frame clip do tác giả chỉ định, không xác minh neutral/T-pose/bind pose.** Bộ ST77 dùng Run phase 0,12; đây là pose khác nên khác biệt tư thế được chờ đợi, không phải thước đo art.

## ART78-06-FOLLOWUP → ART77-06: cẳng/bàn tay trái

Đã mở [hai ảnh cận phía trước](captures/left-hand-front-oblique.png) / [phía sau](captures/left-hand-rear-oblique.png) và [toàn thân +X](captures/side-x-plus.png), cùng concept chính và aux left. Ảnh cận cho thấy cuff sáng, khối bàn tay tối và các khối đầu ngón; mặt tối và chồng hình/che khuất một phần vẫn có. Không gán tên mặt lòng/mu tay, số ngón, articulation, topology hay skin quality từ silhouette này.

`Forearm.L` (source world +X) có vùng tổng weight >0,5 gồm 842 vertex; 624 vertex trong dải 45% world-Y dưới được dùng để đặt camera. Đây là **heuristic framing**, không là phân đoạn giải phẫu hoặc bằng chứng ngón không bị che khuất. Dải 624 vertex nằm trong frustum cả hai ảnh cận; thân/cẳng tay trên cố ý nằm ngoài khung. Pose, mesh và material không bị sửa hoặc cô lập để lộ tay.

**Vẫn NOT_VERIFIED:** hình khối, độ tách và mức chi tiết bàn tay đạt concept. Tiếp theo: người duyệt đối chiếu concept chính + aux left và hai góc mới; nếu chưa đủ cần chỉ định kiểm DCC/tư thế art phù hợp. Record ART77-06 giữ nguyên.

## ART78-07-FOLLOWUP → ART77-07: toàn thân

Đã mở đủ bốn ảnh [trước +Z](captures/front-z-plus.png), [sau −Z](captures/back-z-minus.png), [bên +X](captures/side-x-plus.png), [bên −X](captures/side-x-minus.png) với cùng tâm/khoảng cách. Thấy trọn đầu/thân/tay/hai chân; cả hai chân hướng xuống và tay hạ thấp ở frame này. Góc sau cho thấy mảng sáng dạng V và phần lưng tối dưới cùng ánh sáng cố định. Đã xem concept chính + aux front; các ảnh này chỉ là tham chiếu, aux không chứng minh một mesh hoặc kích thước bất biến.

6832 vertex toàn thân biến dạng nằm trong frustum cả bốn góc ở đúng Idle@0. Đây chỉ là kiểm finite/frustum; không chứng minh nhìn rõ mọi mặt hay mọi pose. Không đo IoU, tỉ lệ pixel, palette hex hoặc ngưỡng hình thể.

**Vẫn NOT_VERIFIED:** tư thế neutral, độ gọn và tỉ lệ khớp concept. Tiếp theo: người duyệt chốt tư thế neutral/camera cần thiết hoặc kiểm DCC trước khi quyết định. Record ART77-07 giữ nguyên.

## Phạm vi đã kiểm tra kỹ thuật

Một clone được render/một mixer/một native Idle action; chỉ `mixer.update(0)`, không RAF/autoplay/elapsed-time advance. Bản source/template và scene resource vẫn tồn tại tới lúc đóng trang; không tuyên bố tổng số rig trong bộ nhớ, GPU, GC hoặc hiệu năng. Local TRS và world matrix của 13 raw joint + Muzzle khớp first key gốc với max residual thực tế 0 (ngưỡng số học 1e-7 không là tiêu chí art). Source scene/clip/material fingerprint và các file pinned không đổi. Dừng/uncache và bỏ owned root/mixer rồi đóng browser/server. 0 console/page error, 0 request ngoài local. Không load FX hay tạo GLB/clip/helper/VFX/runtime/provider job mới.

Self checks không là independent art approval. Fresh Reviewer và người duyệt art còn pending lúc freeze. Xem `followup.json`, ba report và [QA ST-22-78](../../../../../04-Dev-Plan/qa/ST-22-78/README.md).
