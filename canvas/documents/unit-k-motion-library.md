# Unit-K · thư viện chuyển động phục hồi · chờ review

Model trên board là bản nháp ghép **tám clip nguồn đã có**, dùng mesh rig-v1. Không có model hoặc motion Tripo mới. Mở model để chọn Pose_Check, Run, Jump, Dash, DashToIdle, Idle, DashToFall hoặc AirLand.

Rig 13 joints/inverse-bind được đối chiếu trước khi ghép; sampler/keyframe giữ nguyên. Tự kiểm bằng GLTFLoader qua 454 mẫu và 16 mẫu WebGL đã đạt. **Reviewer độc lập chưa hoàn tất**, nên gói vẫn mang nhãn DRAFT.

Chưa có đúng ba clip Fall, Land, Shoot mà game yêu cầu. Không đổi tên DashToFall/AirLand để coi là đã đáp ứng. Loop, feet, blend và điều khiển gameplay còn chờ duyệt. Muzzle giữ +Y cục bộ của rig nguồn; khi có rig Tripo cần đo lại.

[Nguồn, checksum và lệnh tái lập](../../05-Assets/prototype-3d/review/kai-unit-k/motion-library-draft/README.md) · [Kết quả tự kiểm và bước tiếp](../../04-Dev-Plan/qa/ST-22-46/README.md).
