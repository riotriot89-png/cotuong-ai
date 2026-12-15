# Đồ họa nông trại

Bản đồ không dùng ảnh nền phẳng. src/farm.js dựng địa hình từng ô 256 × 256, đường đá, bờ sông, cầu tàu, hàng rào, đất, luống lúa và công cụ. Hình chiếu của (x,y) là (0,86 × (x − y), 0,5 × (x + y)). Điểm neo của vật thể ở chân. Cập nhật cả vật cản và kiểm thử đường đi khi dời công trình.

Ảnh rời trong public/ được tạo riêng cho dự án bằng công cụ tạo ảnh, đóng gói WebP có kênh trong suốt. Nhà, quầy chợ, xưởng, dừa, xoài và ghe nằm ở bộ thứ nhất. Bò, heo, gà, bắp, cà chua và máng ăn thuộc bộ thứ hai. Lúa vẽ bằng Canvas gồm lá, bông và hạt, bộ nhớ đệm tối đa 25 cấp sinh trưởng. Nhân vật có 4 màu áo và 10 khung mỗi hàng. Biểu tượng HUD gồm nét vẽ riêng và Lucide. Chữ Be Vietnam Pro qua Fontsource.

Các ảnh coop, barn, sty, flowers và well là vật thể WebP riêng tạo cho bản đồ cá nhân. src/estate.js vẽ nền, đường, sóng nước, cá, hàng rào và các lớp vật nuôi theo vị trí công trình. Mỗi ô đất dài 72 đơn vị trong hệ tọa độ bản đồ. Thay kích thước chiếm chỗ phải kiểm tra bố cục đã lưu.
