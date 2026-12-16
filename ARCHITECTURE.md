# Kiến trúc hiện tại

Vite đóng gói HUD DOM và Canvas 2D. Vòng vẽ nằm trong src/world.js. Camera giữ các mảng địa hình 256 × 256 quanh vùng nhìn thấy. src/farm.js tính đường trên lưới 8 đơn vị, vẽ vật thể theo phép chiếu chéo và dùng chung tọa độ va chạm với src/world.js. Atlas nhân vật dựng một lần. Máy chủ Node tại api/game.js kiểm tra phiên cookie HttpOnly, băm mật khẩu scrypt với salt riêng và trả về hồ sơ của chính người chơi cùng báo giá thương lái và mã lô cũ của chính trại.

Mọi biến động kinh tế qua server/economy.js. Phiên bản hồ sơ ngăn gửi lại lệnh đã thành công. server/store.js tuần tự hóa nội bộ và ghi có điều kiện theo ETag giữa các phiên bản hàm. Thử lại từ bản đọc mới khi xung đột. Blob riêng cnv/v1/live.json và preview.json nằm ngoài đường dẫn các ứng dụng cũ. Không chia sẻ khóa production với mã preview thiếu tin cậy.

Giới hạn hiện tại là một tài liệu cho cả làng, tối đa 300 hồ sơ, không phải số kết nối đã đo. Tách bộ lưu trữ sang PostgreSQL trước khi tăng tải. Giao dịch cần khóa các hàng hồ sơ và lô, ghi sổ cái cùng giao dịch và kiểm tra tổng tiền đối ứng. Chuyển đếm hạn mức sang kho dùng chung. Dịch vụ WebSocket riêng sẽ nhận hướng đi, xác thực bản đồ và gửi thay đổi theo ô lân cận. Vercel vẫn phục vụ frontend.

## Bản đồ cá nhân

shared/land.js định nghĩa lưới 96 × 96, vật thể, giá mua và phép tìm đường theo chiều rộng từ lối vào. Nông trại mới rộng 24 × 24, mở rộng đồng tâm. Máy chủ tính lại phần đất chiếm chỗ và kiểm tra đường tới từng công trình khi đặt hoặc dời. server/land.js cập nhật nông trại của tài khoản trong cùng giao dịch với ví. Khi thao tác hàng loạt, server/economy.js áp dụng từng bước lên bản sao rồi mới ghi cả lượt nếu mọi bước thành công. Tài khoản cũ dùng bố cục mặc định cho đến lần thay đổi đầu tiên. ID luống tham chiếu trực tiếp vào mảng plots của người chơi để không nhân đôi cây trồng.

src/estate.js dựng bản đồ cá nhân qua cùng camera, nhân vật, vòng vẽ và điều khiển của src/world.js. Chuồng vật nuôi và vườn cây lưu mốc thu hoạch tuyệt đối. Không có vòng lặp sản xuất nền. Hiện trạng sử dụng một tài liệu Blob riêng tư, cần chuyển sang cơ sở dữ liệu giao dịch trước khi tăng quy mô.


Khi đọc tài khoản, API gọi widen để căn giữa bố cục cũ. Lưới 40 × 40 dời 28 ô trên mỗi trục, lưới 64 × 64 dời 16 ô. Giữ nguyên diện tích đã mở, ID vật thể, chỉ số luống, công trình trong kho và mốc sản xuất. Trường land.edge ngăn dời lặp. Lệnh đọc chỉ dựng bản mới trong bộ nhớ, giao dịch ghi tiếp theo mới lưu thay đổi.

Bếp dùng một mẻ theo tài khoản, lưu món, vốn và thời điểm hoàn thành trong cooking. Giao dịch cook trừ nguyên liệu, serve nhập kho khi đủ giờ và eat trừ một phần ăn. Tất cả dùng chung kiểm tra phiên bản với thu hoạch và bán hàng.

shared/seasons.js xác định hạn mức kho, dự báo và miễn trừ theo giờ máy chủ. Máy chủ thử nhập hàng trên bản sao cho cả mẻ, giữ nguyên nguyên liệu và công sức khi hết chỗ. shared/workers.js tính thời lượng lúc bắt đầu từng việc. Ca hết hạn sau đó không làm đổi mốc thu hoạch đã lưu.

server/trade.js tạo sáu đơn dựa vào ID trại và phiên. Máy chủ tính lại giá và đối chiếu phiên bản, mặt hàng, số lượng cùng đơn giá trước khi giao. filled lưu đơn giá đã nhận trong phiên hiện tại để ngăn giao trùng và giữ đúng biên nhận. src/phone.js dùng chung lịch đổi giá với chợ.

## PostgreSQL tùy chọn

Khi CNV_STORAGE là postgres, server/store.js chọn server/postgres.js. Mỗi trại dùng một dòng JSONB riêng. Chỉ đọc hồ sơ phù hợp theo phiên, tên, định danh Google hoặc trại được thăm. Cập nhật đồng thời dùng khóa dòng theo thứ tự cố định, khóa thị trường trước khi thay đổi cung, hoàn lô cũ hay đếm đăng ký. Bản ghi chợ, kho của chủ lô và sổ giao dịch thay đổi cùng giao dịch PostgreSQL. Máy chủ giữ giới hạn 300 trại và không tự chuyển về Blob khi PostgreSQL gặp lỗi.

server/accounts.js xử lý cả đăng nhập truyền thống và Google. server/google.js kiểm tra mã định danh bằng khóa công khai của Google. Chỉ trạng thái đã liên kết được gửi về giao diện. Xem docs/SUPABASE_GOOGLE.md để biết các bước chuyển dữ liệu.
