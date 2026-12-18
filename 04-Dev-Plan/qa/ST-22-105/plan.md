# ST-22-105 · Biên vòng lặp

Nền 7d77763. Dùng Three r170 đọc ST103 và ST91 theo SHA ST104. Với Idle, Run, Fall, so kênh, tư thế đầu cuối và gốc Muzzle. Chạy LoopRepeat qua ba biên chính xác và ba biên lệch nửa bước 60 Hz. Kiểm sự kiện và so 6.995 đỉnh cùng Muzzle với LoopOnce ở pha tương ứng.

Đo chênh vận tốc hai phía bằng sai phân một phía bậc hai, bước 1/480, 1/960, 1/1920 giây. Tách vị trí hai đầu để tránh biến sai lệch vị trí thành vận tốc. Kiểm thêm vận tốc góc từ tiếp tuyến quaternion tại hai đầu. Báo độ nhạy theo bước, không tự đặt ngưỡng duyệt art hoặc G1. Không đổi GLB hoặc runtime.
