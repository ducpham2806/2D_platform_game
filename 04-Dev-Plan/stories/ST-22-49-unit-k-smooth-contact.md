# ST-22-49 · Làm mượt sáu curve chân Unit-K

- **Trạng thái:** DRAFT / REVIEW ONLY — 138 kiểm kỹ thuật độc lập đạt; chưa nghiệm thu mỹ thuật, blend hoặc gameplay.
- **Phạm vi:** bản sao mới từ thư viện phục hồi, chỉ author rotation Thigh/Shin/Foot trái ở Pose_Check và phải ở Jump. Không thay model/physics/runtime hoặc vượt G1.
- [x] Author sáu quaternion CUBICSPLINE, xử lý hemisphere q/−q và tangent chung tại key.
- [x] Giữ mesh/bind/hierarchy, translation/scale, thân trên/Muzzle, 306 sampler khác và sáu clip còn lại.
- [x] Kiểm clearance hữu hạn ≥ −0,1 mm; đo giới hạn thử nghiệm 5° foot world / 5 mm ankle XZ so với nguồn.
- [x] Giữ raw endpoint quaternion; đo sai số skin do cubic normalization dưới 1 µm.
- [x] Reviewer kiểm độc lập 480/1.920/3.840 Hz cộng key, tinh chỉnh vùng min, chứng minh norm cubic không bằng 0 và C1 cho sáu rotation local.
- [x] So vận tốc với nguồn/v1, dựng và review media, lưu recipe/controls đóng băng tái lập đúng SHA.
- [ ] Duyệt nhịp, tự giao, contact và blend ở bối cảnh sử dụng; chưa dùng kết quả kỹ thuật làm nghiệm thu mỹ thuật.

[QA, đánh đổi và cách tái lập](../qa/ST-22-49/README.md). Giới hạn góc/XZ là phạm vi thử nghiệm được ghi rõ, không phải ngưỡng nghiệm thu tạo hình. Gói vẫn thiếu đúng Fall/Land/Shoot; chưa có model/rig Tripo mới.

[ST-22-50](ST-22-50-unit-k-shoot-vfx.md) bổ sung Shoot trên một variant riêng, kiểm mixer Idle↔Shoot và preview chớp nòng. Gói smooth này giữ nguyên; còn duyệt mỹ thuật/gameplay và clip Fall/Land ở variant mới.
