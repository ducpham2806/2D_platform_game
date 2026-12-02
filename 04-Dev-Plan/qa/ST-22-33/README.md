# ST-22-33 · Cổng kiểm hợp đồng GLB

## Cách chạy

Trong `game/`, không cần build, Blender hoặc cài gói mới:

```sh
npm run assets-test
npm run assets-check -- --out .prototype3d-playtests/assets/report.json
```

CLI cũng chạy bằng `node /duong-dan-repo/game/scripts/asset-check.mjs` từ cwd bất kỳ; đường dẫn manifest/asset được tính theo vị trí script. `--out` tính theo cwd người gọi; stdout luôn có JSON, lỗi trả mã khác 0. CI chạy test và gate trước build, giữ báo cáo artifact.

## Kiểm trên nguồn hiện hành

Nền main77c681a, nguồn không đổi GLB/Blender. Worker và Orchestrator: **17/17 test, 5/5 asset PASS**. [Báo cáo Worker](asset-report.json), [báo cáo Orchestrator](root-asset-report.json), [test](worker-node-tests.txt), [hash script](worker-script-hashes.sha256), [hash model](model-hashes.sha256).

| Asset | Byte | Tam giác | Primitive | Kết quả |
| --- | ---: | ---: | ---: | --- |
| kai | 327,412 | 2,020 | 47 | PASS |
| terrain-kit | 62,584 | 704 | 16 | PASS |
| thorna | 109,636 | 1,668 | 17 | PASS |
| verdant-kit | 26,560 | 360 | 14 | PASS |
| verdant-scenery | 554,968 | 8,396 | 131 | PASS |

Gate kiểm cấu trúc GLB2 nhúng, bounds/index/float trong phạm vi định dạng hiện dùng, đối chiếu số liệu/hash và clip; kiểm named part trong scene đang được nạp, module có hình học, material thực sự được gắn và pivot đúng cha. Hợp đồng Kai gồm socket Muzzle, bảy clip và số joint11; hai kit có Floor/Platform/Edge/Wall; scenery có27 module cùng các pivot/material động. Test có các ca lỗi rút ngắn file, thiếu tên/clip/module, material không dùng, node rời scene, sai cha, chu trình, checksum/số liệu sai và đường dẫn thoát repo.

## Giới hạn

Đây là cổng hợp đồng nội bộ cho GLB hiện dùng, không phải Khronos glTF Validator. Không chứng minh topology/manifold, deformation/pose, hướng trục nhìn trong game, chất lượng hình ảnh, hiệu năng hoặc G1. Không tự sửa asset/manifest để cho test đạt. Kai giáp sáng hiện tại vẫn **chưa được duyệt tạo hình**; `art_direction_accepted: false` được giữ nguyên. Source/license chỉ kiểm có bản ghi và file nguồn, không suy ra quyền phân phối mới.

## Review

**Reviewed by:** studio_reviewer — PASS: 5/5 GLB, 17/17 Node test và 12 fixture độc lập trên bản sao GLB thực (đã cập nhật checksum/byte của fixture để lỗi cấu trúc không bị checksum che mất). [Gate](reviewer-asset-report.json), [test](reviewer-node-tests.txt), [ca âm tính](reviewer-negative-report.json), [stamp nguồn](reviewer-stamp.json), [hash bằng chứng](reviewer-evidence-SHA256SUMS.txt). Chạy lại ca độc lập bằng `node 04-Dev-Plan/qa/ST-22-33/reviewer-negative-fixtures.mjs` từ repo; không sửa GLB sản phẩm.
