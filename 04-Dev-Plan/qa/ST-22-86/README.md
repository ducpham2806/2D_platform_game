# ST-22-86 · Persisted Shoot candidate · DRAFT

Đã tạo [candidate .blend riêng](../../../05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/README.md), **3.942.552bytes**, SHA256 `8dc90067aed37b30bc9974edf55295eca2caaf64858248bcd00a722c0b70d892`. File giữ11actions gốc, thêm `Unit-K.Shoot.ZeroTangent.DRAFT` (130curves/fakeuser=true/rawusers1/zero active-action hoặc NLA-strip refs). Một SaveAs thực sự; fresh readonly reopen135Bpy states+45native states khớp toàn bộ frozen85 trên45logicalrows/44actualclocks, ngoài B1 actionlabel và persistence metadata công bố. Candidate/model/art **DRAFT**,0human/art approvals,G1 mở; chưa GLB export hoặc runtime promotion.

[Plan](plan.md) commit `57f8705` trước candidate write, nền `b80c65a`; [method-only receipt](method-review/method-review.json) READY_WITH_REQUIREMENTS không thay artifact/runtime review. OWR: root,`candidate_worker86`,`candidate_method86`,fresh`candidate_reviewer86` sau freeze. [Fresh independent review](reviewer/README.md) PASS bounded artifact/runtime: own source-minus-new authored comparison và7direct persisted-action backend probes đạt28full digests/224selected coordinate triples/64keyhandle records;356criticalfiles nguyên. Own raw audit180streams/744numeric/5767exactchecks;17one-ULP reductions(max6,94e−18) trong8ULP numeric-only budget, tọa độ/ties/clocks/controls exact. Không art tolerance hoặc finalrecipe recreation approval.

## Persistence và parity đã đo

- Bounded source-minus-new authoring inventory exact qua SaveAs/fresh separate reopen/cleanup: action writable RNA/key/group/modifier/custom extras/UI/posemarkers; model+helper geometry/weights/material assignments,13bones/rest/object hierarchy/transforms, material/world nodes/sockets/links, collections/cameras/scene paths/guide/NLA/reference state. Snapshot có giới hạn, nested pointers chưa traverse chỉ là typed-name stubs; không universal RNA/renderer/UI coverage.
- Cả11action gốc/fakeusers/metadata/NLA nguyên. Action mới giữ co packedbits/BEZIER/122othercurves/copied extras, chỉ8scalarquaternioncurves/64keys (128handlepositions) theo fixed84/85 FREEhandle policy; source32zero4Dtangents/64value-frame mappings/signs exact. Không fitting/retiming/normalize hoặc sửa mesh/rig/material.
- Savedopening trước mọi reset: frame0/subframe0/noactiveaction/11NLAtracks muted/13identity posebases, như imported reference nguồn; không chứng nhận Idle/neutral/T-pose/bind pose. Newaction tồn tại nhờ fakeuser, không thêm strip hay assignment. Cleanup giữ12actions và typed IDs, khôi phục opening/source domains exact, clear evaluated meshes; không save reopened file.
- Grid85 byteexact47aliases/45rows, actual44clockgroups, giữ cảcollision04/05 với hai logicalweights. B0original/B1persistedcopy/B2original readback riêng;12near-key sides strict, mộtnativeendpointclamp paused=true/cache1; không ép clock, merge/drop hoặc thay mẫu. Fresh45native rigs/mixers/actions dùng actualB0seconds, sourceGLB/r170 unchanged, stop+uncache đầyđủ.
- Full6832worldvertices/state qua C(x,y,z)=(x,−z,y), Muzzleoriginonly, allB0/B1/B2/N digests/coordinate witnesses/clocks và complete four-effect reductions exact85. Cả45rollback fullcoordinates/Muzzle exact. Lossless exact tie ranges, component/axis/row ties và deterministic witnesses giữ nguyên.

| Effect | Max vertex distance (m) | Maximum per-row RMS (m) | Pooled RMS (m) |
| --- | ---: | ---: | ---: |
| B0−N | 0.04015768275001159 | 0.005198420147710051 | 0.0018192833772657756 |
| B1−N | 3.552983083288564e−7 | 1.1489774651977021e−7 | 1.082996648087629e−7 |
| B1−B0 | 0.04015765131062678 | 0.005198414813074639 | 0.00181928209890976 |
| B2−B0 | 0 | 0 | 0 |

Max residual ởrow02/global6358; max-row RMS residual ởrow25. Pooled denominator307440logicalvertexpairs/effect, equal logical-row weights kể cảcollision hai lần; nonuniform sample statistic, không timeintegral/45independentclocks hoặc art threshold. Muzzle residual max0,214883µm, chỉ origin, chưa hướng ngắm/VFX approval.

## Reproduction và provenance

[Worker](worker/README.md) frozen28files/1.262.628bytes; code/static/pins/provenance/history/commands/compactreports tách khỏi [asset packet](../../../05-Assets/prototype-3d/review/kai-unit-k/shoot-zero-tangent-candidate/manifest.json)5files. Source DCC/GLB không bị ghi đè. Cả local caches/config/transients đều ngoài repo và HOME, không provider/network/dependency install. Full180pointstreams và46MBcanonical snapshots chỉ nằm ngoài repo, không vendor.

Readonly CLI trên **cùng frozen candidate**:

```
PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO SAME_CANDIDATE NEW_RESULTS NEW_TRANSIENT
```

Node24.22.3/Three0.170.0, Blender4.3.2/importer4.3.47 (embeddedPython3.13.5), orchestratorPython3.12.14. Output mới/absent/disjoint/nonsymlink/outside repo+package;180s/subprocess,420s/command. Failure trả NEEDS_WORK/nullsummary, không bỏ mẫu hay dùng tolerance sửa kết quả. [Parent reproduction](parent-reproduction.json) đạt: hai subprocessexit0,5stableJSON nguyên byte với Worker, sau khi chuyển cùng candidate byteexact vào repo. Root không tính là independent reviewer thứhai. [Parent reviewer reproduction](parent-reviewer-reproduction.json) đạt:3subprocessexit0 và5stableJSON nguyên byte trên freshparent Worker streams/cùng candidate;0Save thêm. Frozen reviewer stamp ghi trạng thái pending tại lúc bàn giao, receipt này ghi phần root đã hoàn tất.

[Build code pins](worker/build-code-pins.json)/[history](worker/implementation-history.json) phân biệt **3createCLI đều overallnonzero,2memorycopyattempts,1actualSaveAs**, rồi finalreadonlyrun4exit0 trên chính savedbytes. Run1 lỗi import trước mở nguồn; run2 expectedinventory sai thứ tự tên, trước SaveAs; run3 builder/save/freshpersistence đạt rồi measure lỗi thiếu alias `transient`. Một dòng alias readonly được sửa; không tạo/sửa lại candidate. **Final full create+reopen CLI chưa rerun và không được báo PASS.** Build-input JSON gốc chưa archive riêng; reconstruction chỉ cho knownaliasdiff được công bố, không gán checksum đó thành original execution pin chắc chắn. Rebuilt.blendbyteidentity không được hứa.

Snapshot giữ strict các normalization fields đã nêu; historical `Scene.display.shading.wireframe_color_type` rawenum0 đọc emptystring có RNAwarning, không waiver hoặc0warningsclaim. `Render Result` là cache VIEWER rỗng, không authored texture. Shared pinned85 reset/measure/native/reducer và81rawdecoder là Worker reproduction, không independent implementation. Xem review để biết own versus shared coverage.

## Tích hợp và giới hạn

3657oldtrackedfiles gồmplan giữ nguyên ngoài tám rootdocs/canvas paths. Canvas chỉappend2file references:3boards/128assets/202motionnodes; oldnodes/assets/edges/layout/viewport/index/jobs nguyên. Journal3mục/ST83archive nguyên; game/context/start budgets giữ. Game895tests/78files,lint/format/build, originalfiveGLBassetgate,docs0cảnhbáo và nativeOhMyGame project/preview/canvas đạt. Assetgate cũ không nghiệm thu .blend mới; candidate kiểm riêng bằng freshBpy. CI và gameplay/UI playtest mới chưa xác nhận. Rootmanifest/SHA giữ closedinventory cả nestedmanifests/lists, không copy asset binary vào QA.

[Provider](provider-status.json): catalogcurl7/HTTP000; Tripo login/credit/jobs NOT_VERIFIED, không activation/generation/uncertainjobretry/refill/purchase. LocalSaveAs và readonly checks không dùng providercredits.

Chỉ persistence và fixed finite combined two-channel zero-tangent Shoot parity. Chưa fullRNA/fullcurve/C1/generalnonzero/isolatedchannel/historicalimporter cause/contact/aim/PBR/neutral/GLBroundtrip/runtime/performance/human/art/G1 acceptance. Tiếp theo chốt clip mapping/export GLB nháp riêng, kiểm roundtrip/asset contract và hai phòng trước runtime; không mở phần việc đó trong ST86.
