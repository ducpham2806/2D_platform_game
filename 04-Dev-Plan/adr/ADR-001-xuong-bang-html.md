# ADR-001 · Xưởng và bảng nhiều chữ dùng HTML

- **Trạng thái:** Đã chốt ngày 14/11/2026. Áp dụng cho giao diện của bản 3D.
- **Phân hệ:** giao diện M10 và tiến trình M8. Đặc tả chi tiết ở [RPG và Xưởng](../../01-GDD/10-He-thong-RPG-Xuong.md).

Xưởng dùng bảng HTML phủ lên vùng chơi. Trình duyệt bố trí chữ tiếng Việt, hàng nút kỹ năng, bậc, điểm SP, tab và cuộn. Vùng chạm tối thiểu 48 dp. Bố cục phản hồi theo kích thước màn hình và vùng an toàn.

- Giao diện lấy trạng thái từ `WorkshopModel` và gọi nghiệp vụ RPG để học hoặc đặt lại. Luật mở khóa và số điểm còn lại nằm ở logic thuần.
- Khi mở bảng, chuyển đầu vào sang giao diện và dừng mô phỏng trận theo quy tắc tạm dừng. Bàn phím, tay cầm và cảm ứng dùng được để điều hướng.
- Bản lưu chỉ đọc cho phép xem. Mọi thao tác ghi đi qua `SaveManager`.
- Khi tích hợp vào chiến dịch 3D, kiểm cả mở từ menu lẫn từ phòng đang tạm dừng. Kiểm trên PC, màn hình ngang cảm ứng và các vùng bị tai thỏ che.
