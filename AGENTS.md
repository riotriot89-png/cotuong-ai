# Bỏ Phố Về Quê

Đây là game nông trại 2D tiếng Việt. Tên chính thức là **Bỏ Phố Về Quê**. Người chơi bắt đầu với một mảnh đất và phát triển nông trại bằng trồng trọt, chăn nuôi, nuôi cá, xây dựng và canh giá bán. Tên repo cotuong-ai, tên gói npm và tiền tố cnv là tên kỹ thuật cũ. Giữ nguyên các định danh lưu trữ và tài khoản để tránh mất dữ liệu.

## Trải nghiệm và hình ảnh

- Không dùng tên làng riêng. Dùng “Làng quê”, “Chợ quê” và “Nông trại”. Không thêm chữ Online hay tên địa phương dưới logo.
- Trang đầu ở index.html và src/welcome.css. Logo nằm tại public/logo.svg, biểu tượng tab tại public/icon.svg, tranh nền tại public/welcome.webp. Chữ logo đã chuyển thành đường vector từ Baloo 2 ExtraBold, giữ đúng dấu và tỷ lệ. Tránh che mặt nhân vật và biểu mẫu khi thu nhỏ.
- Bắt buộc đăng nhập trước khi chơi. Khách chỉ thấy trang chào. Không cho đóng biểu mẫu để vào bản đồ hoặc dùng phím tắt chơi game. Đăng xuất phải trở về trang chào. Chỉ hiện thông báo miễn phí, phi thương mại và không đổi tiền thật trên trang chào.
- Ưu tiên hình minh họa đồng quê Việt Nam, ít chữ, ánh sáng và tỷ lệ nhất quán. Tránh lặp cây thành hàng dày hoặc che lối đi. Điện thoại chơi ngang. Kiểm tra các cỡ 568 × 320, 844 × 336 và 1366 × 768, cả khi bật Google.

## Bản đồ mã nguồn

- Đọc DEVELOPMENT_PROGRESS.md để biết tiến độ, ARCHITECTURE.md cho lưu trữ, ECONOMY.md cho giá và ASSET_GUIDE.md cho hình ảnh. Mã và kiểm thử hiện tại có thể mới hơn ghi chú lịch sử.
- src/main.js điều phối giao diện và API. src/world.js quản lý camera và điều khiển. src/farm.js vẽ làng. src/estate.js quản lý trại riêng. src/phone.js xử lý đơn hàng, thuê người và sổ thu chi.
- Trại mới 24 × 24, tối đa 96 × 96. Không thay diện tích đã mở của trại cũ. shared/land.js chứa quy tắc lưới và chuyển tọa độ. shared/seasons.js quản lý kho và thiên tai. shared/workers.js quản lý ca làm.
- api/game.js là điểm vào máy chủ. server/economy.js, server/trade.js và server/land.js kiểm tra giao dịch. Tính giá, số dư, thời gian, kho và phiên bản trên máy chủ. Giữ giao dịch nguyên vẹn khi kho đầy hoặc có thao tác trùng.

## Chạy và bàn giao

- Node 24, npm ci, npm run dev, npm test, npm run build. Dùng dev.js để thử API. Vite preview chỉ phục vụ phần tĩnh. Không commit .local.json, biến môi trường, khóa hoặc dữ liệu người chơi.
- GitHub riotriot89-png/cotuong-ai. Nhánh main tự triển khai Vercel tại https://bophoveque.vercel.app/. Kiểm tra git status, so sánh với main từ xa và giữ thay đổi của người khác. Khi triển khai, đối chiếu commit với bản Production và kiểm tra trang thật.
- Tại lần đổi tên, Production dùng Vercel Blob. Supabase PostgreSQL có mã và kiểm thử cục bộ, chưa chuyển dữ liệu thật. Kiểm tra trạng thái trước khi thao tác. Quy trình bảo trì, nhập và đối chiếu ở docs/SUPABASE_GOOGLE.md. Không tự đổi kho dữ liệu chỉ vì thấy mã PostgreSQL. Giới hạn 300 tài khoản không phải số người chơi đồng thời.
- Google Client ID đã cấu hình trên Vercel. Chưa xác nhận hoàn tất đăng nhập bằng tài khoản Google thật. Giữ đăng nhập mật khẩu và luồng liên kết trại cũ. Không yêu cầu người chơi gửi thông tin đăng nhập trong chat.
- Ghi tiến độ, kiểm thử đã chạy và việc chưa xác minh vào DEVELOPMENT_PROGRESS.md. Cập nhật tệp này khi quyết định sản phẩm hoặc vận hành thay đổi.

## Cộng đồng và hoạt ảnh

- Nút cúp ở góc trên mở bảng xếp hạng cùng thăm trại, thư, cá nhân, sưu tầm và chụp ảnh. Giữ bốn bảng cố định, đồng điểm đồng hạng. Người dùng đã bỏ thi cuối tuần và chưa mở donate. Không thêm thanh toán hay lợi thế trả tiền.
- Đọc shared/life.js cho cách tính điểm, ngày lập nghiệp, danh hiệu và cây đa. server/life.js chỉ xuất các trường công khai cho người thăm. Không gửi tài khoản, thư, giá vốn hay dữ liệu phiên trong danh sách. Đọc neighbors và visit không ghi kho. Giao dịch social liên quan hai trại phải lưu nguyên tử trên cả hai kho dữ liệu. Không tự xóa quà chưa nhận.
- src/life.js và src/life.css quản lý giao diện cúp. src/album.js vẽ trại khách, xem thử và ảnh lưu. src/actors.js vẽ phương tiện, thú cưng và trang phục từ public/life. src/breeze.js quản lý gió, chim, hoàng hôn, đom đóm và tiếng dế. Giữ chu kỳ ngày 12 phút khớp đồng hồ. Kiểm tra hoạt ảnh dừng khi đóng hộp thoại.
- Khung avatar và viền tên chọn độc lập ở Hồ sơ. Giữ thứ tự ID trong shared/life.js để không đổi lựa chọn đã lưu. Mỗi phương tiện có một tranh trống dùng chung, ghép người lái khi vẽ. Khi thêm xe, cập nhật hình, nhóm trong src/life.js, tốc độ và tâm bánh xe trong src/actors.js. Khởi động lại dev.js sau khi đổi mã máy chủ.
- Giữ bốn khung cơ bản 0–3. 28 khung minh họa 4–31 dùng ring4…ring31, viền tên 1–20 dùng banner1…banner20, 0 bỏ viền. src/spirits.js chỉ vẽ hiệu ứng đang hiện, tôn trọng cài đặt giảm chuyển động. Kiểm tra cả góc hồ sơ trên bản đồ, hạng, thăm trại và xem thử.
- src/hud.css điều chỉnh thẻ người chơi và các nút trên bản đồ khi xoay ngang. src/life.css dùng chung .nameplate cho bản đồ, xem trước, bảng hạng và thăm trại. Biến --band là vị trí tâm dải nền đậm theo phần trăm chiều cao ảnh gốc, mỗi viền khác nhau. Khi thay ảnh, đo lại mép trong của dải này, thử cả tên có dấu và tên dài. Giữ lớp .farmLabel tách khỏi .identity của đăng nhập Google.

## Bảo vệ Xu và quản trị

- Mọi thao tác act và social trong api/game.js phải qua safeguard của server/funds.js trong cùng giao dịch lưu trữ. Máy chủ tính giá, số lượng, thời hạn, quyền và số dư. Khi thêm nguồn thu phải thêm quy tắc đối chiếu nguồn thu, kho và sổ giao dịch. Chặn list và take. Chỉ chủ lô cũ được nhận lại lúa qua cancel, giữ nguyên giá vốn. Không bỏ kiểm tra phiên bản, ghi có điều kiện của Blob hay khóa hàng của PostgreSQL.
- /admintdd là trang quản lý người chơi, báo cáo và phát hành vật phẩm, dùng public/admintdd.html, public/owner.js và api/owner.js. Production lưu tài khoản quản trị riêng trong Blob riêng tư, kể cả khi trại chuyển sang PostgreSQL. Không công khai CNV_ADMIN_SETUP, không dùng tiền tố VITE_ và không lưu mã thật trong repo. Chủ dự án tự lấy mã ở Vercel Production và đặt tài khoản, mật khẩu dài từ 14 ký tự trên trang lần đầu. Có thể gỡ biến sau khi tạo xong. Đổi mã không đặt lại tài khoản đã lập. Không dùng lại mật khẩu trong chat.
- Chỉ máy chủ được chọn kho quản trị và bật ownerReport. Không nhận các cờ này từ trình duyệt. Mỗi lần đăng nhập thay phiên cũ, hết hạn sau 30 phút. Không đưa thông tin đăng nhập, phiên hay thư vào báo cáo. Thử luồng quản trị với dữ liệu tạm trong tests/owner.test.js, không lập tài khoản thử ở Production.

## Shop và phối đồ

- Giữ một mẫu cơ thể ghép sáu lớp ở src/tailor.js. Áo dùng khóa outfit để tương thích dữ liệu cũ. Quần, tóc, kính, nón, giày dép dùng pants, hair, glasses, hat, shoes. Thêm lựa chọn ở cuối wear trong shared/shop.js và thêm ảnh tương ứng ở public/life. Không khôi phục bộ nhân vật nguyên hình hay nút chỉnh áo bà ba cũ. Giữ nguyên ngoại hình của người chơi khi đổi phương tiện.
- server/shop.js đặt giá và điều kiện mặc định. Món mới cần để ẩn tới khi chủ game phát hành. Giữ ID ổn định, không tái sử dụng ID của món đã bán. Thay đổi trong Kho phát hành lưu vào w.shop cùng shopRevision. Trình duyệt chỉ nhận danh sách đang mở và quyền của chính người chơi. Giữ quyền dùng món đã mua sau khi ẩn, kể cả trang bị đang dùng từ bản cũ.
- Đồ trang trí hỗ trợ mua 1–50 theo bulkDecor, đặt một món và lưu phần còn lại trong kho xây dựng. Các công trình sản xuất vẫn mua riêng. Lên và xuống xe dùng social mount cùng lastRide.
- Nếu dùng PostgreSQL đã nhập bằng bản trước, trước khi triển khai cần chạy `ALTER TABLE cnv.market ADD COLUMN IF NOT EXISTS shop jsonb NOT NULL DEFAULT '{"items":{},"revision":0}'::jsonb;` cho kho đó. Bản nhập mới tự tạo cột. Không tự chuyển dữ liệu từ Blob.

## Nhân vật và tư thế

- Người dùng chọn nhân vật pixel 2D có tóc tết, hoa trắng, túi đeo và khăn đỏ. src/pixels.js vẽ theo ô nguyên. src/head.js tách mặt khỏi tóc, gắn mắt tại (17, 16) và (26, 16). Không đổi mặt theo tóc. src/tailor.js ghép các lớp, vẽ tám nhịp đi, dáng làm ruộng, quay lưng và ngồi. Nam mặc định áo kem, nữ áo xanh ngọc. Không thêm lưu ba bộ hay phối đồ ngẫu nhiên.
- Nhân vật cao khoảng 60 ô, mỗi ô bằng 1,6 đơn vị vẽ. Gốc mặt đất (40, 76) trong khung 88 × 96. Điểm tựa khi ngồi cao hơn gốc 18 ô. Giữ hiệu ứng chuyển động riêng ngoài bộ nhớ đệm hình người, vẽ phần phía sau trước actor rồi phần phía trước sau actor. Tránh che mắt, tay, túi và giày.
- Khi thêm đồ, giữ ID cũ ở shared/shop.js, bổ sung lớp vẽ và tạo lại hình shop từ cùng mã. Trên Vite cục bộ dùng (await import("/scripts/wardrobe.js")).swatch("hat",1) để lấy data URL WebP và lưu tệp public/life/hat1.webp. Áo và tóc mặc định nam thêm hậu tố m, không cần ảnh cho nón và kính số 0. Kiểm tra tủ đồ, đăng ký, hình đại diện, áo dài, nón và xe trên màn hình ngang.
- src/driver.js dùng tọa độ yên, tay nắm, bàn đạp và bánh tính từ góc trái trên từng ảnh ride1…ride12. Khung kính ride13…ride24 dùng lưới quy chiếu 313 × 310. Khi thay tranh cần thử cả phòng đồ, trại khách, đang chạy và đứng yên.
- Người dùng dự định mở quán cà phê ngoài làng sau này. Dùng seated(c, p, t) trong src/tailor.js với gốc ngay trên mặt ghế, bỏ grip để thả tay. Quán chưa triển khai. Giữ phong cách và các món đã trang bị khi ngồi.

## Tủ đồ và quyền quản trị

- Shop và Tủ đồ mở riêng từ thanh dưới, sau Sổ tay. Shop chỉ hiện món đang phát hành chưa sở hữu, Tủ đồ chỉ hiện lựa chọn đã có. Bấm tên mở hồ sơ toàn thân với thống kê, chỉnh hồ sơ, liên kết Google và đăng xuất. Tủ đồ gồm trang phục, xe và thú cưng. Hồ sơ là trang riêng cho ảnh, danh hiệu, tiểu sử, khung và viền tên. Khi lưu style, giữ nguyên lựa chọn của trang còn lại.
- Chỉ API owner sau xác thực mới được đặt ownerTarget. Kick xóa các phiên, khóa tài khoản chặn đăng nhập cả mật khẩu và Google cho đến khi mở khóa. Giữ banned và ownerRevision ở cấp tài khoản, ngoài dữ liệu nhân vật công khai. Tặng Xu phải tăng số dư và lịch sử trong cùng giao dịch, không tăng doanh thu. Mọi thao tác quản lý đều đối chiếu ownerRevision và ghi nhật ký.

## Cấp, cây và thời trang

- Dùng progressXP và awardXP trong shared/rice.js. Cấp chỉ dựa trên EXP, giữ số vụ cho huy hiệu. Máy chủ kiểm tra cấp khi gieo từng ô và quét nhiều ô. Không tính lại giờ chín đã lưu. Sổ tay ở src/guide.js lấy dữ liệu từ cây và công trình. Thay đổi giá hoặc thời gian phải kiểm tra bảng này.
- 16 giống trái cây từ cấp 2 đến 17 bán cho ba thương lái. Đơn điện thoại cũng của thương lái. Không mở lại giao dịch lúa giữa người chơi. Không xóa lô tồn của chủ trại.
- src/fashion.js vẽ áo từ ID 21, quần và giày từ 17, mũ từ 13. Giữ thứ tự theo shared/shop.js. Giữ trang bị, quyền đối với đồ ẩn và giá do chủ game đặt.
