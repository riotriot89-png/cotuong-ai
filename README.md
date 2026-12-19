# Gửi

Demo tạo quà kỹ thuật số bằng tiếng Việt. Chạy với Node 22.12+ hoặc Node 24.

- `npm ci` cài các thư viện đã khóa phiên bản.
- `npm run dev` chạy Vite trong môi trường phát triển.
- `npm run build` xuất trang tĩnh vào dist.
- `npm run preview` xem thử bản build.

## Trải nghiệm

Nhấn vào hộp quà để xem sinh nhật. Trên trình duyệt có WebGL 2 tăng tốc phần cứng, rê chuột hoặc chạm để đổi góc nhìn. Với thiết bị thiếu WebGL hoặc dùng trình kết xuất phần mềm, giao diện dùng ảnh được dựng từ cùng mô hình. Nhấn Thổi nến hoặc chọn Dùng mic trên HTTPS hay localhost. Mic đo âm lượng trong tối đa 12 giây, không thu tệp và không gửi âm thanh lên máy chủ. Tiếng ồn lớn cũng có thể kích hoạt.

Chọn một trong bốn mẫu để sửa tên và lời chúc. Mẫu sinh nhật có tương tác thổi nến. Ba mẫu minh họa mở thẳng từ hộp quà đến lời nhắn. Bản demo dùng dữ liệu văn bản, chưa hỗ trợ ảnh cá nhân, tài khoản, thanh toán hoặc đồng bộ.

## Chia sẻ

Quà và mẫu yêu thích được lưu bằng localStorage trên trình duyệt hiện tại. Link và QR chứa nội dung trong phần sau dấu #, được mã hóa biểu diễn Base64, không được bảo mật bằng mật khẩu. Người có liên kết có thể đọc nội dung. Xóa bản lưu trên thiết bị không làm mất hiệu lực liên kết. Người nhận cần có quyền truy cập địa chỉ triển khai ứng dụng. Link từ preview Cloud chỉ dành cho chủ tài khoản.

## Mã và tài nguyên

- art.js dựng hình học, chất liệu, ánh sáng và chuyển động bằng Three.js.
- main.js quản lý cửa sổ, trải nghiệm quà, lưu và chia sẻ, hiệu ứng canvas-confetti và QR.
- style.css định nghĩa bố cục đáp ứng và giao diện.
- public/collection.png là bộ bốn ảnh minh họa tạo bằng AI cho demo. gift.png, cake.png và out.png được kết xuất từ các cảnh Three.js.
- Phông chữ từ Fontsource và biểu tượng Lucide được đóng gói nội bộ. Xem public/licenses cho các giấy phép.
