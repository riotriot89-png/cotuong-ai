# Vân Du
Trải nghiệm ngự kiếm 3D trên WebGL 2. Chạy `npm ci`, `npm test` và `npm run build`. Phục vụ thư mục `dist` bằng HTTPS hoặc localhost. Trang tĩnh, không cần tài khoản hay máy chủ trò chơi.

- Tay trái lái, xòe để tăng tốc, nắm để dừng. Tay phải điều khiển phi kiếm. Mở hướng dẫn bằng nút dấu hỏi.
- Chuột và cảm ứng kéo để lái, thanh trượt chỉnh tốc độ. WASD, phím cách và các phím 1–5 cũng hoạt động.
- MediaPipe Hand Landmarker chạy trên thiết bị sau khi bật camera. Mô hình, WASM và thư viện nằm ở `visuals/hands`. Không thu âm hoặc tải khung hình lên mạng.
- `world.js` quản lý địa hình, nước và bầu trời. `figure.js` tạo nhân vật và chuyển động vải. `swords.js` quản lý 1.200 phi kiếm bằng instancing. `camera.js` và `seals.js` điều khiển hai tay.
- Phiên bản game trước khi chuyển sang trải nghiệm mới có ở commit 25b4d08. Các hướng dẫn liên quan gameplay trong AGENTS.md chỉ áp dụng cho bản lưu đó.
