# ST-22-96 · Vận tốc nguồn và tiếp tuyến chung của Jump

**Giữ nguyên GLB.** Dùng cùng đạo hàm vào và ra cho từng khóa 11 và 12 đã loại bỏ bước nhảy vận tốc góc của Thigh.R tại hai khóa trong bản thử. Sai số tư thế giảm ở cả năm mẫu giữa hai khóa, nhưng tăng ở tám trong mười mẫu thuộc hai khoảng bên cạnh.

| Khoảng khóa | Sai số cực đại trước thử (mm) | Sau thử (mm) | Số mẫu cải thiện |
|---|---:|---:|---:|
| 10–11 | 12,110937 | 13,950982 | 2/5 |
| 11–12 | 15,671610 | 0,106249 | 5/5 |
| 12–13 | 0,018952 | 0,043814 | 0/5 |

Mỗi cột lấy riêng sai số đỉnh lớn nhất toàn mesh so với Blender tại 7%, 23%, 44%, 71% và 93% khoảng. Tại 44% khoảng 10–11, sai số tăng từ 1,063 lên 13,540 mm. Chỉ so cực đại trên cả ba khoảng sẽ che mất mức tăng này.

## Đo nguồn

[Blender 4.3.2](source.py) dùng thời điểm thực và hệ trục [ST93](../ST-22-93/README.md). Mỗi khóa có bảy mẫu gồm chính khóa và hai phía cách 1%, 2%, 4% độ dài khoảng 11–12. [Mã đo](measure.mjs) căn dấu quaternion, tính đạo hàm bậc hai một phía và chiếu lên mặt phẳng tiếp tuyến.

| Khóa | Chênh vận tốc hai phía, bước 1% (rad/s) | Bước 2% (rad/s) | Độ nhạy lớn nhất khi đổi bước (rad/s) |
|---|---:|---:|---:|
| 11 | 0,000489 | 0,001584 | 0,001166 |
| 12 | 0,001223 | 0,002710 | 0,000977 |

Cả tám phép so dưới ngưỡng thăm dò 0,02 rad/s đã [chốt trước](plan.md). Các mẫu hữu hạn chưa chứng minh nguồn liên tục tuyệt đối. Bản sao trong bộ nhớ dùng trung bình hai đạo hàm bước 2% tại từng khóa. Bước nhảy lý thuyết của spline chuẩn hóa tại khóa 11 và 12 bằng 0, tại khóa 10 và 13 giữ nguyên. Giá trị và thời điểm khóa không đổi.

## Tái lập và tự kiểm tra

- [Kết quả](results.json) ghi khoảng cách theo mét, góc theo độ và độ nhảy vận tốc góc theo rad/s. Three r170 dùng 82 rig mỗi lượt cho 41 thời điểm, mỗi lần so 6.995 đỉnh theo 6.832 ID. Tất cả 26 đối chứng trùng [ST95](../ST-22-95/README.md). Hai dòng 1-1 và 1-99 trùng thời điểm ước lượng. Bảng chỉ dùng 15 mẫu mới tách biệt.
- Hai lượt JSON giống từng byte. [Kiểm tra Python](check.py) dùng sai phân chia Newton và tích quaternion, khớp tám chênh lệch trong 10⁻⁹ rad/s và hai tiếp tuyến Float32 từng byte. Cảnh báo enum View3DShading của Blender vẫn còn. Kiểm tra khôi phục nguồn đạt.
- OWR tuần tự, tác giả tự review. Tra Graphify của Game Studio Agent rồi đối chiếu vai trò technical-artist và công thức nội suy trong GLTFLoader.js. OhMyGame ae46534 kiểm project, preview và canvas. Chưa xác nhận credit review độc lập. Catalog 43110 không kết nối được.

Chạy từ gốc repo với môi trường ST95.

```sh
node 04-Dev-Plan/qa/ST-22-96/measure.mjs | cmp - 04-Dev-Plan/qa/ST-22-96/results.json
python 04-Dev-Plan/qa/ST-22-96/check.py
```

## Tiếp theo

Đối chiếu out10 của GLB với vận tốc nguồn và kiểm tra độ dài quaternion trước chuẩn hóa trong khoảng 10–11. Tách riêng ảnh hưởng của hướng tiếp tuyến và thành phần dọc quaternion trước khi thử thay đổi mới. Hai GLB vẫn là bản nháp. Chưa ghi asset, thay runtime hay duyệt G1.
