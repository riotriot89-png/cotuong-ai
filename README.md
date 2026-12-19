# Mơ Atelier

Phòng thử đồ 3D và quán cà phê chạy trên trình duyệt. Dùng Node 22 trở lên.

- `npm ci` cài thư viện đúng phiên bản.
- `npm run dev` khởi động Vite.
- `npm run build` chuẩn bị tài nguyên và tạo bản tĩnh trong `dist`.

Ứng dụng dùng WebGL 2, Web Workers và localStorage. Các bộ đã lưu thuộc từng trình duyệt. Quán là cảnh chơi đơn với 25 bàn và 100 vị trí ghế. Trình phát YouTube cần quyền nhúng của chủ video. Trang không nhận liên kết iframe tùy ý.

## Nguồn

- Three.js và Ara 3D Gen của Joshua Olatunde theo giấy phép MIT.
- Mesh, rig, tóc và trang phục trong ara3d-data 1.3.1 có nguồn từ MakeHuman và các gói cộng đồng CC0. Xem /figure/LICENSE.txt sau khi build để biết danh sách tác giả.
- The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- Biểu tượng Lucide và các phông chữ Playfair Display, Be Vietnam Pro được đóng gói nội bộ.
- Ảnh xem trước được dựng từ nhân vật 3D. Mỗi tệp trong catalog chứa tập ảnh WebP mã hóa base64. prepare.mjs giải gói khi build.

## Cấu trúc

- fashion.js chứa mẫu trang phục, quy tắc phối đồ và vật liệu.
- atelier.js dựng phòng thử và sàn diễn. pose.js điều chỉnh tư thế theo khớp xương.
- main.js quản lý ánh sáng, camera và hoạt ảnh. ui.js quản lý lựa chọn và lưu trang phục.
- cafe.js dựng quán, xử lý di chuyển, ghế và trình phát YouTube.
