# Vạn Kiếm
Trình diễn 1.200 phi kiếm 3D trên nền đen, chạy bằng WebGL 2 và Three.js. Chạy `npm ci`, `npm test` và `npm run build`. Có thể phục vụ `dist` qua localhost hoặc HTTPS để dùng cảm ứng, chuột và camera trên thiết bị. Ghép camera điện thoại cần thêm hàm Vercel `api/pair.js` cùng miền.

- Kéo để dẫn kiếm hoặc chọn một trong năm chiêu bằng phím 1–5. Nhấn H để ẩn/hiện giao diện, phím cách để tạm dừng khi đang tương tác với cảnh.
- Bật camera để dùng tay phải kết ấn và ngón trỏ phải dẫn kiếm. Tay trái điều chỉnh độ nghiêng và tốc độ. Chọn Đảo tay để đổi vai trò.
- Trên máy tính chọn Điện thoại, quét QR trong 2 phút và kiểm tra mã trên hai màn hình. Trên điện thoại, mở bằng Safari hoặc Chrome, chọn ống kính và nhấn Phát camera. Giữ trang điện thoại mở. Bấm Dừng phát hoặc Tắt camera để ngắt. Khuyến nghị cùng Wi-Fi có hỗ trợ kết nối trực tiếp giữa các thiết bị.
- Video truyền qua WebRTC, không có âm thanh, không ghi hình. Dùng Google STUN để tìm đường kết nối. Không có máy chủ TURN nên một số mạng sẽ không kết nối được. Máy chủ chỉ trao đổi mô tả phiên mã hóa AES-GCM với thời hạn 120 giây qua Vercel Runtime Cache. Ảnh camera được MediaPipe xử lý ở máy hiển thị.
- `swords.js` dựng kiếm, pháp trận, hạt sáng và quỹ đạo. `camera.js` cùng `seals.js` nhận diện tay. `phone.js` ghép đôi và điều khiển luồng camera. Mô hình, WASM và thư viện nhận diện trong `visuals/hands`.
- Bản phi hành có nhân vật ở commit e577959. Hướng dẫn gameplay trong AGENTS.md chỉ áp dụng cho bản game cũ ở commit 25b4d08.
