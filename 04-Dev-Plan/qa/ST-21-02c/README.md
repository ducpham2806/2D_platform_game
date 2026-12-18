# OhMyGame · tích hợp Cyber Vanguard

Repo OhMyGame đã được đọc và cài từ commit `ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b` (beta.5.12). Các tệp cấu hình portable nằm ở gốc game repo; app và dependency upstream nằm riêng trong Cloud, không trở thành dependency của bản game.

## Mở dự án

Trong OhMyGame, chọn folder repo Cyber Vanguard. `ohmygame.json` dùng core type `general`; `.ohmygame/settings.json` chọn `web-game`, startup directory `game`, npm và chế độ script. Trang chơi mặc định là `/`. Node model/animation và asset tham chiếu nằm trên board **Kai / Unit-K**. [Tài liệu sản xuất](../../../canvas/documents/unit-k-production.md) mô tả thứ tự ảnh, trục, clip và kiểm nhập.

OhMyGame cần Node ≥22.19 và Bun ≥1.4.5. Để tái lập app từ nguồn, clone đúng revision trên, chạy `bun install --frozen-lockfile`, `bun run prepare:preinstalled-plugins`, rồi `bun run dev` hoặc `bun run dev:desktop` theo README upstream. Browser dev không có cửa sổ Electron `game_use`. Linux hiện dùng nguồn phát triển, chưa có bản đóng gói chính thức.

Kiểm hợp đồng bằng implementation upstream đã cài, từ `game/`:

```sh
npm run studio:check -- /path/to/ohmygame
npm run build
npm run smoke -- all
```

`studio:check` kiểm revision đã ghim trước khi import validator upstream. Không gọi nhà cung cấp hoặc tạo asset. Skill dùng cho đợt này: [ohmygame-studio](https://github.com/WhiteTowerAI/ohmygame/blob/ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b/integrations/skills/ohmygame-studio/SKILL.md).

## Đọc trạng thái khi chơi thử

OhMyGame tự thêm `ohmygamePlaytest=1` khi mở game. Có thể dùng `/?ohmygamePlaytest=1` cho Trạm phản lực hoặc `/?arena=thorna&ohmygamePlaytest=1` cho trận Verdant. `window.__OHMYGAME_PLAYTEST__.snapshot()` trả phase, phòng, chất lượng và bản sao dữ liệu mô phỏng. Không có hàm thay đổi world. Trang chơi thông thường không có bridge này.

Bốn test kiểm opt-in, tải/lỗi, thay world khi retry, serialization và không sửa được mô phỏng qua snapshot. Runner smoke có sẵn kiểm tám ca PC/cảm ứng × Trạm phản lực/Thorna × art/gray; bridge bật ở gray, vắng ở art. Snapshot và debug được đọc cùng tác vụ trình duyệt để tránh lệch frame. Có đối chiếu ready/playing/paused và world mới sau retry. Ca PC gray còn bấm link chuyển sang Thorna rồi quay lại Trạm phản lực, xác minh bridge còn hoạt động ở cả hai phòng.

## Bằng chứng

- Native project/preview/canvas validator: PASS, không có issue canvas.
- MCP public launcher: `open_project`, `get_project`, `canvas_check` đã chạy thành công trên daemon development; [biên nhận tóm tắt](mcp-check.json).
- Bộ kiểm sau đồng bộ main `953ec98`: 77 file, 890 test đạt; 17 test asset và năm GLB đạt; lint, format, build, docs-check và studio:check đạt.
- [Smoke tám ca](smoke/report.json): PASS, không lỗi JS/tài nguyên bất ngờ. Ảnh trong cùng thư mục đã được giữ; đã xem ảnh Thorna PC và Trạm phản lực gray cảm ứng ở màn tạm dừng sau retry.
- Review OWR độc lập: adapter phù hợp upstream, 13 checksum đúng, canvas hợp lệ; tạo hình đúng concept đã chọn qua đối chiếu ảnh.

Đây là kiểm hợp đồng, input và hồi quy ngắn bằng runner hiện có. Chưa xác minh `game_use` trong Electron, chưa gửi lệnh Tripo, chưa duyệt rig/VFX trong game và không thay lượt G1 hoặc đo điện thoại thật. [Hash nguồn đã kiểm](tested-source.json) định danh cây nguồn hợp nhất: trường commit trong smoke là cha thứ nhất trước merge commit. Reviewer xác nhận ba phần thêm trong main.ts và các bản sửa input/view/models từ main được giữ đầy đủ. Build có cảnh báo kích thước bundle và config loader của Vite; không có lỗi build.
