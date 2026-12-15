# Kiến trúc hiện tại

Vite đóng gói HUD DOM và Canvas 2D. Vòng vẽ nằm trong src/world.js. Camera giữ các mảng địa hình 256 × 256 quanh vùng nhìn thấy. src/farm.js tính đường trên lưới 8 đơn vị, vẽ vật thể theo phép chiếu chéo và dùng chung tọa độ va chạm với src/world.js. Atlas nhân vật dựng một lần. Máy chủ Node tại api/game.js kiểm tra phiên cookie HttpOnly, băm mật khẩu scrypt với salt riêng và trả về hồ sơ của chính người chơi cùng sổ lệnh công khai.

Mọi biến động kinh tế qua server/economy.js. Phiên bản hồ sơ ngăn gửi lại lệnh đã thành công. server/store.js tuần tự hóa nội bộ và ghi có điều kiện theo ETag giữa các phiên bản hàm. Thử lại từ bản đọc mới khi xung đột. Blob riêng cnv/v1/live.json và preview.json nằm ngoài đường dẫn các ứng dụng cũ. Không chia sẻ khóa production với mã preview thiếu tin cậy.

Giới hạn hiện tại là một tài liệu cho cả làng, tối đa 300 hồ sơ, không phải số kết nối đã đo. Tách bộ lưu trữ sang PostgreSQL trước khi tăng tải. Giao dịch cần khóa các hàng hồ sơ và lô, ghi sổ cái cùng giao dịch và kiểm tra tổng tiền đối ứng. Chuyển đếm hạn mức sang kho dùng chung. Dịch vụ WebSocket riêng sẽ nhận hướng đi, xác thực bản đồ và gửi thay đổi theo ô lân cận. Vercel vẫn phục vụ frontend.
