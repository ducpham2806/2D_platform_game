# ST-22-95 · Tách tiếp tuyến và kiểm tra hai phía khóa

Từ 236ab3e, dùng GLB đổi dấu ST91 và hai tiếp tuyến Float32 đã khóa trong ST94. Thử 5 cấu hình trong bộ nhớ trên Jump Thigh.R. Giữ nguyên, thay riêng out11, thay riêng in12, thay cả hai, hoặc sao chép in11 sang out11 và out12 sang in12 để khớp đạo hàm với hai khoảng kề.

Giữ 12 đối chứng ST94. Đo thêm tại 0,1%, 5%, 20%, 33%, 66%, 80%, 95%, 99,9% trong khoảng và ở ngoài mỗi đầu 0,1%, 5%, 50% độ dài khoảng. Dùng thời gian thực Blender. So góc cục bộ và sai số đỉnh lớn nhất toàn mesh. Kiểm giá trị tại khóa, độ nhảy vận tốc góc lý thuyết của spline chuẩn hóa và kết quả hai bên. Không dùng mẫu mới để chỉnh tiếp tuyến. Tái lập hai lượt, không ghi asset hay đổi runtime.
