# ST-22-143 · Đặt lại pha Idle trước Jump

Nền 3e26a6d. Lặp 60 ca ST142 trên hai GLB ở 60 Hz với a=0 và 0,25. Tách hai yếu tố bằng bốn tổ hợp giữ hoặc đặt lại pha Idle tại lúc nhả và dùng lịch trọng số thủ công hoặc fadeOut/fadeIn 85 ms của Three.js khi nhảy. Giữ nguyên tỷ lệ hai clip đi ra. Kiểm riêng sáu khung Idle để phân biệt ảnh hưởng pha với sai khác khi tính trọng số.

Đối chiếu lại KaiActor và tổ hợp giữ pha thủ công với ST142. Dùng cả cửa sổ Jump và toàn đoạn, cùng tiêu chí hai cực đại và dung sai ST142. Báo số ca hết trượt và mới trượt. Chưa tích hợp khi còn ca trượt. Giữ nguyên GLB, runtime, hợp đồng asset và G1.
