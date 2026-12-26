# ST-22-60 · review độc lập velocity carry

**PASS kỹ thuật trong tập mẫu.** Candidate cải thiện finite velocity tại cut nhưng vẫn là **DRAFT / REVIEW ONLY**. Không nghiệm thu C1 tổng quát, mỹ thuật, aim/contact, collision, weapon cadence, runtime/performance hoặc G1.

## Phạm vi và oracle

`candidate-math.mjs` tự lập restart plan, recursive outgoing snapshot, adaptive capture step, quaternion exponential và local slerp. Không import Worker planner/adapter/math làm oracle. Raw GLB sampler/FK/weighted skinning và các phương trình finite velocity được giữ từ reviewer QA58/59. Adapter Worker chỉ là đối tượng cần kiểm.

Source Land-Plant `c036…f971`, frozen58 factory `3d47…bd50`, coordinator57 `77a7…24ef`, overlay56 `ba42…d503`, clock55 `3adb…1904`, source59 metric math `aca7…5668`, event/VFX và năm runtime GLB được đối chiếu hash. Helper mới đã đo là `28809d49f3bf460016dd7b41c57015926e1b405e502da362d0463b022c56f1d7`; recipe SHA có trong report.

`review-candidate.mjs` đạt **288 kiểm /55 profile**:40grid (8hard,16pose carry,16velocity carry; bridge0,06/0,12s) và15fixture rapid/equal/gap/end-tie/fire-tie ×ba mode. Có11.092 dense pose ở120Hz kèm event neighborhoods,3.780 finite pose samples và3.780 metric rows cho90seam ×7h ×6entity. Seams giữ old/new anchor riêng, không lấy hard pose jump chia h gọi là vận tốc vật lý.

Capture velocity dùng normalized **bản sao** quaternion local trong hệ parent; pose actual không normalize. Spatial log order là `q(t)*inverse(q_anchor)`, second-order left stencil. Adaptive h=min(1/15360,age/4) giữ stencil trong outgoing interval; thử ultra-rapid cho adaptive h và một-ULP collapse rejection riêng. Không áp clamp omega hoặc chọn thông số gameplay mới.

## Bảo toàn pose, body và nguồn

- Candidate same-time cut full-skin/Muzzle gap0 trong các cut thử, gồm rapid recursive;6.216 protected skin vertices tại cut cũng gap0. Hard control giữ jump để chẩn đoán.
- 11 protected joint matrices và600 rigid-foot vertices theo base actual với gap0 trong dense mẫu. Raw footY residual≤1,791e−15m; sampled minfoot≈−0,218252µm, chỉ finite asset-floor allowance.
- Native full-skin identity tại bridge end/aim/fire/flash/end có gap0 trong mẫu; không thêm request delay. Event ledger/seek cursor/advance giữ frozen restart semantics.
- Imported original TRS/clip arrays, source/frozen helper/event/VFX và năm runtime GLB giữ nguyên hash trước/sau.

## Finite velocity tại h=1/15360s

| Case | Pose carry Muzzle gap | Velocity carry Muzzle gap |
| --- | ---: | ---: |
| Default A0,24/B0,44, phase0,6/fade0,36/bridge0,12 |0,307299621m/s|2,735612e−5m/s|
| Rapid B0,28 |8,289871554m/s|6,634054e−6m/s|
| Rapid C0,32 |1,735170679m/s|1,931988e−5m/s|

Đây là kết quả finite branch estimates, không là chứng minh derivative limit hoặc continuous C1. Default bridge-end Muzzle gap mới≈2,302683e−6m/s; rapid cuối bridge≈1,460152e−5m/s. Không yêu cầu candidate tốt hơn ở mọi h/case hoặc dùng threshold này để tự nghiệm thu mỹ thuật.

**Đánh đổi arc:** raw240Hz aggregate tái tính đủ18.809 sample,55profile xác nhận Muzzle trajectory lệch tới **0,345121197941m** so old C0 pose carry, witness rapid C tại global0,35s. Prediction-end angle max≈1,736580rad; sampled min prediction/native unit-dot≈0,912767. Đây là độ lệch đáng kể cần xem preview; finite dot dương không chứng minh mọi thời điểm không vượt nhánh hay không self-intersection. `integrity-verification.json` giữ witness và số đo từng profile.

## Precision và toàn trace Worker

Core analytic raw joint/socket position residual max81,205nm, matrix component1,185e−7, quaternion component2,964e−8. Đây là near-endpoint non-unit source quaternion / expanded-versus-Horner weight roundoff; không đánh đồng với actual protected-base gap0. Recursive snapshot quaternion residual≤8,205e−14 và captured angular velocity residual≤1,050e−11rad/s.

`verify-worker-data.mjs` đối chiếu đủ **7.560 pose +7.560 metric rows** (mỗi trace gồm3.780actual +3.780base), **116ledger** và7.560boundary rows. Mọi recorded finite vector được tính lại bằng phương trình riêng: residual0. Raw seam marker residual≤1,418e−13m; world velocity residual≤3,874e−11m/s, angular velocity≤3,617e−11rad/s. Clock≤1,111e−16s, native/carry weights≤2,443e−15. Source-roundoff derivative amplification được ghi riêng với approximation error theo h.

322 hidden outgoing-anchor nominal-flash rows được đánh dấu `continuation-nominal`, không phải effect đang hiện. Selected-effective/base-no-shoot, visibility, IDs, raw quaternion norm deviation, nearest key/boundary **distance**, adaptive capture h/omega/prediction angle đều kiểm riêng. Ledger là effective fire schedule. `integrity-verification.json` raw recomputation khớp max-deviation value trong8,766e−14m và min-dot trong1,744e−14; full-skin actual event evidence ở core riêng, không gọi raw aggregate là toàn skin velocity.

## Chạy lại

Node24/Three r170 sẵn trong repo; output ngoài repo. DATA có thể là frozen Worker package hoặc external CLI output cùng hash.

```sh
node review-candidate.mjs REPO PACKAGE OUTPUT/review-report.json
node verify-worker-data.mjs REPO PACKAGE DATA OUTPUT/worker-data-verification.json
node verify-integrity.mjs REPO PACKAGE DATA OUTPUT/integrity-verification.json
sha256sum --check SHA256SUMS
```

Gói chỉ giữ file trong `DELIVERABLES.txt`. Core không claim optional byte-exact self-reproduction; parent có reproduction/guard riêng. Media default+rapid cần review mới vì motion đã thay; báo cáo core này không thay cho bằng chứng visual. Không repo edit, provider job, credit hoặc purchase.
