# ST-21-02c · Tích hợp OhMyGame Studio

- **Trạng thái:** DONE phần hợp đồng dự án, canvas và snapshot QA (03/12/2026).
- **Nguồn:** WhiteTowerAI/ohmygame `ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b`, beta.5.12.
- **Phạm vi:** công cụ phát triển và pipeline asset, trước cổng G1.

## Tiêu chí nghiệm thu

- [x] Mở repo hiện có như Web Game, startup directory `game`, npm script `dev`.
- [x] Canvas lưu concept Kai đã chọn, bốn góc và hai VFX Blender nháp với nguồn/checksum.
- [x] Node Tripo xếp ảnh front/left/back/right, ghi rõ hướng +X → +Z và Land/Dash cần bổ sung.
- [x] `?ohmygamePlaytest=1` bật snapshot chỉ đọc cho hai phòng, phản ánh đúng pause/retry và không lộ tham chiếu sống.
- [x] Native validator của upstream kiểm project, preview và canvas. MCP launcher xác nhận đúng project và canvas hợp lệ.
- [x] Bốn unit test và smoke tám ca kiểm bridge có/không opt-in bằng input thực trong trình duyệt.

## Bàn giao

[Cách dùng và bằng chứng](../qa/ST-21-02c/README.md). [Hợp đồng sản xuất Kai](../../canvas/documents/unit-k-production.md).

Tạo mesh/rig/animation cần nhà cung cấp Tripo được cấu hình riêng trong OhMyGame. Đăng nhập Studio trong Chrome không cung cấp API key cho app. Chưa gửi tác vụ trả phí. `game_use` trong cửa sổ Electron và nghiệm thu người chơi G1 vẫn chờ lượt riêng.
