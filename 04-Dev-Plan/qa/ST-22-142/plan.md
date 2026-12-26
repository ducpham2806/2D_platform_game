# ST-22-142 · Thời điểm nhảy sau khi nhả chạy

Nền a3f57d1. Giữ Run 1–5 khung, nhả 1–6 khung Idle rồi nhảy. Kiểm tra đầu vào bằng PrototypeRoom.step. So KaiActor với a=0 và a=0,25 của ST141 trên hai GLB, gốc cố định ở 60 Hz. Không trì hoãn đầu vào trong game.

Kiểm lại ST141 ở một khung Idle. Tách tám bước tính từ Jump khỏi toàn đoạn từ khi nhả đến hết tám bước Jump, gồm cả thay đổi vận tốc tại bước chuyển. Dùng hai cực đại và dung sai ST141 (0,001 mm và 0,001 mm/s). Chỉ sàng lọc nếu không tăng chỉ số nào ở cả hai cửa sổ trong mọi ca. Kiểm tạm dừng, trọng số và trạng thái cuối. Giữ GLB, runtime và G1.
