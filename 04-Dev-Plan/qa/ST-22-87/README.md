# ST-22-87 · Clip mapping and export preflight · DRAFT

**Đã xác minh phần chuẩn bị chỉ đọc:**11clip mapping rows,19proposed RNAoptions,12action fingerprints/reference context của candidate86; hai lượt CLI mới cho5báo cáo trùng byte. **Chưa export GLB, chưa roundtrip hoặc review độc lập.** Candidate/model/art DRAFT,0human/art approvals,G1 mở; nguồn và runtime giữ nguyên.

## Điểm chặn và thay đổi phạm vi

Worker `export_worker87` dừng với lỗi nguyên văn: **“Your workspace is out of credits. Ask your workspace owner to refill in order to continue.”** Thư mục Worker trống, không handoff/code/asset được tạo. [Blocker receipt](review-blocker.json) ghi trạng thái. Không retry/thayagent/refill/purchase; fresh independent reviewer không được khởi chạy để vượt blocker. Root tiếp tục phần độc lập bằng CLI local và tự review; không gọi đó là independent OWR approval.

Môi trường local vẫn chạy và công cụ Blender sẵn có. [Provider status](provider-status.json): catalogcurl7/HTTP000; Tripo login/credit/jobs NOT_VERIFIED. Đây là điểm chặn khác với workspace-agent credits. Không có provider generation/uncertain-job retry, không phát sinh mua gói.

## Mapping đã kiểm

[Clip map](preflight/clip-map.json) lấy đủ11clip names từ sourceGLB đã ghim, rồi đối chiếu với12actions trong candidate86 SHA8dc90067… . Shoot dùng action đã chỉnh handles và đã kiểm ở86; `Shoot_Unit-K Rig` gốc được giữ nguyên và không chọn trong đề xuất. Các row khác mô tả mapping fullbundle tương lai, chưa áp dụng.

| Clip | Candidate action | Phạm vi |
| --- | --- | --- |
| Pose_Check | `Pose_Check_Unit-K Rig` | Future full bundle |
| Run | `Run_Unit-K Rig` | Future full bundle |
| Jump | `Jump_Unit-K Rig` | Future full bundle |
| Dash | `Dash_Unit-K Rig` | Future full bundle |
| DashToIdle | `DashToIdle_Unit-K Rig` | Future full bundle |
| Idle | `Idle_Unit-K Rig` | Future full bundle |
| DashToFall | `DashToFall_Unit-K Rig` | Future full bundle |
| AirLand | `AirLand_Unit-K Rig` | Future full bundle |
| Shoot | `Unit-K.Shoot.ZeroTangent.DRAFT` | Shoot-only proposal |
| Fall | `Fall_Unit-K Rig` | Future full bundle |
| Land | `Land_Unit-K Rig` | Future full bundle |

Profile đầu tiên được đề xuất chỉ có Shoot; không đáp ứng full runtime Kai bundle. Action mới hiện **chưa assigned**: fakeuser=true/rawusers1/zero object-action refs/NLA-strip refs. Future ACTIVE_ACTIONS export cần bind action vào rig trong bộ nhớ và khôi phục context; công cụ này không làm việc đó.

## Những gì preflight xác minh

[Portable CLI](preflight/README.md):

```
PYTHONDONTWRITEBYTECODE=1 python3 PACKAGE/run.py REPO NEW_EXTERNAL_RESULTS NEW_EXTERNAL_TRANSIENT
```

Một Blender inspection process180s/orchestration240s, output mới/absent/disjoint/nonsymlink/outside repo+package, cache/config riêng ngoài HOME. Node/Three không được nâng phiên bản. Blender4.3.2/addon4.3.47, embeddedPython3.13.5 và orchestratorPython3.12.14 được ghi riêng.

- SourceGLB header/hash/11animation names và đầy đủ maprows đúng; candidate/all12action fingerprints exact86. Reference frame0/subframe0/24fps/noactiveaction/11mutedNLA/13identityposebases giữ; chỉ đọc property, không evaluate pose hoặc mesh.
- [Proposed settings](preflight/proposed-settings.json) có19property/type/enum được kiểm với104RNAproperties thực tế. ACTIVE_ACTIONS và mergednameShoot được hỗ trợ; cả hai vẫn chưa áp dụng. `export_format` dùng dynamic callback của addon, không nhầm empty RNA enum/default0 thành thiếu GLB. Dynamic default chưa instantiate được ghi rõ.
- [Static code findings](static-findings.json) ghim source/line anchors cho active/NLA modes, merged name, sampling/range và CUBICSPLINE branch. Đây là kiểm code/capability, chưa chứng minh interpolation hoặc parity của output tương lai. Vertex correspondence và actual sampling/axes/material/socket behavior vẫn là quyết định cần review trước export.
- AST boundary kiểm script không có export/save/action/frame/selection mutation calls; all3751oldtrackedfiles và candidate/source hashes giữ trước/sau. Action-property serializer từ86 là code dùng chung được công bố; không independent implementation.
- [Reproduction](parent-reproduction.json): hai fresh processes đều exit0, source/RNA/report/pins/preservation JSON nguyên byte. Root self-review/reproduction không là reviewer độc lập. Actual commands/log paths tách khỏi5stable reports.

[Implementation history](implementation-history.json) ghi hai giả định harness sửa trướcfreeze: StringProperty không có is_array, và export_format có dynamic enum. Run lỗi giữ NEEDS_WORK/không source mutation; finalreadonly2/3 PASS. Không lần nào export, SaveAs, assign/copy/rename action, frame_set, chọn object hoặc tạo custom geometry attribute. Không có model/render/media mới trong QA.

## Kiểm tích hợp và việc tiếp theo

Game895tests/78files,lint/format/build,originalfiveGLBassetgate,docs0cảnhbáo và nativeOhMyGameproject/preview/canvas đều đạt. Đây là regression/localintegration validation, không mới export acceptance/CI/playtest/independentreview. [Root self-review](self-review.md) ghi phạm vi và giới hạn. Canvas chỉappend1QAfilenode:3boards/128assets/203motionnodes; oldnodes/assets/jobs/index/edges/layout/viewport nguyên. Journal3mục/ST84archive nguyên, context/start budgets giữ. [Manifest](manifest.json)/SHA256SUMS đóng gói evidence; preflight có closed inventory riêng.

Chỉ phần read-only preparation đạt. Independent method/artifact review **NOT_VERIFIED**, GLB export/posed sampling/roundtrip **NOT_RUN**, fullKaiassetcontract/hai phòng/runtime/art/human/G1 chưa nghiệm thu. ST86 frozen artifact vẫn được kiểm như lịch sử; finalfullcreateCLI86 vẫnNOT_VERIFIED, không được rerun ở87.

Tiếp theo review độc lập mapping/options/correspondence rồi commit một pre-execution plan cho một Shoot GLB nháp riêng; đo roundtrip và tiếp tục full asset/two-room gates trước runtime. Không gửi lại job Tripo đang chưa rõ trạng thái hoặc mua/refill.
