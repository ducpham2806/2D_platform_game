# ST-22-110 · Kiểm tra chu kỳ Run của Unit-K

**Bản nháp ST109 giữ nguyên tiếp đất so với ST103 tại các mẫu đo.** Độ xuyên sàn có sẵn vẫn là 4,54 mm. Chưa sửa GLB, runtime hoặc duyệt G1.

![Hàng trên là ST103, hàng dưới là ST109, từ khóa 22 đến 26](poses.png)

Ở góc này cẳng tay che một phần chân đang co tại khóa 23–24. Độ dịch đỉnh lớn nhất ở khóa 24 là 19,19 mm. Khóa 22 và 26 trùng gốc. Năm ảnh tĩnh chưa cho biết cảm giác khi chạy hoặc có xuyên giữa các chi hay không.

## Kết quả

[Hai lưới](results.json) lấy cả hai đầu Run bằng LoopOnce và clampWhenFinished. Mỗi chân gồm 302 đỉnh có trọng số FootL hoặc FootR ≥ 0,9. Mỗi khoảng dưới đây tính theo chỉ số mẫu từ 0, kể cả hai đầu. Tiếp đất khi Y thấp nhất của chân ≤ 1 mm trong hệ asset.

| Bước mỗi khoảng | Tổng mẫu | Trái | Phải |
|---:|---:|---|---|
| 64 | 2.305 | 1150–1857 | 0–705 và 2302–2304 |
| 128 | 4.609 | 2300–3715 | 0–1411 và 4604–4608 |

- Cùng tập mẫu tiếp đất và tọa độ chân đó trùng gốc khi tiếp đất. Chưa đo trượt chân so với mặt đường.
- Chân trái và gốc Muzzle trùng gốc toàn chu kỳ. Cả 6.995 đỉnh trùng gốc ngoài khoảng mở 22–26. Độ xuyên lớn nhất toàn thân không tăng ở từng mẫu. Chênh vị trí đỉnh lớn nhất giữa đầu và cuối vòng khoảng 0,00030 mm.
- [Chromium](capture.json) và Node cho tọa độ CPU trùng nhau ở 10 tư thế trước khi vẽ WebGL. Đã xem ảnh trực tiếp. Chưa đo tọa độ trên GPU.

## Tái lập

Từ thư mục này, sau khi cài phụ thuộc game và Chromium tại /usr/bin/chromium, chạy các lệnh sau với thư mục tạm có quyền ghi.

```sh
out=$(mktemp -d)
sha256sum -c SHA256SUMS
node replay.mjs > "$out/run.json"
cmp results.json "$out/run.json"
node capture.mjs "$out/poses.png"
```

OWR dùng đồ thị Graphify đã xuất và đối chiếu vai trò asset-pipeline-lead với technical-artist trong Game Studio Agent. Kiểm mã Three r170 ở SkinnedMesh.getVertexPosition và AnimationAction. Reviewer độc lập đọc mã, không chạy lại. Orchestrator thực hiện phần Worker, chạy kiểm tra và xem ảnh. OhMyGame ae46534 kiểm tra cục bộ, catalog 43110 từ chối kết nối. Không gửi job.

Tiếp theo kiểm độ xuyên sàn gốc theo pha chống chân và thử hiệu chỉnh trong bộ nhớ, đo lại biên vòng lặp.
