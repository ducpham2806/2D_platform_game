# ST-22-85 · Fixed finite Shoot sweep · DRAFT

Policy source-zero-tangent của ST84 đã được đo trên **45 mẫu yêu cầu / 44 thời điểm thực**, giữ đủ 47 aliases. Max vertex difference giảm từ baseline **40,157683 mm** còn **0,355298 µm** sau can thiệp trong bộ nhớ. Cả **45 rollback** và control ST84 đều exact. Đây là kết quả hữu hạn của policy cố định, chưa là nghiệm thu toàn đường cong, mỹ thuật hoặc G1; chưa tạo candidate .blend hay đổi source/runtime.

[Plan](plan.md) và [grid](sampling-grid.json) được commit bất biến tại `ba52b37` trước khi đo pose; nền `6db35ef`. [Method reviewer](method-review/method-review.json) chỉ kiểm method/static. Worker: `shoot_sweep_worker85`; fresh runtime reviewer: `shoot_sweep_runtime85`, được giao sau Worker freeze. [Review độc lập](reviewer/README.md) đạt trong phạm vi hữu hạn: tự decode GLB/grid, reduce toàn bộ180rawstreams/four effects; 744numeric comparisons và5700exact checks. Có17numeric reductions lệch một ULP (max6,94e−18), trong budget8ULP; tọa độ/digests/ties/controls exact, không dùng budget đó làm art tolerance. Bảy probe backend riêng dùng readback Bpy riêng, fresh native clones; full digests/Muzzle/clocks/64storedhandles/cleanup exact.

| Effect | Max vertex distance (m) | Maximum per-row RMS (m) | Pooled vertex RMS (m) |
| --- | ---: | ---: | ---: |
| B0−N baseline | 0.04015768275001159 | 0.005198420147710051 | 0.0018192833772657756 |
| B1−N residual | 3.552983083288564e−7 | 1.1489774651977021e−7 | 1.082996648087629e−7 |
| B1−B0 response | 0.04015765131062678 | 0.005198414813074639 | 0.00181928209890976 |
| B2−B0 rollback | 0 | 0 | 0 |

Max baseline ở rows04/05, global3934/primitive1/local1776. Max residual ở row02, global6358/primitive3/local642; **max-row RMS residual ở row25**, tách khỏi pooled RMS. Pooled RMS dùng Kahan sum squared Euclidean distances / **307440 vertex pairs/effect** (45×6832), mỗi logical row có cùng trọng số. Khoảng cách thời gian không đều; hai requested rows trùng clock vẫn có hai logical weights. Đây không phải tích phân thời gian, quality threshold hay ước lượng trên các clock độc lập. Mỗi effect có đủ45 Muzzle origins; max baseline38,008831mm/residual0,214883µm. Vertex/Muzzle displacement reconstruction residual bằng0 trong dữ liệu này.

## Grid và controls

- 19 phases cũ, 8 source CUBIC keys, 7 segment midpoints, 12 near-key offsets và1explicit ST84 actual-clock control =47aliases; chỉ dedup requested Float64 exact thành45rows. Mọi alias giữ nguyên. Source39channels gồm37STEP có packedF32 constant outputs và2CUBIC Arm.R/Forearm.R cùng8keys,32zero4D tangents.
- Readback Bpy frame/subframe/fps/base/seconds riêng mỗi B0/B1/B2; ba clock/state mỗirow khớp. Native nhận measured actualB0seconds, dùng45freshclone/mixer/action và một setTime update/row. Rows04/05 cùng actual0.08823529879252116s, vẫn giữ cảhai sau đo. **44actualBpyclocks/44nativeactiontimes đã đo**, không chỉ dự đoán.
- Cả12near-key actualseconds/savedframes còn đúng phía. Brackets/u/exact-key-hit của source và saved-frame được giữ. Endpoint cuối clamp với paused=true/enabled=true/cached effectiveTimeScale1 theo thứ tự cập nhật r170; không ép cache0 hoặc bỏ endpoint.
- Một copied Shoot action được patch đúngmộtlần rồi dùng suốt45rows. Chỉ8scalarquaternioncurves/64keyhandles đổi thành FREE theo saved-frame thirdsX/ownkeyY; unusedendpoint handlesownco. BEZIER/co packedbits/122othercurves/all11originalactions nguyên. Kiểm originalShoot fingerprint mỗirow, original11actions/copy fingerprints toàn sweep, cleanup openingIDs/actions/frame/basis/NLA/evaluatedmeshes exact.
- B0original/B1copy/B2original, reset từngstate; đủ6832worldvertices qua C(x,y,z)=(x,−z,y) và chỉ Muzzle origin. Fullcoordinate digests/B2Muzzle exactB0 mọirow. Fresh control84 khớp cảbốn metricrecords/digests/fixed3934/Muzzle/algebra/handlefingerprints; tie-list đổi sang range và ownedactionlabel là thay đổi mô tả đã công bố.
- Exact witness ties có inclusive ordinal ranges/count/lowestordinal; summary component ties tách x/y/z, giữ đủ từng tie. Cross-row chọn earliestlogicalrow, trongrow chọn lowestvertex rồiaxis. Rollback có6832vertex ties và20496component ties/row. Không dùng tolerance ties hay bỏ missing/nonfinite; lỗi guard trả NEEDS_WORK/nullsummary.

## Bằng chứng và tái lập

[Worker README](worker/README.md) ghi CLI portable:

```
PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_EXTERNAL_RESULTS NEW_EXTERNAL_TRANSIENT
```

Hai output mới phải absent, disjoint, nonsymlink và ngoài repo/package. Dùng Node24.22.3, Three0.170.0, Blender4.3.2/importer4.3.47, Python3.12.14 đã có. Mỗi subprocess180s/overall420s; config/cache ở transient riêng, không ghi HOME, cài dependency hoặc gọi network/provider. Raw180pointstreams chỉ ở scratch ngoài repo.

- [Parent reproduction](parent-reproduction.json): hai subprocessexit0; **report/native/bpy/pins/preservation JSON đều nguyên byte** với Worker frozen. Đây là shared-CLI reproduction, không tính root thành independent reviewer thứhai.
- [Parent tái lập reviewer](parent-reviewer-reproduction.json): portable runner trên fresh parent Worker streams, ba subprocessexit0, cả5stableJSON nguyên byte; root không là independent reviewer thứhai.
- Worker [report](worker/results/report.json), [Bpy](worker/results/bpy.json), [native](worker/results/native.json) giữ từngrow/control/witness/clockcoverage. [History](worker/implementation-history.json) ghi bổ sung componentwitness bằng reduction trên cùngrawstreams, **0backend evaluation thêm**; parent đã chạy lại finalportablecode đầyđủ.
- Worker công bố việc chia sẻ pinned ST84 correspondence/reset/handle helpers và ST81 rawdecoder. Method/static/Worker/Reviewer được đóng gói immutable riêng; root [manifest](manifest.json)/SHA256SUMS kiểm closedinventory gồm cả nestedmanifests/lists. Không vendor model/blend/importer/fullpoints/matrixdump/media.

## Tích hợp, giới hạn và bước tiếp

3577othertrackedfiles gồmplan+grid/canvasassets giữ nguyên. Root cập nhật tám docs/canvas paths; journal còn3mục, ST82archive nguyên. Canvas chỉ append1QAfilenode:3boards/128assets/200motionnodes; oldnodes/edges/layout/viewport/assets/index/jobs nguyên. Nguồn model/clip/VFX/runtime không đổi. Game895tests/78files, lint/format/build/fiveGLBassetgate đạt; docs-check0cảnh báo và native OhMyGame project/preview/canvas đạt. CI và gameplay/UI playtest mới chưa được xác nhận.

[Provider status](provider-status.json): localcatalogcurl7/HTTP000; Tripo login/credit/jobs NOT_VERIFIED. Không activation/generation/refill/purchase/uncertainjobretry. Native OhMyGameCLI kiểm tích hợp local, chưa xác nhận provider/login.

Chỉ kiểm fixed finite combined two-channel Shoot policy với source tangents bằng0. Chưa kiểm general nonzero tangents, isolated channel contribution, historical79importer identity/cause, fullcurve/C1/contact/aim/PBR/neutral/roundtrip/runtime/performance, human/art/G1 acceptance. Diagnostic/model/art DRAFT;0human/art approvals;G1OPEN. Tiếp theo Save As một .blend candidate DRAFT riêng, reopen và kiểm parity trên fixedgrid trước export; giữ nguồn gốc, asset contract/hai phòng trước runtime. Không mở phần việc đó trong ST85.
