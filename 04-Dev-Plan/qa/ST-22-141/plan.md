# ST-22-141 · Nhả Run rồi ngắt bằng Jump hoặc Dash

Nền d0dde4a. Giữ pha Idle và tổng thời gian 85 ms. Với u là tỷ lệ thời gian đã qua, thử phần trọng số Run còn lại (1−u)(1+au) cho a = 0, 0,25, 0,5, 0,75, 1. So a=0 với keepFull ST140. Đo hai rig, giữ Run 1–5 khung tại 60 Hz. Sau một khung trả Idle, tiếp tục Idle hoặc chuyển sang Jump, Dash. Khi ngắt, giảm đồng thời hai trọng số hiện tại để nhường chỗ cho clip mới trong 85 ms.

So với KaiActor ở từng ca bằng hai cực đại ST140 trong tám bước kể từ lúc nhả, dung sai 0,001 mm và 0,001 mm/s. Kiểm tổng trọng số, tạm dừng, trạng thái cuối. Chỉ sàng lọc nếu không tăng cả hai cực đại ở bất kỳ ca nào. Giữ GLB, runtime và G1. Bản thử chỉ chạy trong bộ nhớ.
