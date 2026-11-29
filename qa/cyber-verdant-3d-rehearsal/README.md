# Cyber Vanguard · Bản tập Verdant 3D

Bộ mã thử độc lập, tích lũy đến 17:23 ICT 29/11/2026. Không nằm trong bản build `game/` và không mở khóa, ghi lưu hay thay thế chiến dịch. Kai và bộ nền trong bản thử trùng byte với asset ở main. Dữ liệu nền và adapter được giữ kèm để tái lập bản test, không phải bản thay thế cho mã trong `game/`.

## Chạy bản thử

Yêu cầu Node.js từ 22.12 trở lên. Trong thư mục này:

```sh
(cd source && npm ci)
bash verify.sh
python3 -m http.server 8000 --directory source/stages/Cyber/dist
```

Mở `http://localhost:8000/` cho V-B; qua cửa CP2 tới V-C và qua CP3 tới Bramble. `pump.html` là phòng tập V-D riêng. Thử gân ghìm bằng `bramble.html?chargebrace=1&bracehud=1`; tham số thứ hai chỉ thu hẹp bảng ở màn ngang 600–700 CSS px, bỏ nó để đối chiếu. Vỏ hạt ở `bramble.html?seedburst=1`. Các lớp hình ảnh thử là tùy chọn, không bật mặc định.

## Phạm vi và bằng chứng

- **V-B:** nhận diện van và nhật ký theo tùy chọn; dùng Space cho nút native; tab ẩn không tự chạy bù; phiếu CP2 không gửi lặp.
- **V-C → Bramble:** phòng nhà kính và lối về, retry lỗi mở cùng tab, phiếu CP3 chỉ nhận sau lần vẽ đầu thành công; bài sóng, hạt và lao, bài ghép, tập lại và các lớp hình thử.
- **V-D:** phòng tập bờ xa/CP4, phản hồi cửa sổ nhảy/lướt, vỏ mốc và retry khi khởi động lỗi. Là thử độc lập, không tự nối từ Bramble.
- **Kiểm:** 219 kiểm thử, TypeScript strict và 23 file dựng lại trùng checksum bản thử đã khóa. `QA-camera-CPU.tsv` là phép chiếu Three.js CPU và biên HUD tính theo CSS. Không phải phép đo trình duyệt, thiết bị thật hay chơi thử. Chưa nghiệm thu đồ họa, điện thoại, chiến dịch, G1/G2/G3.
- **Nguồn:** nền tài liệu và dữ liệu main `99c196d01c1857449361af68beed7d72ff002307`; bản tập tích lũy đến 17:23 ICT. Dữ liệu và hình thử cũ hơn được thay thế ở đây nếu đã có bản mới. Sổ gốc giữ tối đa 3 mục mới, phiên trước chuyển sang kho lưu trữ.
