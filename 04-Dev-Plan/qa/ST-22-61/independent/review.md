# ST-22-61 · review độc lập prediction taper

**PASS kỹ thuật trong tập mẫu; DRAFT / REVIEW ONLY.** Taper3 giảm max Muzzle deviation từ old C0 khoảng50,65% so constant predictor trong tập đã đo. Còn arc đáng kể; chưa nghiệm thu C1/C2, acceleration continuity, aim/contact, collision, mỹ thuật, runtime hoặc G1.

## Oracle và bảo toàn nguồn

`candidate-math.mjs` tự lập restart plan, chọn actor/ledger, recursively lấy outgoing RAW quaternion và omega, tự tính exponential/slerp và prediction age. Không import Worker planner/pose/helper/metric math làm oracle. Raw GLB sampler, FK, weighted skinning, normalized diagnostic angular copies được giữ từ QA60 reviewer. Adapter Worker chỉ là đối tượng kiểm. Only ArmR/ForearmR rotations đổi; RAW pose không normalize.

Prediction age độc lập dùng polynomial mở rộng: p1=T(u−u²/2), p3=T(u−1,5u²+u³−u⁴/4), u=age/T. Đã kiểm endpoints, capT/(p+1), rate(1−u)^p, initialrate1, near-zero1e−20s, invalidpower/duration. Capture h=min(1/15360,outgoingAge/4) có adaptive very-rapid và float-collapse rejection; recursive history riêng cho từng taper. Không clamp omega. Taper thay acceleration: prediction-age second derivative tại start=−p/T, nên không suy luận C2.

Source Land-Plant c036…f971, frozen60 constant2880…f1d7, frozen58/57/56/55, source59 diagnostic math, event5945…bbaf, VFX19fe…974f và năm runtime GLB được kiểm hash trước/sau. Helper mới đã đo: `2968e4ae4a0faac258419ed85d6c6cd936ea814cc9dbababd3b8942a5e74e3a7`; recipe `f9f3801165a6998178d20df3dcf078258c399b637318efc5d5e3844d114a323d`. Source original TRS/tracks giữ nguyên. Controls pose/constant đồng nhất frozen60 ở5.272 actual poses, max joint/socket matrix difference0.

## Actual core và trace

327 checks,52profiles:32grid (2phase×2fade×2pairs×4variants) và20fixtures rapid/equal/gap/end-tie/fire-tie; bridge luôn0,12s. Có92seams,10.544dense actual poses,3.864finite pose samples +3.864finite metric rows (7h,6entities, old/new anchors tách riêng).

- Own outgoing C0 full-skin/Muzzle cut gaps0, gồm rapid recursive; không nhầm độ lệch giữa hai variants với own cut gap.
- 11protected joint matrices và600 rigid-foot vertices theo actual base gap0. Direct6216protected selected-skin proof ở360request/aim/fire/effective-end poses có gap0. Native full-skin identity tại bridge end/aim/fire/flash/end gap0. Đây là actual selected-skin bằng chứng riêng với raw dense arc.
- Frozen ledger, effective flash, same-time/zero interval, gap/end tie, sample-seek/advance cursor đạt; source/body/base/native clocks không đổi. Raw footY residual≤1,791e−15m; sampled floor min≈−0,218252µm, chỉ là finite asset-floor allowance.
- `verify-worker-data.mjs` kiểm đủ7.728pose +7.728metric rows (mỗi trace3.864actual+3.864base),112event ledger và7.728boundary rows. Đối chiếu IDs/visibility/clocks/native weights/raw local norms, nearest key distances, old-anchor nominal flash, adaptive capture metadata, prediction age/rate/cap/power, metric mode/variant/units và mọi finite vector. Recorded-vector recomputation residual0. Có280 hidden nominal outgoing flash rows được ghi `continuation-nominal`; không phải active old effect.

## Finite Muzzle velocity gap tại h=1/15360s

| Case | Old C0 | Constant | Taper1 | Taper3 |
|---|---:|---:|---:|---:|
| Default B0,44 |0,307299621m/s|2,7356124e−5|2,7354115e−5|2,7186369e−5|
| Rapid B0,28 |8,289871554m/s|6,6340540e−6|9,9697100e−6|1,7128362e−5|
| Rapid C0,32 |1,735170679m/s|1,9319881e−5|1,7118426e−5|1,3523606e−5|

Default phase0,6/fade0,36, A0,24/B0,44; rapid A0,24/B0,28/C0,32. Đây là finite branch estimates, không derivative-limit hoặc universalC1 proof. Taper3 không tốt hơn constant ở mọi h/cut: rapidB smallest-h gap lớn hơn constant nhưng vẫn gần0 trong finite estimate. Không dùng gap này tự nghiệm thu natural movement.

## Raw dense arc · bằng chứng riêng

Independent raw dense17.836poses/52profiles kiểm protected joint matrices và Muzzle trajectory/prediction dot; max protected matrix gap0. Không gọi raw aggregate này là full-skin event proof. All52Worker dense-profile aggregates/witnesses đối chiếu; max deviation residual1,209e−13m, dot residual1,744e−14.30near-zero(<1e−10m) maxima cho phép argmax time khác do floating rounding; mọi declared witness đều được sample độc lập, residual≤1,209e−13m. Có66non-null witness values.

| Variant | Max deviation from old C0 | Max deviation from constant | Max prediction-end angle |
|---|---:|---:|---:|
| Constant |0,345121197941m|0|1,73658032064rad|
| Taper1 |0,259797888826m|0,097703173585m|0,86829016032rad|
| Taper3 |0,170307878464m|0,192715565310m|0,43414508016rad|

Taper1 giảm max deviation-from-C0≈24,72%; taper3≈50,65%. Taper3-vsC0 witness rapidC global0,3375s; taper3-vsconstant witness rapidC0,36s. P1-vsP3 max0,097044165195m tại rapidC0,354166666667s. Đây là đổi arc có số đo, chưa là motion/art acceptance. Sampled min prediction/native unit-dot vẫn0,912767469121, không cải thiện vì initial cut giữ cùng outgoing q; dot dương finite không bảo đảm mọi request/time/branch.

## Precision và giới hạn

Core raw joint/socket position residual81,205nm, matrix-component1,185e−7, quaternion-component2,964e−8 giữ mức QA60 near-endpoint non-unit source quaternion / expanded-versus-Horner blend roundoff. Không nhầm residual này với actual protected-to-base gap0. Recursive captured quaternion residual8,205e−14, omega1,050e−11rad/s. Seam all-row raw marker residual1,418e−13m; raw velocity residual3,611e−11m/s, angular3,617e−11rad/s; clocks≤1,111e−16s, weights≤2,443e−15.

Finite skin/body/velocity/arc evidence không chứng minh natural motion, acceleration matching, arbitrary input cancellation, gameplay weapon cadence, allocation/performance, art approval hoặc G1. Media default/rapid constant-left/taper3-right cần review riêng. Không sửa repo, chạy provider, dùng credit/mua gói hoặc commit.

## Chạy lại

Node24 / Three r170 đã có. Tất cả OUTPUT nằm ngoài repo. DATA là frozen Worker package hoặc outputCLI tương ứng.

```sh
node review-candidate.mjs REPO PACKAGE OUTPUT/review-report.json
node verify-worker-data.mjs REPO PACKAGE DATA OUTPUT/worker-data-verification.json
node verify-integrity.mjs REPO PACKAGE DATA OUTPUT/integrity-verification.json
sha256sum --check SHA256SUMS
```

Gói chỉ giữ file liệt kê trong `DELIVERABLES.txt`. Không yêu cầu optional byte-exact self-reproduction; parent có thể chạy guard/reproduction cần thiết khi tích hợp.
