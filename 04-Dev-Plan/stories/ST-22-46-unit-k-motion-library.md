# ST-22-46 · Thư viện chuyển động Unit-K phục hồi

- **Trạng thái:** DRAFT — đã tự kiểm kỹ thuật, chờ review độc lập.
- **Phạm vi:** đóng gói lại clip nguồn tương thích, không tạo chuyển động hoặc gameplay mới; trước G1.
- [x] Đối chiếu hierarchy, named joints, skin và inverse bind trước khi ghép.
- [x] Giữ dữ liệu keyframe, tên clip và mesh nguồn; lưu provenance và mã tái lập.
- [x] So với GLTFLoader trên keyframe/nhịp 30 Hz và kiểm WebGL.
- [x] Thử từ chối nguồn sai bind/TRS/joint name trên bản sao scratch.
- [ ] Reviewer độc lập kiểm lại dữ liệu và script.
- [ ] Kiểm chất lượng loop, chuyển clip và foot contact trước khi dùng vào animation gameplay.

[Bằng chứng và giới hạn](../qa/ST-22-46/README.md). Gói vẫn thiếu Fall/Land/Shoot theo hợp đồng runtime; không xem là model/animation Tripo đã tạo.
