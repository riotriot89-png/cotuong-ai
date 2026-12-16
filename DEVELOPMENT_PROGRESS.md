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
