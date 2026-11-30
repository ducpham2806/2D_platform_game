# ST-15-10 · Đo trận Lumen bằng Arc Cannon

## Đường chuẩn: bot ban đầu chưa thắng

Chạy từ thư mục `game` bằng Node 22:

```sh
npm test -- --silent=false tests/lumen-fight.test.ts
```

Bot đi từ điểm xuất phát qua cổng thật. Đồng hồ bắt đầu khi cổng đóng và dừng khi Kai chết hoặc Lumen bị hạ. Phòng thử nguyên trạng, độ khó Thường, cấp 5, không build, không hồi máu, không trợ ngắm. Bot dùng đạn Arc Cannon thường và né bằng di chuyển, nhảy hoặc rơi xuyên bục; không sửa máu, vị trí, pha hay kết quả va chạm. Cấp 5 theo phép đo của GDD 16 §2.2; phòng thử trên trình duyệt vẫn khởi đầu cấp 1.

| Seed | Kết quả | Thời gian | Đạn bắn / trúng | Máu Lumen còn |
| --- | --- | ---: | ---: | ---: |
| 2187 (scene) | Kai thua ở pha 3 | 101,0 s | 363 / 201 | 62,9 / 280 |
| 42 | Kai thua ở pha 3 | 101,0 s | 363 / 202 | 61,8 / 280 |

Cả hai lượt đi qua ba pha, thấy đủ bốn đòn Thường, và không cấp thưởng khi Kai thua. Nhịp bắn thực tế khoảng 3,59 phát/s, tương đương 48% mốc 7,5 phát/s, thấp hơn dải 50–75% dùng để thiết kế. Kai bị trúng 7 viên Chớp Tín Hiệu, 2 lần Tia Phản Xạ và 1 lần chạm boss ở mỗi lượt.

**Kết luận lượt chuẩn:** thất bại của cách né/bắn ban đầu không chứng minh trận quá khó. Giữ nguyên máu, đòn và bố cục; xem lượt thắng từ đầy máu bên dưới.

## Lượt thắng bằng điều khiển mô phỏng

```sh
npm test -- --silent=false tests/lumen-fight-win.test.ts
```

Dùng cùng phòng và cấu hình Thường cấp 5. Bot đi qua cổng, không đổi vị trí/HP trực tiếp, không hỗ trợ ngắm, không nạp, không hồi máu. Bot lướt khi đổi phía xa, đứng gần mép bục để bắn ngang, nhảy qua viên Chớp Tín Hiệu gần tới, và né theo tia/cột/khe đã báo. Cửa sổ ngắm rộng thêm một ô khi tầm bắn đang vào vị trí nên vẫn có đạn trượt.

| Seed | Trận thắng | Đạn bắn / trúng | Máu Kai còn |
| --- | ---: | ---: | ---: |
| 2187 (scene) | 76,22 s | 299 / 260 | 52 |
| 42 | 75,95 s | 299 / 260 | 42 |
| 257 | 78,18 s | 299 / 260 | 52 |
| 1234 | 79,87 s | 309 / 260 | 52 |
| 1013 | 80,88 s | 309 / 260 | 52 |
| 707 | 75,95 s | 299 / 260 | 42 |
| 179 | 77,73 s | 299 / 260 | 52 |

**7/7 thắng trong 75,95–80,88 s**, bắn thực tế 3,82–3,94 phát/s (50,9–52,5% mốc 7,5 phát/s). Cả bảy trận qua ba pha, thấy đủ bốn đòn Thường và nhận Prism Beam, 241 EXP, 110 Core Bit. Kiểm bot không né cấp 7/build Core vẫn thua được giữ nguyên.

Kết quả xác nhận mục tiêu trong mô phỏng; không suy ra người thật thắng trong cùng thời gian. Máy đọc vị trí/báo đòn đúng từng bước 60 Hz; tỷ lệ trúng 84–87% chưa được xác thực trên người. Không chỉnh cân bằng hay gói chơi thử từ số liệu này.

## Nghiệm thu trong đấu trường 3D

Dùng các trường hợp trên làm đối chiếu logic. Khi có phòng Lumen 3D, thử Arc Cannon ở độ khó Thường và Tiêu Điểm ở Thử thách. Ghi cấp, số lần thử và thời gian từ đóng cửa đến thắng. Đánh giá khả năng nhìn báo đòn, né theo chiều sâu và theo dõi đòn phản xạ từ góc chơi.
