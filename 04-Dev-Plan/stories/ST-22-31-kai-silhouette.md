# ST-22-31 · Tìm lại đúng model Kai thân gọn, giáp xanh

- **Epic:** EP-22; **Ưu tiên:** P1; **Trạng thái:** BLOCKED — chưa tìm được nguồn model 3D đúng trong các worktree/nhánh hiện truy cập được.
- **Loại:** Asset provenance, Visual, Integration; **Engine:** Three.js r170.
- **Yêu cầu chủ dự án 02/12/2026:** “model KAI đúng nhất, thân gọn, giáp xanh”.
- **Bằng chứng bắt buộc:** nguồn/ref/hash chính xác, đối chiếu hình với mục tiêu, kiểm rig/clip/socket và ảnh trong game sau khi tìm được nguồn.

## Bối cảnh và thay đổi phạm vi

Đợt Worker đầu đã chỉnh từ Kai giáp sáng trên main. Chủ dự án xác nhận mẫu đó không đúng. Bản chỉnh bị loại khỏi cây sản phẩm trước khi commit; ba file Kai trên nhánh làm việc được trả nguyên byte về main `4f16cfc`. Không đánh dấu mẫu giáp sáng hay bản chỉnh là tạo hình được duyệt.

Tài liệu hình cũ tại `7254af4:05-Assets/02-Prompt-asset.md`, mục 2, mô tả Kai thân gọn, giáp navy `#1F2A44`/`#2E3B5E`, cyan, vây mũ vuốt ra sau, vai trái bất đối xứng, tay pháo phải gọn và vạt khăn trắng xám ngắn. Đây là đầu mối tạo hình 2D, không chứng minh có model 3D tương ứng.

## Phạm vi kiểm nguồn

- Trong Cloud, `git worktree list` của repo chỉ có checkout `/workspace/work/2D_platform_game`.
- Đã kiểm 12 nhánh nguồn GitHub, lịch sử đầy đủ và 15 đầu PR tải được; chỉ có hai bản GLB Kai cũ và một blob nguồn Blender, đều thuộc mẫu giáp sáng.
- Kai trong bản tập Verdant khóa checksum trùng bản trên main, không phải ứng viên xanh riêng.
- Các worktree trên máy chủ dự án chưa được mount/đồng bộ nên chưa thể kiểm. Đang chờ đường dẫn, tên nhánh hoặc nguồn chứa đúng model.

## Tiêu chí nghiệm thu

- [ ] Tìm được file 3D đúng và ghi rõ worktree/ref/hash; không tự dựng mẫu mới để thay cho việc tìm nguồn.
- [ ] Xác minh thân gọn/giáp xanh bằng hình của ứng viên và provenance, không suy ra chỉ từ tên file hoặc ngày commit.
- [ ] Sau khi có nguồn: giữ quy ước gốc/hướng và hợp đồng runtime, kiểm GLB/rig/clip/Muzzle, rồi mới thay vào hai phòng.
- [ ] Reviewer kiểm độc lập trên PC và Pixel 7 ngang; test/lint/format/build/docs-check đạt.

## Bằng chứng và review

- **Reviewed by:** studio_reviewer — bản chỉnh giáp sáng bị chủ dự án từ chối; nguồn model đúng còn BLOCKED.
- **Nguồn đối chiếu:** [báo cáo tìm nguồn](../qa/kai-provenance-2026-12-02.md).
- **Ngoài phạm vi hiện tại:** tự thiết kế lại Kai, đổi vật lý hoặc ghi đè bản tập đã khóa.
