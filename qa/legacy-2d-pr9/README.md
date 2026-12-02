# Bản tham khảo 2D của PR #9

Lưu ngày 02/12/2026 khi gộp các nhánh còn lại vào main theo yêu cầu chủ dự án.

- Nguồn: [PR #9](https://github.com/ducpham2806/2D_platform_game/pull/9), commit `bc496967c2e0b92d93b71ea77a61f99042f27b5c`.
- `source.tar.gz` chứa toàn bộ cây mã nguồn của commit đó, tạo bằng `git archive` và gzip không ghi thời gian. Đã giải nén và so byte với kết quả `git archive` trước khi commit.
- Nhánh `ccr-0afa36c6-vbizeu` là tổ tiên của PR #9; gói này chứa cả 12 commit của nhánh đó và bản sửa hướng dẫn cuối PR.
- Merge dùng chiến lược `ours`: giữ cây game 3D hiện hành và nối lịch sử Git của PR; nội dung bản 2D được bảo toàn trong gói nguồn này. Đây là lưu trữ mã cũ, không phải nghiệm thu hay triển khai các tính năng PR #9 vào 3D.
- [EP-21](../../04-Dev-Plan/stories/EP-21-chuyen-PR9.md) tiếp tục theo dõi smoke check, âm thanh, phản hồi và bản địa hóa cần chuyển theo kiến trúc hiện hành. Bản sửa QB-88 trên main mới hơn bản của PR.
- Gói nguồn nằm ngoài `game/public`, không được nạp vào bản build hoặc GitHub Pages. Giữ nguyên các nhánh nguồn trên GitHub để tra cứu.

Kiểm toàn vẹn từ thư mục này:

```sh
sha256sum -c SHA256SUMS
mkdir -p /tmp/cyber-pr9-reference
tar -xzf source.tar.gz -C /tmp/cyber-pr9-reference
```

Có thể đọc bản gốc trực tiếp trong lịch sử bằng `git show bc496967:<đường-dẫn>`.
