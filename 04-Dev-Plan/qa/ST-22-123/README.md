# ST-22-123 · Sai lệch khi biên độ chỉnh chân bằng 0%

**Giữ Y và bù hướng vẫn làm thay đổi kết quả đo khi không chỉnh góc đùi và cẳng chân.** Ba phép thử giữ đúng khoảng tiếp đất trên 4.609 mẫu và đạt dung sai hình học. Cả ba vượt ngưỡng tăng chênh vận tốc ở cả 12 phép đo của [kế hoạch](plan.md). Đây là kiểm tra số học trên bản nháp, chưa xác nhận giật bằng mắt. Giữ GLB, runtime và G1.

Tại 2.048 bước, mỗi ô ghi số đỉnh xấu hơn ST112 và mức tăng lớn nhất tính bằng mm/s trên 6.995 đỉnh.

| Xử lý trong vùng chỉnh | Có dùng điểm nối | Chỉ dùng mẫu bên trong |
| --- | ---: | ---: |
| zero · giữ nguyên ST112 | 0 / 0 | 0 / 0 |
| orient · bù hướng | 1.007 / 28,739 | 1.177 / 0,3582 |
| height · giữ Y | 1.177 / 9,438 | 99 / 0,001398 |
| q0 · cả hai | 1.017 / 29,977 | 156 / 0,001398 |

Ngay tại điểm nối và ngoài vùng chỉnh, mọi trường hợp dùng lại ST112. Bên trong, q0 dựng lại hướng bàn chân theo khớp cha và giải IK với Y sau IK của ST112. Độ lệch XZ bàn chân lớn nhất trên lưới mẫu ở q0 chỉ 0,000231 mm. Cần kiểm tra sự chuyển tiếp giữa hai cách tính sát điểm nối trước khi diễn giải mức tăng ở bảng trên.

q0Delta so độ lớn chênh vận tốc tại cùng chỉ số đỉnh, lấy trị tuyệt đối lớn nhất, gồm cả trường hợp giảm. Ở 2.048 bước, q0 cách zero tối đa 42,062 mm/s khi dùng điểm nối và 0,008056 mm/s khi chỉ dùng mẫu trong. Ép chạy IK chân phải (forced) cho cùng độ lớn chênh vận tốc với zero ở cả hai phép đo này. Riêng mẫu trong 64 bước, forced cách zero 0,26949 mm/s và cách q0 0,13943 mm/s. Giữ Y cũng ép chạy IK khi không cần nâng chân, nên chưa tách hoàn toàn ảnh hưởng của hai thao tác. Các số này không đo hướng vector.

## Tái lập từ thư mục này

```sh
sha256sum -c SHA256SUMS
node run.mjs > /tmp/run123.json && cmp /tmp/run123.json results.json
python3 check.py
for k in orient height q0
do
  python3 check.py --require-eligible "$k"
done
```

Hai lần đo trùng từng byte. Đối chứng [ST122](../ST-22-122/README.md) đạt. Mỗi lệnh có --require-eligible trả mã 1. Tiếp theo thử áp dụng phần xoay chênh giữa nghiệm có chỉnh và nghiệm 0% lên tư thế gốc. Kiểm tra 0% tái tạo ST112 trước khi thử 25%.

Worker viết kiểm tra Python, Reviewer độc lập đọc mã đo, Orchestrator chạy thử. Tra Graphify xuất sẵn để tìm asset-pipeline-lead, đối chiếu technical-artist trong nguồn Game Studio Agent và getWorldPosition trong Three.js. studio:check đạt với WhiteTowerAI/ohmygame ae46534. Catalog cổng 43110 từ chối kết nối. Không gửi job.
