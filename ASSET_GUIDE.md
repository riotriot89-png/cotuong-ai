# Đồ họa nông trại

Bản đồ không dùng ảnh nền phẳng. src/farm.js dựng địa hình từng ô 256 × 256, đường đá, bờ sông, cầu tàu, hàng rào, đất, luống lúa và công cụ. Hình chiếu của (x,y) là (0,86 × (x − y), 0,5 × (x + y)). Điểm neo của vật thể ở chân. Cập nhật cả vật cản và kiểm thử đường đi khi dời công trình.

Ảnh rời trong public/ được tạo riêng cho dự án bằng công cụ tạo ảnh, đóng gói WebP có kênh trong suốt. Nhà, quầy chợ, xưởng, dừa, xoài và ghe nằm ở bộ thứ nhất. Bò, heo, gà, bắp, cà chua và máng ăn thuộc bộ thứ hai. Lúa vẽ bằng Canvas gồm lá, bông và hạt, bộ nhớ đệm tối đa 25 cấp sinh trưởng. Nhân vật có 4 màu áo và 10 khung mỗi hàng. Biểu tượng HUD gồm nét vẽ riêng và Lucide. Chữ Be Vietnam Pro qua Fontsource.

Các ảnh coop, barn, sty, flowers và well là vật thể WebP riêng tạo cho bản đồ cá nhân. src/estate.js vẽ nền, đường, sóng nước, cá, hàng rào và các lớp vật nuôi theo vị trí công trình. Mỗi ô đất dài 72 đơn vị trong hệ tọa độ bản đồ. Thay kích thước chiếm chỗ phải kiểm tra bố cục đã lưu.

Bộ tranh chợ quê gồm chân dung f, m, sau, bay, dao, quầy vendor, cart, duck, scarecrow, straw, sunflower và basket. Thư mục public/goods chứa biểu tượng từng loại hàng, giống và Xu. Các tranh được tạo riêng bằng công cụ tạo ảnh và đóng gói WebP trong suốt. src/characters.js phối màu áo, gắn hoa hoặc nơ theo hướng và nhịp bước của khung hình. src/world.js vẽ giỏ khi mang nông sản, số lượng vừa thu và bướm. Đồ trang trí tự ẩn khi xây dựng hoặc khi ô đã có công trình.


Bộ mở rộng dùng ba bảng tranh vẽ riêng 4 × 4 đóng gói thành WebP trong suốt. public/hud chứa biểu tượng thao tác, public/goods chứa sản phẩm, public ở cấp gốc chứa cây nguyên luống, con vật, chuồng và bếp. Tên drake dành riêng cho vịt trong nhà vịt. Các nút chỉ hiện hình vẫn có tên truy cập và gợi ý khi rê chuột. Nền cỏ riêng tái sử dụng 16 ô kết cấu, làng dùng ô giảm độ phân giải khi thu xa.

Bộ tranh nông trại mới gồm 16 vật trang trí và cây cảnh, nhà, kho, cầu ao, 10 loại thủy sản ở public/goods và biểu tượng thời tiết, điện thoại ở public/hud. Ảnh WebP trong suốt được tách từ các bảng tranh tạo riêng. public/staff ghép từng cặp face và walk theo chỉ số trong shared/workers.js. Giữ thứ tự này khi thêm người làm để bảo toàn ca đang thuê. Kích thước nền và kích thước hình của từng vật trang trí nằm trong shared/orchard.js.
