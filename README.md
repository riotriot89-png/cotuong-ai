# Vạn Kiếm
Trình diễn 1.200 phi kiếm 3D trên nền đen, chạy bằng WebGL 2 và Three.js. Chạy `npm ci`, `npm test` và `npm run build`. Dùng `npm run test:motion` trên Node 22.7+ để dựng lại và kiểm tra chuyển động của cả mười chiêu. Có thể phục vụ `dist` qua localhost hoặc HTTPS để dùng cảm ứng, chuột và camera trên thiết bị. Ghép camera điện thoại cần thêm hàm Vercel `api/pair.js` cùng miền.

- Khi chờ lệnh, 1.000 thanh kiếm xanh ngọc bay chậm theo các hướng riêng. 200 thanh còn lại chia thành 40 nhóm nhỏ, lượn theo nhau ở nhiều độ sâu. Kiếm tự vòng lại gần mép màn hình. Kéo một ngón để dẫn kiếm, hai ngón để điều khiển Song Chỉ. Bấm phím 1–9 và 0 để thử mười chiêu.
- Kiếm Trận mất khoảng 3,1 giây để khép đủ mười vòng ở tốc độ 1×. Chọn 0,5× để xem kiếm xếp chậm trong khoảng 6,2 giây. Với Ngự Kiếm và Song Chỉ, nhóm dẫn đầu bám tay trong chưa tới 1 giây, các nhóm sau lần lượt nhập trận. Kiếm tự tản sau khi thả thế tay khoảng 1,2 giây, ngừng kéo 1,8 giây hoặc xem thử bằng nút 9 giây. Nếu hết thời gian khi kiếm vẫn đang bay vào, đội hình sẽ hoàn tất và giữ thêm khoảng 0,45 giây ở tốc độ 1× trước khi tản. Nhấn Esc hoặc chạm lại chiêu đang dùng để tản kiếm ngay. Dùng C hoặc nút góc nhìn để chuyển Gần / Xa (mặc định) / Toàn cảnh. Nhấn H để ẩn/hiện giao diện, phím cách để tạm dừng khi đang tương tác với cảnh.
- Bật camera để dùng tay phải kết ấn và ngón trỏ phải dẫn kiếm. Tay trái điều chỉnh độ nghiêng và tốc độ. Chọn Đảo tay để đổi vai trò.
- Trên máy tính chọn Điện thoại, quét QR trong 2 phút và kiểm tra mã trên hai màn hình. Trên điện thoại, mở bằng Safari hoặc Chrome, chọn ống kính và nhấn Phát camera. Giữ trang điện thoại mở. Bấm Dừng phát hoặc Tắt camera để ngắt. Khuyến nghị cùng Wi-Fi có hỗ trợ kết nối trực tiếp giữa các thiết bị.
- Video truyền qua WebRTC, không có âm thanh, không ghi hình. Dùng Google STUN để tìm đường kết nối. Không có máy chủ TURN nên một số mạng sẽ không kết nối được. Máy chủ chỉ trao đổi mô tả phiên mã hóa AES-GCM với thời hạn 120 giây qua Vercel Runtime Cache. MediaPipe nhận diện ngay trên thiết bị mở camera. Điện thoại chỉ truyền khung hình đã lọc và vị trí các khớp tay, không truyền video gốc.
- Chỉ tay mặc định dùng vùng che ước lượng theo lòng bàn tay và từng ngón, nên vẫn có thể lộ viền nền. Nền mờ giữ khung cảnh đã làm nhòe. Với Nét tay, mọi điểm ảnh thật đều được thay bằng nét vẽ trên nền đen. Chọn chế độ ngay trên thiết bị dùng làm camera.
- Tự tăng sáng khi thiếu sáng. Trong phòng tối, dùng nút Bật đèn màn hình trên điện thoại ghép đôi, hoặc bổ sung đèn thật để thấy rõ tay.
- `swords.js` dựng kiếm, pháp trận, hạt sáng và quỹ đạo. `vision.js`, `camera.js` và `seals.js` nhận diện tay. `phone.js` ghép đôi và điều khiển luồng camera. Mô hình, WASM và thư viện nhận diện trong `visuals/hands`.
- Bản phi hành có nhân vật ở commit e577959. Hướng dẫn gameplay trong AGENTS.md chỉ áp dụng cho bản game cũ ở commit 25b4d08.

## Mười thế tay

| Phím | Chiêu | Cử chỉ |
| --- | --- | --- |
| 1 | Triệu Kiếm | Duỗi ngón trỏ và giữa |
| 2 | Kiếm Trận | Xòe bàn tay |
| 3 | Ngự Kiếm | Chỉ ngón trỏ và di chuyển |
| 4 | Quy Nhất | Nắm tay |
| 5 | Thiên Môn | Đưa hai tay lại gần, cùng duỗi trỏ và giữa |
| 6 | Tam Tài | Duỗi trỏ, giữa và áp út |
| 7 | Song Long | Duỗi trỏ và út |
| 8 | Kết Giới | Chạm đầu ngón cái vào ngón trỏ, duỗi ba ngón còn lại |
| 9 | Kiếm Vũ | Giơ ngón cái lên, khép các ngón khác |
| 0 | Song Chỉ | Chỉ hai ngón trỏ và di chuyển từng tay độc lập |
