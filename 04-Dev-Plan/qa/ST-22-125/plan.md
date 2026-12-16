# ST-22-125 · Hướng thay đổi vận tốc ở điểm nối Run

Nền 0c146bb. Tái đo 6.995 đỉnh ở 2.048 bước theo hai cách ST124, dùng ST112 và relative25. Kiểm chéo độ lớn từng vector bằng metrics.mjs của ST113, số lượng, nhóm xương và cực đại với ST124. Ghi các đỉnh tăng trên 1e-6 mm/s theo chỉ số toàn lưới.

So phần giao và hiệu hai tập. Với J là vận tốc đầu trừ cuối, D = J thử − J gốc, đo góc giữa D của hai phép đo và dấu tích vô hướng J gốc · D theo xương. Tách trường hợp vector không xác định hướng. Chỉ chẩn đoán bản nháp, giữ GLB, runtime và G1.
