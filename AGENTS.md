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
- GitHub riotriot89-png/cotuong-ai. Nhánh main tự triển khai Vercel tại https://cotuong-ai.vercel.app/. Kiểm tra git status, so sánh với main từ xa và giữ thay đổi của người khác. Khi triển khai, đối chiếu commit với bản Production và kiểm tra trang thật.
- Tại lần đổi tên, Production dùng Vercel Blob. Supabase PostgreSQL có mã và kiểm thử cục bộ, chưa chuyển dữ liệu thật. Kiểm tra trạng thái trước khi thao tác. Quy trình bảo trì, nhập và đối chiếu ở docs/SUPABASE_GOOGLE.md. Không tự đổi kho dữ liệu chỉ vì thấy mã PostgreSQL. Giới hạn 300 tài khoản không phải số người chơi đồng thời.
- Google Client ID đã cấu hình trên Vercel. Chưa xác nhận hoàn tất đăng nhập bằng tài khoản Google thật. Giữ đăng nhập mật khẩu và luồng liên kết trại cũ. Không yêu cầu người chơi gửi thông tin đăng nhập trong chat.
- Ghi tiến độ, kiểm thử đã chạy và việc chưa xác minh vào DEVELOPMENT_PROGRESS.md. Cập nhật tệp này khi quyết định sản phẩm hoặc vận hành thay đổi.
