# Chuyển dữ liệu và bật Google

## Trạng thái mặc định

Khi chưa cấu hình, Vercel tiếp tục dùng Blob. Người chơi vẫn vào trại bằng tên và mật khẩu. Hai tính năng có thể bật riêng. Chỉ thêm biến máy chủ ở **Production** của dự án bophoveque. Không đưa chuỗi kết nối, mật khẩu hay khóa vào Git, biến VITE_ hoặc nội dung trao đổi.

## Google Identity Services

1. Trong Google Auth Platform, thiết lập tên hiển thị và email hỗ trợ cho game. Chọn đối tượng bên ngoài tổ chức để người dùng Gmail có thể chơi. Nếu ứng dụng đang ở chế độ thử nghiệm, thêm tài khoản thử nghiệm theo hướng dẫn Google.
2. Tạo OAuth client kiểu Web application. Thêm `https://bophoveque.vercel.app` và giữ `https://cotuong-ai.vercel.app` trong Authorized JavaScript origins. Nút Google chạy theo kiểu popup và trả mã danh tính qua callback JavaScript. Không cần Client Secret hay quyền truy cập hộp thư.
3. Lưu Client ID công khai vào `GOOGLE_CLIENT_ID` trên Vercel và triển khai lại. Kiểm tra tạo nhân vật, đăng xuất, vào lại và liên kết với một trại thử đã có mật khẩu. Chuyển ứng dụng Google sang chế độ công khai khi sẵn sàng.

Người cũ vào **Hồ sơ → Liên kết Google** sau khi đăng nhập trại cũ và xác nhận bằng mật khẩu game. Không tự ghép hai trại qua tên hay email. Tài khoản mới chỉ dùng Google sẽ cần tiếp tục sử dụng Google để vào trại. Máy chủ xác minh chữ ký, ứng dụng, nơi phát hành, thời hạn, thử thách trình duyệt và email đã xác minh. Máy chủ lưu mã băm định danh Google ngoài hồ sơ trò chơi.

## Supabase PostgreSQL

Dùng một dự án riêng và kết nối TLS qua Supavisor transaction pooler. Tạo biến nhạy cảm `CNV_DATABASE_URL` trong Vercel bằng chuỗi kết nối PostgreSQL của máy chủ. Dùng mật khẩu đã mã hóa theo cú pháp URL. Tài khoản nhập cần quyền tạo schema cnv. Dữ liệu chỉ dành cho máy chủ, ngoài schema public.

1. Kiểm tra có thể kết nối cơ sở dữ liệu, có bản sao lưu và kho Blob riêng hiện tại vẫn đọc được. Giữ nguyên `BLOB_READ_WRITE_TOKEN` trong giai đoạn nhập. Chặn truy cập trực tiếp các bản production cũ còn nhận ghi.
2. Đặt `CNV_STORAGE=maintenance` rồi triển khai lên tên miền chính. Chờ giao dịch đang chạy kết thúc. Xác minh POST /api/game với action state trả maintenance bằng true.
3. Giữ nguyên chế độ bảo trì, thêm `CNV_IMPORT_FROM_BLOB=1`, triển khai lại. Bản dựng kiểm tra trạng thái trang chính rồi đọc cnv/v1/live.json. Dữ liệu được đối chiếu đầy đủ trước khi commit. Dừng nếu không có dữ liệu, schema đã tồn tại hoặc đối chiếu thất bại. Nhật ký thành công chỉ ghi số lượng trại, ký gửi và giao dịch.
4. Sau khi kiểm đếm, gỡ `CNV_IMPORT_FROM_BLOB`, đặt `CNV_STORAGE=postgres` và triển khai lại. Bản dựng sẽ dừng nếu không đọc được dữ liệu nhập. Kiểm tra trại cũ, đơn hàng, ký gửi và lưu sau khi tải lại. Giữ Blob gốc làm bản sao lưu của thời điểm chuyển.
5. Nếu nhập thất bại và chưa có giao dịch mới bên PostgreSQL, gỡ cờ nhập và trở lại `CNV_STORAGE=blob`. Sau khi bắt đầu ghi vào PostgreSQL, khôi phục từ PostgreSQL để tránh mất dữ liệu mới.

## Kiểm thử

Chạy npm test để kiểm tra quy tắc. Đặt CNV_TEST_POSTGRES thành URL PostgreSQL **cục bộ** có quyền tạo cơ sở dữ liệu rồi chạy lại để kiểm thử đồng thời. Bài thử tự tạo và xóa một cơ sở dữ liệu biệt lập có tên ngẫu nhiên, dùng dữ liệu nhân tạo. Không đo mạng Vercel, tốc độ Supabase hay số người chơi trực tuyến thực tế.
