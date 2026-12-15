# Kiến trúc hiện tại

Vite đóng gói HUD DOM và Canvas 2D. Vòng vẽ nằm trong src/world.js. Camera giữ các mảng địa hình 256 × 256 quanh vùng nhìn thấy. src/farm.js tính đường trên lưới 8 đơn vị, vẽ vật thể theo phép chiếu chéo và dùng chung tọa độ va chạm với src/world.js. Atlas nhân vật dựng một lần. Máy chủ Node tại api/game.js kiểm tra phiên cookie HttpOnly, băm mật khẩu scrypt với salt riêng và trả về hồ sơ của chính người chơi cùng sổ lệnh công khai.

Mọi biến động kinh tế qua server/economy.js. Phiên bản hồ sơ ngăn gửi lại lệnh đã thành công. server/store.js tuần tự hóa nội bộ và ghi có điều kiện theo ETag giữa các phiên bản hàm. Thử lại từ bản đọc mới khi xung đột. Blob riêng cnv/v1/live.json và preview.json nằm ngoài đường dẫn các ứng dụng cũ. Không chia sẻ khóa production với mã preview thiếu tin cậy.

Giới hạn hiện tại là một tài liệu cho cả làng, tối đa 300 hồ sơ, không phải số kết nối đã đo. Tách bộ lưu trữ sang PostgreSQL trước khi tăng tải. Giao dịch cần khóa các hàng hồ sơ và lô, ghi sổ cái cùng giao dịch và kiểm tra tổng tiền đối ứng. Chuyển đếm hạn mức sang kho dùng chung. Dịch vụ WebSocket riêng sẽ nhận hướng đi, xác thực bản đồ và gửi thay đổi theo ô lân cận. Vercel vẫn phục vụ frontend.

## Bản đồ cá nhân

shared/land.js định nghĩa lưới 64 × 64, vật thể, giá mua và phép tìm đường theo chiều rộng từ lối vào. Nông trại mới rộng 24 × 24, mở rộng đồng tâm. Máy chủ tính lại phần đất chiếm chỗ và kiểm tra đường tới từng công trình khi đặt hoặc dời. server/land.js cập nhật nông trại của tài khoản trong cùng giao dịch với ví. Khi thao tác hàng loạt, server/economy.js áp dụng từng bước lên bản sao rồi mới ghi cả lượt nếu mọi bước thành công. Tài khoản cũ dùng bố cục mặc định cho đến lần thay đổi đầu tiên. ID luống tham chiếu trực tiếp vào mảng plots của người chơi để không nhân đôi cây trồng.

src/estate.js dựng bản đồ cá nhân qua cùng camera, nhân vật, vòng vẽ và điều khiển của src/world.js. Chuồng vật nuôi và vườn cây lưu mốc thu hoạch tuyệt đối. Không có vòng lặp sản xuất nền. Hiện trạng sử dụng một tài liệu Blob riêng tư, cần chuyển sang cơ sở dữ liệu giao dịch trước khi tăng quy mô.


Khi đọc tài khoản có lưới 40 × 40, API gọi widen để dời cả bố cục thêm 12 ô theo hai trục và tăng mỗi chiều đất mở thêm 8 ô. ID vật thể, chỉ số luống, công trình trong kho và mốc sản xuất được giữ nguyên. Trường land.edge ngăn dời lặp. Lệnh đọc trạng thái chỉ dựng bản mới trong bộ nhớ, giao dịch ghi tiếp theo mới lưu thay đổi. Nhà vịt, chuồng thỏ và thùng ong được đặt trên dải đất tặng nếu còn chỗ trong giới hạn 400 vật thể.

Bếp dùng một mẻ theo tài khoản, lưu món, vốn và thời điểm hoàn thành trong cooking. Giao dịch cook trừ nguyên liệu, serve nhập kho khi đủ giờ và eat trừ một phần ăn. Tất cả dùng chung kiểm tra phiên bản với thu hoạch và bán hàng.
