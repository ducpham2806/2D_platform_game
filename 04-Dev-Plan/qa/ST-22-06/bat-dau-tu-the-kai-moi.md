# Ca kiểm ST-22-06 · Tư thế khi bắt đầu lượt mới

- Mở trang 3D ở Trạm phản lực và Verdant, với GLB hoặc `?gray=1`.
- Lấy mẫu tư thế ở khung đầu sau **Bắt đầu**. Sau khi Kai đứng yên, mở Tạm dừng và **Chơi lại**. Lặp lại sau khi nhảy và tạm dừng giữa không trung. So ở khung có cùng khoảng cách thời gian từ thao tác.
- Lượt mới về cùng vị trí, đếm bắn và ngã về 0. Rig lấy mẫu Idle mới, không mang thời gian hay pha trộn cũ. Các khung sau Idle vẫn chạy.
- HTML/Vite, Three.js và GLB thật, thay đầu ra GPU: 36/40 trước và 40/40 sau trên từng nền. Bốn ca đỏ là tư thế GLB sau Idle hoặc Jump ở hai phòng, không phải va chạm.
- Bản nối kiểm lại tạm dừng/tiếp tục và chớp nòng. Không đổi mesh, clip, đồng hồ mô phỏng hay checkpoint. Chưa kiểm hình qua GPU hoặc thiết bị thật; chưa nghiệm thu hình ảnh.
