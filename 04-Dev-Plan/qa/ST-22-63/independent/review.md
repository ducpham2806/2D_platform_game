# ST-22-63 · Review độc lập vòng đời cảnh Unit-K

**PASS kỹ thuật hữu hạn; DRAFT / REVIEW ONLY.** Adapter quản lý cảnh review có thể hủy lượt, khởi tạo lượt mới và giải phóng tài nguyên do nó sở hữu. Đây chưa là controller hoặc luật hủy trong game. Không nghiệm thu mỹ thuật, chuyển động tự nhiên, C0/C1/C2, contact, hiệu năng hoặc G1.

## Oracle và cách kiểm

`verify-lifecycle.mjs` có các fixture độc lập với Worker CLI: default/rapid, hủy trước request, trong carry, fire±epsilon, giữa flash và sau shot; hai thứ tự gọi tại fire, reset từ active/cancelled, stale generation, thời gian lỗi, terminal dispose, 20 lượt reset và lỗi sau khi factory đã tạo mixer/action thật.

`verify-worker-data.mjs` tự lập state machine monotonic và khoảng sự kiện từ lịch raw trong QA61. Advance dùng `(previous,t]`; cancel dùng `(previous,t)`. Nó không lấy bảng sự kiện hoặc phép chuyển trạng thái của Worker làm oracle. Các lệnh vẫn là dữ liệu đầu vào; tính hợp lệ, state/generation/clock, sự kiện, số tài nguyên và pose mong đợi được tính riêng. Frozen QA61 raw GLB oracle dựng pose active; nhánh raw native với Shoot không hoạt động dựng live base sau hủy. Một frozen62 player/retimed55 player độc lập đối chiếu thêm toàn receipt active và sáu matrix trong bộ fixture riêng.

Instrumentation bên ngoài kế thừa `AnimationMixer`, giữ reference thật của mixer, cloned root và FX mount đã nghỉ. QA đọc trực tiếp `stats.actions.total/inUse` và `stats.bindings.total/inUse`, kiểm parent của root/mount, cờ visible và TRS mặc định FX. Số cache mà Worker tự báo không đủ để thay phép kiểm reference này. Source geometry/material được gắn listener để phát hiện dispose; các source hiện dùng không có texture được quan sát, nên không nhận đã thử giải phóng texture/GPU thực tế.

## Kết quả

- **36 nhóm kiểm đạt:** 9 nhóm fixture độc lập và 27 nhóm kiểm toàn dữ liệu. Đây là nhóm kiểm, không phải số lượng tất cả assert đã thực thi.
- Bộ fixture riêng có **154 snapshot**, gồm **137 pose raw**, 20 lượt reset, 5 lệnh stale bị từ chối, 6 lệnh thời gian lỗi và 4 trường hợp construction fault sau khi đã tạo tài nguyên. Max live mixer rapid là **13**; sau cancel còn **1** live-base mixer, sau dispose còn **0**.
- Toàn **25 fixture / 632 operation + trace row / 64 delivered-fire row** của Worker đã được kiểm độc lập; có **72** rejection dự kiến và **551** pose raw còn hiển thị.
- Các row state/generation/clock, actor selection, raw local ArmR/ForearmR quaternion, bốn marker, flash, số clone/mount/mixer, root children, released counters, cleanup flags, hard-cut jump và toàn event ledger đều khớp. Trace đối chiếu actual session có residual **0**.
- Toàn dữ liệu: raw marker component residual tối đa **4,397e−14 m**, raw quaternion component **4,966e−14**, raw cancellation-jump residual **1,649e−14 m**. Bộ fixture riêng so frozen matrices gap **0**, raw matrix component residual **1,555e−15**, raw position norm residual **1,248e−15 m**. Các residual số học này khác pose jump do hủy.
- Reference thật của **733 mixer / 224 mount / 509 cloned root** đã nghỉ trong toàn trace được kiểm: caches actions/bindings đều 0, roots/mounts detached, FX hidden và default TRS được phục hồi. Bộ fixture riêng còn kiểm các tài nguyên cũ sau 20 lượt reset và lỗi factory. Không có sự kiện dispose shared source resource; default TRS/tracks và các protected hash giữ nguyên.

## Ranh giới cần giữ rõ

Hủy có thể nhảy Muzzle tới **0,564617899800 m** trong bộ 25 fixture. Đây là **hard cut về live base cùng global time**, không phải chuyển tiếp C0. Pelvis/chân vẫn theo base trong các matrix/marker đã kiểm; lượt này không đo lại toàn skin, vận tốc skin hoặc contact liên tục.

Cancel đúng fire trước khi advance qua fire sẽ chặn fire tại thời điểm đó. Nếu advance đã trả fire rồi mới cancel cùng timestamp, sự kiện đã trả không được thu hồi. Reset tăng generation, bắt đầu clock0 và event cursor mới; lệnh dùng generation cũ bị từ chối trước khi đổi state hoặc cấp phát. Đây là hợp đồng cảnh thử, chưa là chính sách rollback/projectile/damage/audio của game.

Số mixer đang sở hữu được giữ hữu hạn và cache/parent cũ được giải phóng trong các mẫu này. Phép kiểm không đo garbage collection, heap bytes, GPU memory, tải frame hoặc allocation hot path. Nhiều cloned rig vẫn chỉ dành cho review. Media và visual review do bộ phận khác thực hiện; tài liệu này không nhận đã xem video hoặc nghiệm thu chuyển động.

## Chạy lại

Node24 và Three r170 trong repo đã có. Chạy từ thư mục gói review; mọi OUTPUT để ngoài repo. DATA có thể là gói Worker đã đóng hoặc một output CLI cùng hash.

```sh
node verify-lifecycle.mjs REPO PACKAGE OUTPUT/review-report.json
node verify-worker-data.mjs REPO PACKAGE DATA OUTPUT/worker-data-verification.json
sha256sum --check SHA256SUMS
```

Chỉ giữ các file trong `DELIVERABLES.txt`; không copy log hoặc thư mục scratch. Reviewer không sửa repo, model/GLB/runtime/provider, không dùng credit, gửi tác vụ sinh asset hoặc commit.
