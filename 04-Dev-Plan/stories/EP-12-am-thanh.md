# EP-12 · Âm thanh MVP và các phần prototype đã có

- **Nguồn:** GDD12 bản Draft; ADR-003 đã chốt runtime Three.js r170. Epic này phân biệt phần prototype đã triển khai với khung AudioService MVP đầy đủ còn thiếu.
- **Điều kiện:** âm thanh không phụ thuộc quyết định G1 theo GDD12; chỉ kiểm lại cue nếu thời gian báo đòn thay đổi. Chưa chốt LUFS/cảm giác nghe hoặc nghiệm thu máy thật.
- **Hiện trạng 02/12/2026:** ST-22-21…26 có âm trận Thorna, môi trường, bảng năm bus, tắt tiếng, nhạc Trạm phản lực và ba lớp nhạc boss. Chưa thể coi toàn bộ M12 đã xong.

| Mã | Phạm vi GDD12 | Trạng thái thực tế |
| --- | --- | --- |
| ST-12-01 | Dữ liệu/kiểm toàn bộ danh mục âm | Một phần: schema âm prototype, nhạc và tone Thorna có kiểm; chưa đủ danh mục MVP |
| ST-12-02 | Logic trộn, giới hạn giọng, biến thể, giảm nhạc | Một phần: năm bus, biến thể và giảm nhạc prototype; chưa đủ khung giới hạn giọng/toàn bộ luật MVP |
| ST-12-03 | Sự kiện âm toàn chiến dịch | Một phần: trigger Thorna đã có; âm hành động Trạm phản lực đi theo ST-12-03a |
| ST-12-03a | [Âm hành động/mục tiêu Trạm phản lực](ST-12-03a-station-audio.md) | DONE (02/12/2026) — 9 cue và kiểm WebAudio độc lập; chưa duyệt âm cuối |
| ST-12-04 | AudioService, nạp/giải phóng gói toàn chiến dịch | Prototype có VerdantAudio hai phòng; chưa có AudioService MVP đầy đủ |
| ST-12-05 | Khoảng 70 id âm tạm và đóng sprite | Một phần: tổng hợp âm Thorna/môi trường; chưa có toàn bộ danh mục và đóng gói sprite |
| ST-12-06 | Sáu nhạc nền/jingle và nhạc thích ứng | Một phần: hai phòng, boss ba stem; menu/thắng/kết quả còn thiếu |
| ST-12-07 | Âm lượng/tiếp cận | Đã có bảng năm bus, mute và lưu cv.audio cho hai phòng prototype; tích hợp Cài đặt MVP còn theo EP-14 |
| ST-12-07a | [Bảng Âm thanh: bàn phím/cảm ứng](ST-12-07a-audio-access.md) | DONE (02/12/2026): −/+ theo config, kiểm UI/AX độc lập; chưa đóng toàn MVP |
| ST-12-08 | QA, độ trễ, bộ nhớ, LUFS, người nghe | Có kiểm local từng Story; chưa nghiệm thu đầy đủ, đo máy thật đang hoãn |

## Đợt làm tiếp 02/12

OWR: Worker Audio làm ST-12-03a; Worker QA độc lập làm ST-21-02b kiểm trọn tuyến. Reviewer kiểm lại trên bản build tích hợp, gồm việc dừng khi tạm dừng/ẩn tab và cue kết quả. Không đổi vật lý, model Kai hoặc bản tập Verdant khóa checksum.
