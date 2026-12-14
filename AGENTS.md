# Phối hợp gameplay và đồ họa

Bản Hồ Trăng đã tích hợp vào main. Khi cập nhật gameplay giữ lại các tệp và dòng nạp visuals.

- Đồ họa nằm trong visuals/ gồm lake.webp (nền hồ trăng), lake.css (HUD, bảng, nút), lake.js (sen, hào quang mặc định, chuyển động, hạt sáng, phản hồi ví và va chạm).
- index.html nạp lake.css sau art.css và lake.js sau game.js. build.sh chép visuals/ vào public/. Khi gộp thay đổi chỉ cần giữ các dòng này và tệp mới. Không thay nguyên bản index.html hoặc build.sh từ nhánh cũ.
- Gameplay tiếp tục ở game.js, rules.js, api/. Bản này giữ nguyên các tệp đó, dữ liệu, ID trang bị và cân bằng. Script đồ họa dùng chung canvas và vòng frame. Nó thay meditate khi nghỉ, bọc drawEmblem và duel, chuyển độ kiếp cho hàm gốc. Nếu đổi tên, chữ ký, chuyển sang module hoặc thay cấu trúc p, movie, palettes, worn, creature, sprite, glow, hãy cập nhật lake.js cùng lúc.
- Kiểm tra bằng bash build.sh và node test.cjs sau npm ci. Thử màn hình dọc, ngang, trang bị, cửa hàng, giảm chuyển động, PK và độ kiếp. Có thể tắt lớp mới bằng cách bỏ hai dòng nạp visuals trong index.html.

## Thú đồng hành
- Khi p.mount có giá trị, nhân vật vẫn ngồi thiền. Vân Hạc (1), Hải Dực (2), Thanh Giao (3) bay qua tiền cảnh, vòng ra sau rồi nghỉ bên phải. Không vẽ thú dưới người. p.pet vẫn là linh thú riêng. Giữ ID trang bị, chỉ số và cơ chế sở hữu hiện có.
- visuals/lake.js dùng visuals/spirits.webp gồm ba hàng theo ID, ba tư thế mỗi hàng. Hàm spirit dùng chung cho động phủ và beastPreview trong cửa hàng. Giữ đường dẫn này khi sửa build. Khi thêm loài, cập nhật boxes và chuyển động tương ứng.
- visuals/flight.webp chứa chín tư thế bay. Hàm soaring vẽ theo đồng hồ meditate. Giữ thứ tự lớp trước và sau nhân vật. Chế độ giảm chuyển động chỉ hiện tư thế nghỉ. Khi thêm loài mới, bổ sung cells, tones và chu kỳ bay.
