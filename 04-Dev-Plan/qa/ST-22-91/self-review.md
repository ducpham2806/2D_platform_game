# Tự kiểm tra ST-22-91

Tác giả thực hiện cả ba bước OWR trong phiên này. Hai lần chạy chỉ đọc dùng cùng mã nên chỉ kiểm tra khả năng tái lập. [Review độc lập](review-blocker.json) vẫn chờ xác nhận credit.

## Những gì đã đo

- [Bản xuất](worker/creator-results/lifecycle.json) ghi một lần xuất và một lần ghi bản thử đổi dấu. Không lưu lại nguồn Blender. [Hai lần đọc](parent-reproduction.json) khớp 10 báo cáo, trong đó 8 báo cáo cũng khớp lượt tạo.
- [So sánh](worker/results/comparison.json) cho thấy sai số đỉnh lớn nhất giảm từ 1,342 m xuống 0,581 µm trên tập mẫu. Shoot chiếm 45 trong 75 dòng. Hai dòng Shoot trùng thời điểm thực. RMS gộp vì thế thiên về Shoot.
- Đổi dấu đồng thời giá trị quaternion và hai tiếp tuyến giữ nguyên hướng tại khóa nhưng có thể đổi đường nội suy. Bảy cảnh báo ở bản gốc biến mất khi quét bản thử. Điều này chưa xác nhận ý đồ chuyển động.
- [Ba ảnh](visual-observations.json) cho thấy khác biệt ở Shoot. Ảnh Run và Land không bao phủ [năm khoảng còn thiếu](open-sign-intervals.json) hay mẫu Jump có sai số lớn nhất ở bản thử.

## Quyết định

Giữ hai GLB ở mức nháp. Rig 13 khớp và thuộc tính chẩn đoán chưa đáp ứng hợp đồng runtime. Vị trí Muzzle chỉ được kiểm tại các mẫu, hướng vẫn chưa xác minh. Chưa duyệt art, controller, VFX, thử hai phòng hoặc G1.

Lượt sau chốt trước các thời điểm giữa và sát hai đầu của năm khoảng Jump, Land và Pose_Check. Dùng đúng hai tệp đã lưu, chỉ đọc và đối chiếu với Blender. Không xuất lại hoặc chỉnh theo kết quả.
