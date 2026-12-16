# Bỏ Phố Về Quê

Từ hai bàn tay trắng, xây dựng cả một cơ nghiệp.

Chạy Node 24, npm ci, npm test, npm run build và npm run dev. Máy phát triển lưu riêng trong .local.json. Không đưa tệp này vào Git. Bản Vercel cần BLOB_READ_WRITE_TOKEN của kho riêng tư. Không dùng vite preview để thử API.

Chọn Tạo nhân vật ở màn hình đăng nhập để mở trại mới. Nhấp địa điểm hoặc dùng WASD, phím mũi tên, E, B, M, P. Màn hình cảm ứng có cần ảo, nút đi tới và thu phóng hai ngón.

Đọc DEVELOPMENT_PROGRESS.md trước khi phát triển tiếp. Bản trước được giữ ở backup/van-kiem-a429141.

## Giao diện C

Trên điện thoại, xoay ngang để chơi. Nếu vẫn thấy thông báo, hãy mở khóa xoay màn hình. Khi màn hình cảm ứng dọc rộng tối đa 700 px CSS, game chặn điều khiển và dừng vẽ. Xoay ngang để trở lại menu đang mở. Đồng hồ sản xuất trên máy chủ vẫn chạy. Máy tính dùng chuột và máy tính bảng có màn hình rộng vẫn hỗ trợ chiều dọc.

## Nông trại riêng

Đăng nhập để tới nông trại. Dùng **Về làng** để đến chợ và bến đò. Nút **Nông trại** đưa bạn trở lại. Nếu vào từ một địa điểm trong làng, trò chơi giữ ngữ cảnh đó. Làng có chợ quê, bến giao hàng và bếp làng phía đông. Mọi luống, kể cả sáu luống cũ, đều thuộc nông trại riêng. Mở Bản đồ để về nhà, chăm vật nuôi hoặc câu cá. Chạm tên để xem cấp và EXP. Mở Sổ tay → Cây trồng để tra thời gian, sản lượng, EXP và giá chuẩn.

- Chọn **Xây**, chọn công trình rồi chạm đất trống. Kéo bản đồ để xem khu vực khác. Kiểm tra giá và hướng trước khi chọn **Đặt**. Vùng đỏ là vị trí không thể xây.
- Trong **Xây**, chọn **Dời, xoay hoặc cất đồ**, chạm nền của vật thể và chọn thao tác. Có thể đặt lại miễn phí từ danh sách mua. Không cất nhà, kho nông sản, luống hay công trình còn sản phẩm. Có thể dời luống khi cây đang lớn.
- Chọn **Mở đất** để tăng chiều dài và chiều rộng thêm bốn ô. Từ 24 × 24 lên tối đa 96 × 96. Giữ đường tới nhà và các công trình sản xuất.
- **Làm ruộng** cho phép quét tối đa 12 luống cùng trạng thái. Chọn dụng cụ hoặc hạt giống, quét hoặc chạm từng luống rồi chọn **Làm**. Nếu thiếu thể lực, giống hoặc Xu, cả lượt được giữ nguyên.
- Chạm cây lâu năm để chăm, ao hoặc chuồng để cho ăn. Chạm lại sau khi hết giờ để thu. Bán sản phẩm tại chợ. Giếng giảm thể lực tưới từ 6 xuống 3. Phân hữu cơ từ chuồng heo rút ngắn vụ đang lớn 12 giây, mỗi vụ một lần.

## Phiên chợ quê

Tài khoản mới có bắp chín ở ô 2. Cà rốt, cà chua và lúa mì đang lớn ở các ô 4, 5 và 6. Chạm vào luống rồi chọn **Thu hoạch**. Dùng Shop để thử đồ mới và Tủ đồ để mặc món đã có.

Chạm ô nông sản có đồng hồ ở góc phải để so ba mức giá cho từng mặt hàng. **Canh giá** theo dõi một mặt hàng trong phiên chơi và báo khi giá tốt nhất tăng ở phiên chợ sau. Chọn **Ra chợ bán**, chọn người mua, điều chỉnh số lượng và xem lãi lỗ trước khi xác nhận. Nếu bán dưới vốn, nút xác nhận ghi **Chấp nhận lỗ**. Xem lại giao dịch trong **Điện thoại**.

Mỗi phiên kéo dài 90 giây. Có thể chia hàng cho nhiều người mua hoặc chờ phiên mới. Hàng cũ chưa biết giá vốn sẽ hiện “Vốn chưa rõ”. Xem ECONOMY.md để biết cách tính.

## Điều khiển bằng hình

- Dùng **−** và **+**, lăn chuột hoặc chụm hai ngón để đổi góc nhìn. Mức thu phóng được lưu trên trình duyệt. La bàn đưa khung hình về nhân vật và khôi phục mức mặc định.
- Ba nút bên trái đưa về làng, mở xây dựng và làm ruộng theo nhóm. Chọn hình túi giống trong thanh dụng cụ để đổi cây. Khi gieo từng luống, bảng giống cho biết chi phí, số giây và sản lượng.
- Chạm bản đồ rồi chọn hình con vật để tự đi tới chuồng. Vịt ăn bắp, thỏ ăn cà rốt, dê ăn bắp cải. Chăm ong để lấy mật. Mở mục xây dựng bằng nút búa để đặt thêm chuồng.
- Chọn Bếp làng trên bản đồ. Chọn món khi đủ nguyên liệu, trở lại sau khi nấu xong để nhận. Mở ba lô để ăn hồi thể lực hoặc bán ở chợ.

## Chăm trại

- Mở **Xây** để đào ao, dựng nhà vườn, chọn cây cảnh hoặc trang trí. Chạm ao trống để chọn giống và xem thức ăn cần cho một mẻ.
- Mở **Kho & túi đồ** để xem số chỗ còn trống, xây kho hoặc nâng cấp. Khi đầy, bán bớt hàng rồi quay lại thu. Mẻ đã chín vẫn đợi trên trại.
- Chạm đồng hồ để xem dự báo. Trong thời gian cảnh báo hoặc thiên tai, dùng 6 thể lực để phòng tránh cho cả trại đến hết đợt.
- Mở **Điện thoại** hoặc nhấn P để giao đơn, thuê người và xem sổ thu chi. Chạm giao hàng để xem giá vốn và lãi lỗ trước khi xác nhận. Người làm giúp rút ngắn thời gian của mẻ mới trong ca. Bạn vẫn chọn việc và thu sản phẩm.

## PostgreSQL và đăng nhập bằng Google

Xem [hướng dẫn triển khai](docs/SUPABASE_GOOGLE.md). Trước khi kết nối dịch vụ, bản mặc định tiếp tục sử dụng Blob trên Vercel và tên nhân vật cùng mật khẩu. Không cần chuyển dữ liệu để bật Google.
