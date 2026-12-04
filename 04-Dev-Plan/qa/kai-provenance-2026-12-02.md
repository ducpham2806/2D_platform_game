# Tìm nguồn Kai · 02/12/2026

## Bổ sung 03/12/2026

GitHub main `953ec98` chứa gói bàn giao Kai / Unit-K từ `24592fa`. [Concept 1536 × 1024](https://github.com/ducpham2806/2D_platform_game/blob/953ec98bafef82ec091e3401f871c9e769a226f4/05-Assets/prototype-3d/review/kai-unit-k/concept/Kai-Unit-K-concept-review.png) có toàn thân trước/sau, cận mũ và pháo tay. [Ảnh đối chiếu mesh v1](https://github.com/ducpham2806/2D_platform_game/blob/953ec98bafef82ec091e3401f871c9e769a226f4/05-Assets/prototype-3d/review/kai-unit-k/concept/Kai-Unit-K-v1-doi-chieu.jpg) cho thấy bản dựng trước/sau. Hai ảnh khớp SHA-256 trong gói. [Hồ sơ nguồn](https://github.com/ducpham2806/2D_platform_game/blob/953ec98bafef82ec091e3401f871c9e769a226f4/05-Assets/prototype-3d/review/kai-unit-k/README.md) ghi thêm Blender/GLB model, rig và từng hoạt ảnh riêng.

Mẫu Unit-K có giáp trắng sứ/xanh dầu và kính cyan. Tờ concept navy của mẫu đích ST-22-31 vẫn chưa có trong các nguồn đã rà. Sprite và prompt ở bảng lịch sử bên dưới dùng để đối chiếu nhận diện navy. Kai runtime tại `953ec98` còn cùng blob `6a585e5…` như `49c4385`. Số lượng GLB và nhánh ghi ở bảng dưới mô tả đợt rà ngày 02/12, trước khi gói Unit-K được nhập.

## Mục tiêu được chủ dự án sửa lại

“model KAI đúng nhất, thân gọn, giáp xanh”. Bản cải tiến từ model giáp sáng do Worker vừa dựng đã bị loại trước khi commit. Các file Kai runtime hiện vẫn là bản prototype cũ của main; chưa khôi phục được model đúng.

## Kết quả có bằng chứng

| Nơi kiểm | Kết quả |
| --- | --- |
| Worktree được mount trong Cloud | Một checkout game tại `/workspace/work/2D_platform_game`; không có worktree game khác trong `/workspace` và các thư mục tạm đã rà |
| Remote GitHub game | 12 nhánh nguồn ngoài main; đã tải cả 15 đầu PR và kiểm đường dẫn/model trong toàn bộ lịch sử có thể truy cập |
| Kai GLB lịch sử | Chỉ hai blob: `abab6fd9eb9537c7caffa88f980fce95484192ee` (bản đầu 23/11) và `6a585e5954d99fa52217b4363108a0588175031f` (sửa chạy 23/11); đều dùng giáp Ceramic sáng |
| Kai Blender | Một blob đã commit: `a0dee54ea9750a493aef9db97daeed3e4d943ee8` |
| Bản tập Verdant | Kai SHA-256 `8696927f5364735513196b9fa1acff5de71bc731d720fb47ad895d5db768ec12`, trùng bản main cũ |
| Nguồn tạo hình cũ | [Prompt Kai trong lịch sử](https://github.com/ducpham2806/2D_platform_game/blob/7254af45e45d56b149e1a27d2b5826fedbea124c/05-Assets/02-Prompt-asset.md#L30) mô tả lean android, navy/cyan, vai trái bất đối xứng, pháo tay phải và khăn ngắn; sprite/portrait 2D trong PR #9 cùng hướng này |

Ngoài các model GLB, Worker còn rà 1.298 blob mã lịch sử và các model dựng trực tiếp bằng Three.js/Blender; không thấy model procedural thân gọn/giáp navy tương ứng. Mẫu 2.5D lịch sử cũng dùng giáp sáng.

## Giới hạn

Các kết quả trên không chứng minh model đúng không tồn tại trên máy chủ dự án. Worktree cục bộ chưa đồng bộ không thể tìm bằng clone GitHub trong Cloud. Đã hỏi đường dẫn worktree/tên nhánh/repo nguồn; chưa nhận được nguồn model đúng tại thời điểm ghi báo cáo. Không đổi model theo phỏng đoán, không chuyển kết quả kiểm kỹ thuật của bản bị từ chối thành nghiệm thu tạo hình.
