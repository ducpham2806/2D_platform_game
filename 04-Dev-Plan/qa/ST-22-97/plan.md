# ST-22-97 · Jump Thigh.R giữa khóa 10 và 11

Nền e5e87fd. Đọc GLB đổi dấu ST91 và dùng lại ước lượng ST96 cho khóa 11. Tại khóa 10, đo Blender hai phía theo bước 1%, 2%, 4% thời lượng 10–11. Kiểm độ ổn định như ST96. So hướng tiếp tuyến xuất với ước lượng chiếu, tách thành phần dọc quaternion.

So sáu cấu hình chỉ trong bộ nhớ trên khoảng 10–11. Giữ nguyên, bỏ thành phần dọc của cả hai tiếp tuyến, chỉ thay in11 như ST96, chỉ thay out10, thay cả hai, thay cả hai nhưng cộng lại thành phần dọc ban đầu. Giá trị khóa và thời gian bất biến. Báo bước nhảy tại 10 và 11, không coi thử nghiệm một phía là bản sửa C1.

Đo độ dài quaternion Hermite trước chuẩn hóa trên 1001 điểm đều gồm hai đầu. So góc với Three r170 và sai số đỉnh toàn mesh với Blender tại năm mẫu ST96 và mười mẫu mới 5%, 12%, 19%, 31%, 39%, 53%, 61%, 77%, 86%, 95%. Hai lượt tái lập, không chỉnh theo kết quả, không xuất hoặc ghi asset.
