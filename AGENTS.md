# Phối hợp gameplay và đồ họa

Bản Hồ Trăng đã tích hợp vào main. Khi cập nhật gameplay giữ lại các tệp và dòng nạp visuals.

- Đồ họa nằm trong visuals/ gồm lake.webp (nền hồ trăng), lake.css (HUD, bảng, nút), lake.js (sen, hào quang mặc định, chuyển động, hạt sáng, phản hồi ví và va chạm).
- index.html nạp lake.css sau art.css và lake.js sau game.js. build.sh chép visuals/ vào public/. Khi gộp thay đổi chỉ cần giữ các dòng này và tệp mới. Không thay nguyên bản index.html hoặc build.sh từ nhánh cũ.
- Gameplay tiếp tục ở game.js, rules.js, api/. Bản này giữ nguyên các tệp đó, dữ liệu, ID trang bị và cân bằng. Script đồ họa dùng chung canvas và vòng frame. Nó thay meditate khi nghỉ, bọc drawEmblem và duel, chuyển độ kiếp cho hàm gốc. Nếu đổi tên, chữ ký, chuyển sang module hoặc thay cấu trúc p, movie, palettes, worn, creature, sprite, glow, hãy cập nhật lake.js cùng lúc.
- Kiểm tra bằng bash build.sh và node test.cjs sau npm ci. Thử màn hình dọc, ngang, trang bị, cửa hàng, giảm chuyển động, PK và độ kiếp. Có thể tắt lớp mới bằng cách bỏ hai dòng nạp visuals trong index.html.

## Thú đồng hành
- Vân Hạc (1), Hải Dực (2), Thanh Giao (3) giữ nguyên tư thế bên phải nhân vật. Không bay hoặc đổi tư thế. Giữ riêng p.pet và p.mount.
- visuals/lake.js dùng boxes để chọn một hình từ visuals/spirits.webp và lưu sẵn hào quang tĩnh. Động phủ và cửa hàng dùng chung hàm spirit. Không nạp flight.webp.
