# Vân Du
Trải nghiệm ngự kiếm 3D trên WebGL 2. Chạy `npm ci`, `npm test` và `npm run build`. Phục vụ thư mục `dist` bằng HTTPS hoặc localhost. Trang tĩnh, không cần tài khoản hay máy chủ trò chơi.

- Tay trái lái, xòe để tăng tốc, nắm để dừng. Hạ lòng bàn tay trái xuống dưới tâm vòng tròn để giảm độ cao. Duỗi riêng ngón trỏ phải để dẫn phi kiếm theo tâm sáng. Mở hướng dẫn bằng nút dấu hỏi.
- Chuột và cảm ứng kéo để lái, thanh trượt chỉnh tốc độ. Giữ Lên/Hạ hoặc W/S để đổi độ cao. Nhấn C để đổi góc máy giữa Gần, Xa, Rộng và Toàn cảnh (mặc định). Phím cách dừng hoặc tiếp tục bay.
- Dùng các phím 1–5 để thi triển. Với Ngự Kiếm (3), rê chuột hoặc trượt một ngón để dẫn kiếm, dùng ngón thứ hai để lái.
- MediaPipe Hand Landmarker chạy trên thiết bị sau khi bật camera. Mô hình, WASM và thư viện nằm ở `visuals/hands`. Không thu âm hoặc tải khung hình lên mạng.
- `world.js` quản lý địa hình, nước và bầu trời. `figure.js` tạo nhân vật và chuyển động vải. `swords.js` quản lý 1.200 phi kiếm bằng instancing. `camera.js` và `seals.js` điều khiển hai tay.
- Phiên bản game trước khi chuyển sang trải nghiệm mới có ở commit 25b4d08. Các hướng dẫn liên quan gameplay trong AGENTS.md chỉ áp dụng cho bản lưu đó.
