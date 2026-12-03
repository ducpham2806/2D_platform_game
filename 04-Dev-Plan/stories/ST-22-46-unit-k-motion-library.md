# ST-22-46 · Thư viện chuyển động Unit-K phục hồi

- **Trạng thái:** DRAFT — đã qua review độc lập tính nguyên vẹn nguồn; chất lượng chuyển động/gameplay còn chờ.
- **Phạm vi:** đóng gói lại clip nguồn tương thích, không tạo chuyển động hoặc gameplay mới; trước G1.
- [x] Đối chiếu hierarchy, named joints, skin và inverse bind trước khi ghép.
- [x] Giữ dữ liệu keyframe, tên clip và mesh nguồn; lưu provenance và mã tái lập.
- [x] So với GLTFLoader trên keyframe/nhịp 30 Hz và kiểm WebGL.
- [x] Thử từ chối nguồn sai bind/TRS/joint name trên bản sao scratch.
- [x] Reviewer độc lập kiểm lại dữ liệu và script; đã sửa guard chặn channel trùng đích.
- [ ] Kiểm chất lượng loop, chuyển clip và foot contact trước khi dùng vào animation gameplay.

[Bằng chứng và giới hạn](../qa/ST-22-46/README.md). Gói vẫn thiếu Fall/Land/Shoot theo hợp đồng runtime; không xem là model/animation Tripo đã tạo.

Đã đo endpoint loop/transition và đế chân trong asset-space. Hai điểm đế chân đi dưới Y=0 trong nguồn Pose_Check/Jump cần duyệt hoặc sửa trên bản sao; không đánh dấu chất lượng gameplay đạt chỉ từ số đo này.

Bản sao thử chỉnh hai cặp chân/clip được theo dõi riêng ở [ST-22-47](ST-22-47-unit-k-clearance-study.md); không thay gói nguồn này.
