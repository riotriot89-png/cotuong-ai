# Tiến độ tích hợp

Đã thay nguồn cũ, dựng làng đầu tiên, điều khiển, tài khoản, kho, ruộng, đánh cá, giao hàng, chợ, xưởng, thuê thợ NPC và giao dịch ký gửi. Ba ca kiểm thử quy tắc kiểm tra đồng hồ, giao dịch, chi phí, quyền sở hữu và chống lặp.

Giai đoạn 1–3 mới triển khai một phần. Còn thiếu tùy biến nhân vật chi tiết, các vùng ngoài làng, động tác riêng, đồ họa cây trồng từng giai đoạn, vật nuôi, âm thanh, công ty nhiều ngành và hợp đồng lao động. Giai đoạn 4 mới có giao dịch bất đồng bộ. Chưa có đồng bộ vị trí, chat, bất động sản, ngân hàng. Giai đoạn 5–6 còn thiếu quản trị, sự kiện, sao lưu tự động, kiểm thử tải và thiết bị thật.

Ưu tiên tiếp theo là kiểm tra ghi đồng thời và khôi phục bản sao, chuyển lưu trữ sang PostgreSQL với migration kiểm đếm tiền và kho. Sau đó đưa vị trí sang máy chủ và bổ sung WebSocket theo vùng, dựa trên cùng ID người chơi. Hiện máy chủ chỉ kiểm tra thời gian tối thiểu giữa các điểm, chưa chứng thực quỹ đạo. Đừng coi các NPC là người thật.

Đã áp dụng mẫu C từ nhánh design/ui-review cho bản chính. Đã thử Chromium với cảm ứng mô phỏng ở 390 × 844, 844 × 390, 568 × 320 và với chuột ở 1280 × 800. Xoay giữa lúc nhập tên giữ nguyên nội dung. Cần kiểm tra thêm bàn phím ảo và thanh trình duyệt trên Safari iOS và Chrome Android thật.

## Nông trại

Bản đồ dựng từ địa hình, nhà, cây, công trình, vật nuôi và vật cản riêng. Thay ảnh nền cũ. Sáu ô độc lập và ba giống cây. Đã kiểm thử thu 8 kg cà chua trên Chromium mô phỏng điện thoại ngang, trồng xen lúa và bắp, kiểm thử máy chủ cho sản phẩm vật nuôi, vụ cũ và thời gian chín. Chưa có đồng bộ người chơi trực tiếp. Vật nuôi hiện dùng chung một chu kỳ cho ăn, di chuyển theo đường định sẵn. Cần kiểm thử hiệu năng trên điện thoại thật.

Kiểm thử trên Chromium ở 844 × 390, chạm ô 2, cuốc đất, gieo, tưới, tải lại khi cây đang lớn. Sau 45 giây thu được 6 kg lúa trong túi đồ. Đây là ảnh của lần thử cục bộ.

| Sau khi tải lại | Lúa chín | Sau thu hoạch |
|---|---|---|
| ![Đẻ nhánh](docs/farm/restart.jpg) | ![Chín](docs/farm/gold.jpg) | ![Đất sau khi gặt](docs/farm/harvest.jpg) |

## Nông trại cá nhân

Đã có lưới 40 × 40 mở dần, xây dựng và dời công trình, kho cất vật thể, thêm luống, làm nhiều luống cùng lượt, ao cá, cây lâu năm, sản xuất theo từng chuồng và nâng cấp. Trên Chromium mô phỏng 844 × 390 đã thử đặt bồn hoa, mở đất, tải lại và chuyển khu. Trên 1280 × 800 đã cuốc, gieo bắp và tưới ba luống bằng kéo chuột, dời một luống đang lớn, tải lại, vào nhà và tới chợ. Kiểm thử máy chủ bao gồm nâng cấp, sản xuất, chặn thu hai lần, kiểm tra vùng đất và giữ nguyên dữ liệu khi thiếu tài nguyên.

![Vị trí trước khi đặt](docs/estate/placement.jpg)
![Ba luống sau khi di chuyển và tải lại](docs/estate/fields.jpg)

Chưa mô phỏng sức khỏe và sinh sản của từng con. Đất riêng chưa mở cho người khác ghé thăm. Cần tiếp tục kiểm thử tải, cân bằng, thiết bị thật, quản lý từng con vật, phương tiện, doanh nghiệp và đồng bộ trực tiếp.

## Chợ quê và nhân vật

Đã thêm chân dung, phụ kiện, xem trước trang phục, cảnh chợ, hiệu ứng thu hoạch và hai luống tặng riêng cho tài khoản mới. shared/trade.js chứa danh mục và quy tắc phân bổ vốn. server/trade.js tính báo giá, hạn mức từng phiên và ghi nhận giao dịch. src/trade.js hiển thị giá, so sánh ba thương lái, canh một mặt hàng và xác nhận bán. Giao dịch ký gửi giữa người chơi vẫn tách riêng.

Đã thử trên Chromium cục bộ bằng chuột và cảm ứng mô phỏng. Thu 5 kg bắp, mang 4 kg ra chợ, xác nhận, tải lại rồi kiểm tra ví, 1 kg còn trong kho, hạn mức và trang phục. Bộ kiểm thử máy chủ bao gồm giao dịch lỗ, thay đổi giá, hết hạn mức, hoàn ký gửi và chuyển tiếp hàng tồn cũ. Cần theo dõi cân bằng thu nhập khi có nhiều người chơi và thử trên thiết bị thật.

## Làng mở rộng và bếp

Bản trước mở từ 24 × 24 đến 64 × 64. Làng nối thêm khu phía đông có Bếp làng. Giao diện dùng hình cho địa điểm, công cụ, ba lô, bảng giống và danh sách hàng ở chợ. Nút la bàn đưa khung hình về nhân vật. Có 11 giống cây theo luống, 25 loại hàng, 4 chuồng hoặc tổ mới và 3 món ăn. Bản đồ có lối tắt tới các chuồng đang đặt trên trại.

Trên Chromium cục bộ đã thử gieo dâu, tưới, chọn bí đỏ trong thanh làm ruộng, thu bắp, cho vịt ăn, thu lúa mì, nấu bánh, tải lại, nhận món và ăn. Cũng đã thử giao dịch bằng cảm ứng mô phỏng ở 844 × 390 và 568 × 320. Bộ kiểm thử máy chủ bao gồm bố cục cũ ở từng cấp mở đất, thức ăn từng loài, giá vốn, ăn và bán món. Chưa đo tốc độ khung hình trên thiết bị di động thật.

## Ao cá và điện thoại

Trại mới bắt đầu với 24 × 24 ô, mở rộng tối đa 96 × 96. Trại cũ giữ diện tích. Có 35 loại hàng, 10 giống thủy sản mới, kho theo cấp, nhà vườn và nhà lầu, 16 cây cảnh và đồ trang trí, 4 loại thiên tai, 8 người làm theo ca. Điện thoại có đơn hàng theo phiên, thuê người và sổ thu chi. Thông báo về tiền thật chỉ hiện khi đăng nhập.

Đã chạy 38 kiểm thử và thử trên Chromium cục bộ với tài khoản mới, tải lại sau khi xây, thả cá, xem kho trên màn hình nhỏ. Đồng hồ mô phỏng dùng để thử phòng sâu, giao đơn, thuê người và đặt cây. Giá thuê, sức chứa và chu kỳ thiên tai là các mức thử nghiệm, cần đối chiếu với dữ liệu chơi thực tế.

## Lưu theo trại và đăng nhập Google

Đã thêm lựa chọn dùng Supabase PostgreSQL, công cụ nhập Blob có đối chiếu, Google Identity Services và liên kết trại cũ. Khi chưa có cấu hình thì tiếp tục dùng Blob và mật khẩu. Kiểm thử PostgreSQL 17 cục bộ với 100 thao tác trên 100 trại giả, hai người mua cùng một lô và giao dịch lặp. Đã thử giao diện Google bằng phản hồi mô phỏng. Cần kiểm tra tài khoản Google thực và tải mạng sau khi kết nối dịch vụ.

## Màn hình vào làng

Khách thấy tranh riêng, thông báo phi thương mại và biểu mẫu đăng nhập. Chỉ hiện bản đồ sau khi API trả hồ sơ đã xác thực. Đăng xuất quay về biểu mẫu. Đã thử đăng ký, tải lại, đăng xuất, đăng nhập lại và khóa phím tắt khi chưa đăng nhập trên Chromium. Bản đồ làng thay đổi cụm cây, bờ sông, bóng vật thể và tỷ lệ người đi chợ.

## Nhận diện Bỏ Phố Về Quê

Đã thống nhất tên mới, bỏ địa danh riêng, thêm logo SVG và biểu tượng tab. Xem AGENTS.md để tiếp nhận dự án. Đổi tên không thay đổi dữ liệu người chơi.

## Bảng xếp hạng và sinh hoạt làng quê

- Nút cúp mở bốn bảng xếp hạng theo tài sản, tim, cá hiếm và doanh thu từ thương lái và đơn điện thoại. Đồng điểm cùng thứ hạng. Bảng lấy dữ liệu khi mở hoặc bấm làm mới. Số cá hiếm và doanh thu bắt đầu tính từ bản cập nhật này. Tài sản ước tính gồm Xu, xưởng, đất mở thêm từ mốc 24 và công trình theo giá xây. Không gồm hàng trong kho. Không thi cuối tuần, không donate.
- Xem trại theo bố trí đã lưu, có cận cảnh và toàn cảnh. Tim, lưu trại, tưới, cho ăn, gửi thư. Mỗi cặp trại có một lượt cho từng loại trợ giúp và gửi thư mỗi ngày theo giờ Việt Nam. Tối đa 10 thư gửi mỗi ngày, hòm chứa 30 thư. Quà tùy chọn là 1 kg bắp từ kho người gửi. Nếu người nhận hết chỗ thì quà vẫn nằm trong thư. Chưa có đồng bộ vị trí trực tiếp.
- Bốn trang phục mới ngoài áo bà ba, mười sáu phương tiện, chó và mèo đặt tên được, chín ảnh đại diện có sẵn, mười kiểu khung, sáu viền tên tùy phối, tiểu sử và sáu danh hiệu. Xuồng đi theo chuyến 24 giây tại bến giao hàng. Khi cưỡi hoặc lái xe, nhân vật dùng tạo hình kèm phương tiện. Lần đầu kéo lưới thành công từ bản này có Kim Vĩ, những lần sau có 25% cơ hội thêm cá vào hồ kính. Cây đa đổi hình vào ngày 3, 7, 30. Trại cũ dùng thời điểm sớm nhất còn trong lịch sử, nếu thiếu thì tính từ lần ghi tiếp theo.
- Lúa lay theo gió, chim bay ngang, ánh chiều, đèn đêm, đom đóm. Tiếng dế mặc định tắt. Có thể lưu ảnh không kèm thanh điều khiển hoặc dùng bảng chia sẻ của thiết bị. Kiểm tra bằng npm test với PostgreSQL cục bộ, npm run build và Chromium ở 1366 × 768, 844 × 336, 568 × 320. Hai tài khoản cục bộ đã thử tưới, cho ăn, gửi và nhận quà. Chưa kiểm tra trên thiết bị thật hoặc gửi ảnh sang mạng xã hội.
- Thêm sáu khung minh họa phối tự do với viền tên. Xe máy có Cub, Dream, Wave, Vespa, Vision, Exciter và xe điện. Ô tô có xe đô thị, sedan, SUV và bán tải. Các xe đi theo lưới di chuyển của nhân vật, chưa mô phỏng kích thước xe khi đi qua lối hẹp. Mọi lựa chọn ngoại hình và xe đều miễn phí.
- 49/49 kiểm thử đạt với PostgreSQL cục bộ. Đã thử tải lại sau khi chọn xe bán tải và khung rồng, đổi sang khung và viền Tinh tú, kiểm tra dữ liệu lưu. Khi đóng hộp thoại, hoạt ảnh xem thử dừng.

## Hai mươi bộ hồ sơ, sổ Xu và quản trị

- Hoàn thành 20 viền tên và 20 khung đại diện minh họa động, giữ bốn khung cơ bản và lựa chọn bỏ viền. Có rồng uốn lượn, phượng vỗ cánh, vệt sáng, cánh hoa và sao. Hồ sơ, bảng hạng và bản đồ dùng chung hiệu ứng. Không đổi ID cũ. Tất cả phối miễn phí.
- /admintdd có thiết lập một lần bằng CNV_ADMIN_SETUP của Vercel Production. Chủ dự án tự lập tài khoản, chưa tạo tài khoản quản trị thật. Mật khẩu băm bằng scrypt với muối riêng, cookie quản trị HttpOnly, Secure trên Vercel, SameSite Strict, giới hạn đăng nhập, phiên 30 phút. Trang chỉ xem tổng Xu, tra cứu trại, doanh thu, số lô và tối đa 100 dòng nhật ký gần nhất. Chưa hỗ trợ sửa số dư hoặc cấp Xu.
- Thêm kiểm tra số nguyên an toàn, phiên bản, kho, giá vốn giống, khoản thu bán hàng và giao hàng, tổng tiền hai bên mua lô và khớp sổ trước khi lưu. Thao tác trên nhiều ô kiểm tra tổng chi. Giao dịch hai bên mới ghi thêm dòng cho người bán, không sửa lịch sử trước đó. Thêm CSP trang game và quản trị.
- npm run build thành công, 55/55 kiểm thử với PostgreSQL cục bộ, có hai người mua cùng lô, thao tác cùng phiên bản, giao hàng, gieo nhiều ô, hoàn giống, báo cáo và vòng đời tài khoản quản trị tạm. Chromium cục bộ đã thử lưu, tải lại, phối đồ, chọn bộ cuối, thăm và giúp trại, gửi nhận quà. Chưa thử trên điện thoại thật, chưa đăng nhập Google thật. Không có kiểm toán bảo mật độc lập.

## Căn giữa viền tên và thu gọn màn hình ngang

- Hiệu chỉnh riêng tâm phần nền đặt chữ của cả 20 ảnh banner. Dùng chung cách căn tên có dấu trên bản đồ, trong hồ sơ, bảng hạng và khi thăm trại. Căn giữa số Xu và danh hiệu theo tên. Tên dài được rút gọn bằng dấu …, chạm ảnh đại diện trên bản đồ để xem tên đầy đủ.
- Ở 568 × 320, thẻ hồ sơ Rồng ngọc từ 202 × 56 còn 161 × 46 px, viền tên từ 134 còn 106 px. Điều chỉnh theo chiều cao màn hình, vùng an toàn, giữ nút chính rộng ít nhất 40 px trên điện thoại ngang. Chuyển nút zoom lên trên khi làm ruộng nhiều ô hoặc xây dựng. Núm điều khiển di chuyển theo bán kính thực tế của cần ảo.
- npm run build và 55/55 kiểm thử với PostgreSQL cục bộ đạt. Đo vị trí 20 mẫu và chụp thử tên tiếng Việt có dấu ở mật độ điểm ảnh cao. Chromium mô phỏng cảm ứng kiểm tra các nút ở 568 × 320, 640 × 300, 667 × 375, 740 × 360, 844 × 336, 844 × 390, 932 × 430, 1024 × 540 và 1366 × 768. Thử bảng hạng dùng dữ liệu minh họa, trại, thao tác cần ảo, điện thoại, tủ đồ, làm nhiều ô và vùng nút Google mô phỏng. Chưa thử trên iOS hoặc Android thật.

## Tủ phối đồ, phương tiện và kho phát hành

- Bỏ nút chỉnh áo cũ và bộ nhân vật liền hình. Ghép sáu lớp thời trang khi đi bộ, xem thử, thăm trại và hiển thị chân dung mặc định. Tranh người lái trên xe máy chưa ghép trang phục riêng.
- Kho phát hành có 48 món thời trang, 24 phương tiện, 28 khung và 20 viền. Mặc định 56 món mở và 64 món ẩn. Quản trị chọn bán bằng Xu, nhận miễn phí, theo thành tích hoặc ẩn. Người sở hữu vẫn dùng được sau khi ẩn. Không thay đổi cấu hình quản trị thật.
- Mua nhiều đồ trang trí trong một lần, đặt tiếp từ kho. Có nút lên và xuống xe trên bản đồ.
- Đạt 59/59 kiểm thử kể cả PostgreSQL cục bộ và npm run build. Chromium cảm ứng mô phỏng 568 × 320 thử phối đồ, mua, lưu, lên xuống xe và chọn 11 hàng rào. Giao diện quản trị thử với dữ liệu mô phỏng ở 844 × 336, API quản trị thử riêng với kho tạm. Chưa thử điện thoại thật hoặc đăng nhập quản trị Production.

## Vẽ lại nhân vật và tách người lái

- Làm mới dáng đi, tư thế làm ruộng, túi đeo, chất liệu quần áo, kính, nón và hình trong shop. Tủ đồ có nút xoay xem mặt sau. Hai góc nhìn gồm 10 mẫu đầu, gương mặt gắn với từng mẫu tóc.
- Thay các ảnh có sẵn người lái bằng 12 tranh trống và ghép người lái theo trang bị. Thêm người sau kính cho 12 ô tô, chỉnh độ cao bánh và bóng xe. Giữ nguyên ID trang bị và quyền sở hữu. Có tư thế ngồi riêng để tái sử dụng khi làm quán cà phê ngoài làng.
- Kiểm tra Chromium với ba lựa chọn gương mặt cho đi bộ và 24 phương tiện, đối chiếu điểm ảnh. Thử thao tác cảm ứng mô phỏng 568 × 320, xoay, mua đồ, lưu, lên xuống xe Cub. Đạt 59/59 kiểm thử có PostgreSQL cục bộ và npm run build. Chưa thử trên máy điện thoại thật.

## Nhân vật pixel 2D

- Áp dụng mẫu pixel cuối trong đợt duyệt mẫu. Vẽ lại bằng lớp pixel cho người chơi, duy trì ID trang bị, hỗ trợ góc trước và sau, dáng làm ruộng, ngồi và tám nhịp đi. Mặt và tóc độc lập. Áo mặc định nam đổi từ xanh ngọc sang kem với khăn đỏ. Có 54 ảnh thu nhỏ tái tạo bằng scripts/wardrobe.js. Bỏ hai bảng ảnh ghép mặt và tóc cũ.
- Không đổi kinh tế, dữ liệu người chơi, phong cảnh, tranh xe hay nhân vật phụ. Chưa làm quán cà phê và hiệu ứng trang phục, không thêm tính năng lưu bộ đồ.
- npm run build và 60/60 kiểm thử với PostgreSQL cục bộ đạt. Kiểm tra bằng Chromium ở 568 × 320, thử mua và phối đồ, xem lưng, lưu, lên và xuống xe. Đối chiếu ba mẫu mặt trên 24 phương tiện và khi đi bộ, cả 54 ảnh khớp công cụ tạo. Chưa thử trên thiết bị di động thật.

## Tủ đồ, hồ sơ và quản lý người chơi

- Tách hai trang và phạm vi lưu. Thêm 40 món pixel chưa phát hành gồm 12 áo, 8 quần hoặc váy, 8 đôi giày, 4 kiểu tóc, 4 kính và 4 mũ. [Xem 12 cách phối](docs/wardrobe.png). Mở từng món trong Kho phát hành. Giá áo mặc định bắt đầu ở 58.500 Xu, cao hơn vốn 35.000 Xu của trại mới.
- Quản trị có thể kết thúc mọi phiên, khóa, mở khóa và tặng Xu theo tài khoản. Máy chủ thu hồi phiên ngay. Tab đang mở kiểm tra mỗi 30 giây và khi quay lại. Đối chiếu phiên bản quản lý riêng để người chơi vẫn có thể canh tác khi quản trị mở bảng.
- Build đạt. 60 kiểm thử đạt, bỏ qua 1 kiểm thử PostgreSQL do chưa có máy chủ thử nghiệm. Chromium cục bộ ở 568 × 320, 844 × 336 và 1366 × 768 đã thử chuyển trang, xoay nhân vật, lưu tiểu sử và thú cưng. Đã thử cả bốn nút quản lý và kiểm tra nhật ký với tài khoản tạm. API cục bộ thu 5 kg bắp, bán 1 kg, cuốc, gieo, tưới và thu 6 kg lúa sau 45 giây. Chưa thử thiết bị thật, Google thật, cân bằng dài hạn hoặc Production.

## Thanh công cụ và hồ sơ toàn thân

- Đặt Shop và Tủ đồ cạnh Sổ tay. Shop có trang phục, phương tiện, khung và viền đang phát hành. Chọn món đã sở hữu ở Tủ đồ hoặc chỉnh khung và viền trong Chỉnh hồ sơ. Bấm tên hiển thị nhân vật toàn thân cùng tiểu sử, thống kê và tài khoản. Trang quản trị đặt nút Tặng Xu ở cột Quản lý cạnh tên.
- Kiểm tra Chromium ở 568 × 320, 844 × 336 và 1366 × 768. Đã thử lưu tiểu sử, mua áo 6.500 Xu, mặc, lưu và tải lại. Build đạt, 60 kiểm thử đạt, 1 kiểm thử PostgreSQL bỏ qua. Chưa dùng tài khoản Google thật.

## EXP, trái cây và cập nhật thời trang

- Thêm 80 món ẩn trong Kho phát hành và [36 mẫu phối](docs/fashion.webp). Shop lọc món đã có theo trại. Ô tô lớn hơn 12%, tăng nhẹ tỷ lệ tài xế và giữ xe trong khung thử.
- Cấp 1–17 dựa trên EXP từng cây. Thêm 16 loại trái cây, tăng gấp đôi thời gian gốc các vụ mới của cây cũ, giữ hẹn chín đang lưu. Sổ tay có 4 mục và bảng 29 loại cây. Chợ và đơn điện thoại chỉ giao dịch với thương lái. Chủ lô cũ nhận lại lúa trong Túi đồ.
- Đã chạy build, kiểm thử Node với PostgreSQL 17 cục bộ, đối chiếu giá trong 120 phiên, thử Chromium ở 568 × 320, 844 × 336 và 1366 × 768. Đã thử mua, nhận miễn phí, lưu áo, thu bắp lấy EXP, danh sách giống, bảng Sổ tay và kiểm tra hình 12 ô tô. Chưa thử máy thật và cân bằng dài hạn với cộng đồng.

## Địa chỉ chính của game

- Dự án Vercel bophoveque phục vụ https://bophoveque.vercel.app/ và vẫn giữ địa chỉ cũ. Repo GitHub riotriot89-png/cotuong-ai và kho dữ liệu giữ nguyên. Đã kiểm tra trang chào, /admintdd và API state ở địa chỉ mới. Cookie riêng theo tên miền. Chưa xác minh đăng nhập Google thật ở địa chỉ mới.

## Trang quản trị và trạng thái người chơi

- /admintdd chia ba tab Người chơi, Giao dịch và Kho phát hành. Tìm tên không dấu, lọc trạng thái, ưu tiên người online và tặng Xu ngay trên dòng. Mở Quản lý để xem thống kê, kick, khóa hoặc mở khóa.
- Máy chủ lưu seen trên từng phiên đăng nhập khi chơi và khi kiểm tra kết nối ở tab hiện. Giới hạn ghi do kiểm tra định kỳ cách nhau ít nhất 55 giây. Chỉ báo cáo quản trị trả cờ online khi có phiên hợp lệ hoạt động trong 95 giây qua. Tự tải lại báo cáo mỗi 30 giây khi tab hiện và hộp quản lý đóng. Không tự tải lại kho khi chỉnh vật phẩm.
- Build đạt, 67 kiểm thử đạt cùng PostgreSQL 17 cục bộ. Kiểm tra Chromium với tài khoản thử riêng ở 320 × 640, 390 × 800, 568 × 320, 844 × 336 và 1366 × 768. Đã thử lọc, tìm tên, tặng Xu, kick, khóa, mở khóa, chuyển tab và đăng xuất. Không đăng nhập quản trị hoặc sửa tài khoản thật trên Production. Chưa đo tải ghi Blob khi nhiều người cùng chơi.
