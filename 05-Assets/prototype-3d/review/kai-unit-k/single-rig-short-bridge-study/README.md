# ST-22-74 · short bridge · DRAFT

Một candidate đã chọn trước khi đo: `bridgeDurationSeconds=0.08` so với frozen70 `0.12`. `single-rig-short-bridge-scenarios.json` là clone JSON canonical70, chỉ đổi đúng trường này; kể cả metadata và trajectory offsets cũ được giữ nguyên. Metadata đúng của thử nghiệm ở `short-bridge-study.json`. Không tìm thêm parameter, chọn winner/profile/runtime hoặc game policy.

Helper70 `92c0e60…ed31` và observer71 `e98b27d…5fbc` được import trực tiếp từ REPO; không có helper copy hoặc fork trong gói. CLI chẩn đoán thích nghi từ frozen70/71, dùng math69 và comparator66 chung nguồn; đây là tự kiểm hữu hạn, **không phải independent review**. Source/model/media vẫn DRAFT; G1 mở.

```sh
node run-short-bridge-study.mjs REPO EXTERNAL_OUTPUT
node verify-short-bridge-study.mjs REPO FRESH_EXTERNAL_OUTPUT
sha256sum -c SHA256SUMS
```

Chỉ dùng Node và Three r170 / GLTFLoader / SkeletonUtils đã có trong `REPO/game/node_modules`. Không cài dependency. API: `await run(repo, out)` trả report; `outputGuard(repo,out)` export cho kiểm bảo vệ. CLI ghi đúng `short-bridge-report.json` và `short-bridge-raw.csv.gz`, không ghi REPO. Guard chặn filesystem root, repo/subtree/ancestor, symlink ancestry/target, hardlink và non-file target. Verifier tái chạy hai output, so bytes với retained outputs; thêm file verification. Dùng đường dẫn output riêng, không qua symlink.

Paired10 frozen69 profiles có23 trigger receipts và19 seams mỗi variant;4 h gốc `1/240,1/960,1/3840,1/15360`, cộng holdout `1/61440` chỉ ở `default-cut-1,early-cut-1,rapid-cut-1,recursive-cut-2`. Tổng mỗi variant80 stencils/480poses/480metrics. Old/new anchor tại cùng thời điểm là hai pose riêng; vận tốc một phía không lấy jump/h. Run-key, explicit Run-wrap, Shoot-key/fade/carry/command flags và nativeRun baseline được giữ trong raw.

Dense unpaused grid là exact-double Set union: `1/240`, cả hai bridge ends `.08/.12`, source cues và triggers, mỗi boundary thêm ±`1/1920`. Giữ các double gần bằng và command before/after. Fixture manual71 riêng giữ grid và command boundaries frozen71, pause/FX/reset/dispose. Có7.784trace/7.682live:6.418 unpaused,1.366 manual.322 source cue annotations;3.841 paired trajectory rows;5.346 supplementary uniform-grid rate intervals. Combined gzip có19.693rows.

Kết quả native angle max hữu hạn, độ; supplementary socket interval-rate max, m/s. Đây là các maxima khác thời điểm, không cùng witness; report lưu ID/time/kind và deltaT từng witness.

| profile    | angle .12 | angle .08 | socket rate .12 | socket rate .08 |
| ---------- | --------: | --------: | --------------: | --------------: |
| default    | 76.178651 | 76.022210 |        6.889352 |       10.704197 |
| early      | 15.761828 | 15.226240 |        9.472141 |        8.188569 |
| mid        | 48.845232 | 46.558763 |        6.889352 |        9.682669 |
| late       | 15.274191 | 15.274191 |        7.103260 |        7.206808 |
| shifted    | 52.502067 | 50.228592 |        6.411427 |       10.280715 |
| run-loop   | 39.009853 | 34.158925 |       12.787486 |       12.787486 |
| rapid      | 30.194023 | 23.637725 |        7.307326 |        7.361842 |
| recursive  | 62.169034 | 60.371893 |        7.678876 |        8.741797 |
| equal-time | 73.908591 | 73.908591 |        7.678876 |        9.450844 |
| gap        |         0 |         0 |        7.678877 |        7.678877 |

Rapid tip2m gap max1.371626764→1.080564149m; short angle/tip witness `trace/short74/unpaused-shoot-stream/rapid:108`, wall `.39166666666666666`, kind `sample`. Default socket-rate max6.889351881→10.704197060m/s; short witness `rate/short74/unpaused-fixed-grid/default:127->128`, `.45s`, actual deltaT `.004166666666666707s`. ArmR configuration-rate max default10.628461890→13.224046525rad/s và shifted8.469383774→12.368416043rad/s. Early có rate giảm. Không có kết luận cải thiện phổ quát.

Branch velocity cũng có regression: rapid-cut-1 Muzzle tại h1/15360 là `2.043714826e-5→2.362702020e-5m/s`; selected finer holdout `4.991788243e-5→5.029656517e-5m/s`. Default finest `3.540788426e-5→1.193066865e-4m/s`; recursive-cut-2 finest `2.799354166e-5→8.561269587e-5m/s`. Finer không đảm bảo monotonic vì estimator1/15360 vẫn cố định và có finite bias. Không suy ra C1/C2 hoặc global continuity.

Sampled carried cut socket jump0; protected Pelvis/feet so nativeRun mixer residual tối đa9.992e-16m; paired body/feet và global mixer clocks khớp trong trace. Helper có1 character rig,1 character mixer+1FX mixer=2;3 character actions+1FX action. Observer thêm0rig/mixer. Separate diagnostic comparators có tài nguyên riêng và được dispose; chúng không thuộc helper ownership.

50 self-check executions:12branch+9lifecycle mỗi variant,8paired-aim. Kiểm pause authored pose/carry trong khi FX tiếp tục/hết hạn, reset giữ refs/global clocks, invalid atomicity, copied/pure reads, zero-delta, completed bridge capture, terminal caches/detach/no shared disposal và loaded-source/file preservation. Verifier có8 guard-rejection checks. Đây không phải review độc lập, browser/native preview, art/contact/target/performance hoặc G1 acceptance.

Source aim→fire/flash là AGE annotations, không tự dispatch fire/FX. Unpaused actual FX luônfalse. Manual có167 visible FX rows mỗi variant; manual/unpaused populations được báo riêng. Native incoming reference có thể nhảy tại trigger.2m là guide chẩn đoán, không range/target/miss/hit. Clock là global mixer và local shot/carry ages, không absolute source-wall clock.

Observer71 dùng native cache; matrix residual0 đối với shared66 trong lượt này không phải rawGLB exactness. Frozen73 ghi nhận tinyweight native matrix khác rawGLB độc lập tới≈8.667e-8; giới hạn đó vẫn áp dụng.
