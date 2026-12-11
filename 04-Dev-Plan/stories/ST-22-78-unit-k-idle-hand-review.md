# ST-22-78 · Idle@0 và cận cẳng/bàn tay Unit-K

- **Epic:** EP-22 Asset P0 / Three.js r170 / OhMyGame beta.5.12.
- **Trạng thái:** DONE trong phạm vi bằng chứng kỹ thuật; bằng chứng AI nháp, chưa neutral/T-pose/bind pose hoặc art/profile/runtime/G1 acceptance.
- **Nền:** `bad781e42cdb0638db3b184e72ce10e656d49937`; source77/76/model/helper/clip/VFX giữ.
- **OWR:** `idle_hand_worker78` triển khai staticcapture scratch; fresh studio_qa kiểm độc lập sau freeze; root build/reproduce/docs/canvas/check/nhật ký.

[ART77-06/07](../../05-Assets/prototype-3d/review/kai-unit-k/art-review-packet/findings.md) thiếu góc cận bàn tay và ảnh khác pha Run. ST78 bổ sung ảnh từ clip gốc **Idle tại thời điểm0**, không tự gọi pose đó là neutral/T-pose/bind pose. Chỉ tạo evidence trên bản sao trong bộ nhớ, không sửa/export model/animation/material hoặc thay viewer/runtime. [QA78](../qa/ST-22-78/README.md) tách kiểm chứng dữ kiện và duyệt art.

- [x] Dùng GLB gốc/clone, một mixer/một action Idle@0 trọng số1, không wall-time advance/overlay/FX; original scene/clips/materials nguyên.
- [x] 4góc toàn thân và2góc cận vùng Forearm.L/cẳng-bàn tay, camera đo từ actual posed vertices, nhãn/source/time/view/hash rõ; không tự phân đoạn ngón hoặc đổi pose để lộ lòng bàn tay.
- [x] Mở ảnh thật/ref và ghi2followup cho ART77-06/07: bằng chứng bổ sung, quan sát/giới hạn/câu hỏi; giữ nguyên findings77 và0human/art approvals.
- [x] Kiểm native Idle0 endpoint/rawboneTRS/world/skin/camera/framing bằng oracle độc lập từ GLB; disclose float residual, không motion/occlusion/contact/quality proof.
- [x] Fresh Reviewer xem ảnh/thách thức followup, provenance/reproducer/0errors, nguồn bất biến và lifecycle; không dùng Worker selfcheck làm approval.
- [x] Bảo toàn582oldfiles/6roots, game/docs/assets/native/canvas checks, nhật ký/commit.
- [ ] Người review chốt chi tiết bàn tay/độ gọn/tỉ lệ, naturalness/contact/target/profile/performance/runtime/human/G1.

Tiếp theo: dùng ảnh Idle@0/cận tay cùng concept để người review quyết định tạo hình; các pose/ảnh chưa tự đóng yêu cầu art. Catalog/provider/login/credit/job Tripo mới chưa xác minh, không gửi job hoặc mua gói.

Kết quả: fresh Reviewer9 nhóm kỹ thuật PASS/0 product defects trong phạm vi, 3 nhóm quan sát ảnh DRAFT/12ảnh đã mở. Parent capture9outputs và reviewer6JSON+3PNG khớp byte cùng môi trường; residual NDC≤1,34e−15 và raw quaternion length≤3,49e−8 được giữ, không general exactness/art proof. 895 tests/78files và checks đạt;0 human/art approvals, G1 mở.
