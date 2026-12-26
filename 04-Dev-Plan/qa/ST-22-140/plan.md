# ST-22-140 · Tách pha Idle và tốc độ nhả Run

Nền b857ad0. Đo hai GLB riêng như ST139 ở 60 Hz, nhả sau 1–5 hoặc 36 khung. So KaiActor với bốn tổ hợp giữ hoặc đặt lại pha Idle và giảm trọng số Run từ mức hiện tại theo tốc độ cố định hoặc trong đủ 85 ms. Giữ tốc độ vào Run, thời gian đứng yên, phép đo chân và kiểm tra tạm dừng như ST139.

Đo độ lớn thay đổi vectơ vận tốc ngay khi nhả và cực đại trong tám bước sau nhả, kể cả bước về trọng số 0. Đối chiếu cả bước dịch cực đại với ST139. Chỉ đề xuất thử tiếp nếu trọng số không tăng, không tăng cả hai cực đại so với KaiActor trong cả mười ca ngắt sớm và giữ đối chứng 36 khung. Dung sai 0,001 mm hoặc 0,001 mm/s. Giữ nguyên GLB, runtime, hợp đồng asset và G1.
