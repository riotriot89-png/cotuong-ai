# Cơ Nghiệp Việt Online

Từ hai bàn tay trắng, xây dựng cả một cơ nghiệp.

Chạy Node 24, npm ci, npm test, npm run build và npm run dev. Máy phát triển lưu riêng trong .local.json. Không đưa tệp này vào Git. Bản Vercel cần BLOB_READ_WRITE_TOKEN của kho riêng tư. Không dùng vite preview để thử API.

Chọn tên ở góc trái để tạo tài khoản. Nhấp địa điểm hoặc dùng WASD, phím mũi tên, E, B, M, P. Màn hình cảm ứng có cần ảo, nút đi tới và thu phóng hai ngón.

Đọc DEVELOPMENT_PROGRESS.md trước khi phát triển tiếp. Bản trước được giữ ở backup/van-kiem-a429141.

## Giao diện C

Trên điện thoại, xoay ngang để chơi. Nếu vẫn thấy thông báo, hãy mở khóa xoay màn hình. Khi màn hình cảm ứng dọc rộng tối đa 700 px CSS, game chặn điều khiển và dừng vẽ. Xoay ngang để trở lại menu đang mở. Đồng hồ sản xuất trên máy chủ vẫn chạy. Máy tính dùng chuột và máy tính bảng có màn hình rộng vẫn hỗ trợ chiều dọc.

## Nông trại riêng

Đăng nhập để tới nông trại. Dùng **Về làng** để đến chợ và bến đò. Nút **Nông trại** đưa bạn trở lại. Nếu vào từ một địa điểm trong làng, trò chơi giữ ngữ cảnh đó. Làng chỉ có chợ quê, chợ người chơi và bến giao hàng. Mọi luống, kể cả sáu luống cũ, đều thuộc nông trại riêng. Mở Bản đồ để về nhà, chăm vật nuôi hoặc câu cá. Chạm ảnh đại diện để đổi nhân vật nam, nữ và màu áo.

- Chọn **Xây**, chọn công trình rồi chạm đất trống. Kéo bản đồ để xem khu vực khác. Kiểm tra giá và hướng trước khi chọn **Đặt**. Vùng đỏ là vị trí không thể xây.
- Trong **Xây**, chọn **Dời, xoay hoặc cất đồ**, chạm nền của vật thể và chọn thao tác. Có thể đặt lại miễn phí từ danh sách mua. Không cất nhà, luống hay công trình còn sản phẩm. Có thể dời luống khi cây đang lớn.
- Chọn **Mở đất** để tăng chiều dài và chiều rộng thêm bốn ô. Từ 16 × 16 lên tối đa 40 × 40. Giữ đường tới nhà và các công trình sản xuất.
- **Làm ruộng** cho phép quét tối đa 12 luống cùng trạng thái. Chọn dụng cụ hoặc hạt giống, quét hoặc chạm từng luống rồi chọn **Làm**. Nếu thiếu thể lực, giống hoặc Xu, cả lượt được giữ nguyên.
- Chạm cây lâu năm để chăm, ao hoặc chuồng để cho ăn. Chạm lại sau khi hết giờ để thu. Bán sản phẩm tại chợ. Giếng giảm thể lực tưới từ 6 xuống 3. Phân hữu cơ từ chuồng heo rút ngắn vụ đang lớn 12 giây, mỗi vụ một lần.

## Phiên chợ An Bình

Tài khoản mới có bắp chín ở ô 2 và cà chua sắp chín ở ô 5. Chạm vào luống rồi chọn **Thu hoạch**. Chạm ảnh đại diện để thử màu áo, nón trơn, hoa nắng hay nơ đỏ.

Mở **Giá chợ** để so ba mức giá cho từng mặt hàng. **Canh giá** theo dõi một mặt hàng trong phiên chơi và báo khi giá tốt nhất tăng ở phiên chợ sau. Chọn **Ra chợ bán**, chọn người mua, điều chỉnh số lượng và xem lãi lỗ trước khi xác nhận. Nếu bán dưới vốn, nút xác nhận ghi **Chấp nhận lỗ**. Xem lại giao dịch trong **Điện thoại**.

Mỗi phiên kéo dài 90 giây. Có thể chia hàng cho nhiều người mua hoặc chờ phiên mới. Hàng cũ chưa biết giá vốn sẽ hiện “Vốn chưa rõ”. Xem ECONOMY.md để biết cách tính.
