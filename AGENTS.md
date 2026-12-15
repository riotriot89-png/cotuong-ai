# Phối hợp gameplay và đồ họa

Bản Hồ Trăng đã tích hợp vào main. Khi cập nhật gameplay giữ lại các tệp và dòng nạp visuals.

- Đồ họa nằm trong visuals/ gồm lake.webp (nền hồ trăng), lake.css (HUD, bảng, nút), lake.js (sen, hào quang mặc định, chuyển động, hạt sáng, phản hồi ví và va chạm).
- index.html nạp lake.css sau art.css và lake.js sau game.js. build.sh chép visuals/ vào public/. Khi gộp thay đổi chỉ cần giữ các dòng này và tệp mới. Không thay nguyên bản index.html hoặc build.sh từ nhánh cũ.
- Gameplay tiếp tục ở game.js, rules.js, api/. Bản này giữ nguyên các tệp đó, dữ liệu, ID trang bị và cân bằng. Script đồ họa dùng chung canvas và vòng frame. Nó thay meditate khi nghỉ, bọc drawEmblem và duel, chuyển độ kiếp cho hàm gốc. Nếu đổi tên, chữ ký, chuyển sang module hoặc thay cấu trúc p, movie, palettes, worn, creature, sprite, glow, hãy cập nhật lake.js cùng lúc.
- Kiểm tra bằng bash build.sh và node test.cjs sau npm ci. Thử màn hình dọc, ngang, trang bị, cửa hàng, giảm chuyển động, PK và độ kiếp. Có thể tắt lớp mới bằng cách bỏ hai dòng nạp visuals trong index.html.

## Thú đồng hành
- Vân Hạc (1), Hải Dực (2), Thanh Giao (3) giữ nguyên tư thế bên phải nhân vật. Không bay hoặc đổi tư thế. Giữ riêng p.pet và p.mount.
- visuals/lake.js dùng boxes để chọn một hình từ visuals/spirits.webp và lưu sẵn hào quang tĩnh. Động phủ và cửa hàng dùng chung hàm spirit. Không nạp flight.webp.

## Bố cục và kinh tế linh thạch
- Nhân vật ở tâm ngang và vẽ trước mặt thú. CSS màn ngang thấp chuyển điều khiển về trái. Hào quang thú tĩnh, hào quang nhân vật tiếp tục theo trang bị.
- Theo yêu cầu tăng độ khó, rules.js dùng hourly = 60 + 12 × cấp Tụ linh trận + 6 × cảnh giới, cộng thưởng thú. goldCarry giữ phần lẻ theo mẫu số 360000 và đọc dust cũ. Không đổi số dư hiện có. Thời gian chưa thu dùng tốc độ mới. Tu vi vẫn tính mỗi 30 giây.
- Vốn mới 100, điểm danh 30, nhiệm vụ 10/25/35/50, thắng PK 8. Phí nâng cấp tăng bậc hai, đan độ kiếp dùng trialCost. Giữ đồng bộ game.js, test.cjs và rules.js. Shop ước lượng thời gian thiếu dựa trên giá thực và tốc độ hiện tại, không tính thưởng nhiệm vụ.

## Tiến trình thiên kiếp
- D.info tính stage từ tu vi đã thu. Sơ kỳ dưới 50%, Trung kỳ từ 50%, Viên mãn từ 100%. Giữ nguyên mốc need và tu vi dư. Chân Tiên là cấp cuối.
- D.act kiểm tra Viên mãn, thời gian ổn định và từ Anh Biến cần Lôi Ấn đã dùng hoặc đan trả bằng linh thạch. Cơ hội cơ bản giảm từ 86% đến 10%. Lôi Ấn cộng 15 điểm phần trăm, đan cộng 10. Thất bại mất 12–32% mốc need, cộng dồn 8 điểm phần trăm cho lần sau, đặt lại khi đột phá.
- Kết quả trial trả storm của cảnh giới trước đột phá. game.js dùng storm cho 3–9 đợt sét. Xem thử không thay đổi dữ liệu. Chạy node test.cjs để kiểm tra cả 11 lần chuyển cảnh giới.
- Hiệu ứng thiên kiếp trong game.js dùng thunderBank, strikePaths và stormScene. Đường sét được lưu theo kích thước và đợt đánh. Giữ đồng bộ mốc va chạm 1550 ms trong mỗi đợt 2500 ms với hiệu ứng kết giới.

## Thú, túi đồ và cộng đồng
- Giữ chỉ số cũ trong D.goods. Mã hàng 45–59 là 15 thú mới, 60–62 là Linh Chi, Ngọc Lộ, Thiên Thư. mountBonus theo mã thú 1–18, không nhân ID với 5. Mỗi lần chỉ dùng một thú cưỡi và một linh thú.
- visuals/fauna.webp gồm chín thú, fauna2.webp gồm sáu thú và ba linh thú. Trong lake.js dùng sheet và boxes cho cả shop và động phủ. Giữ tư thế tĩnh của thú cưỡi.
- market(3) mở túi đồ có bộ lọc. missions dùng sáu mục tiêu và lịch bảy lần nhận theo ngày Việt Nam, bỏ ngày không mất tiến độ. gifts tham chiếu chỉ số goods. Giữ tương thích tasks cũ.
- worldChat mở kênh thế giới sau đăng nhập. api/world.js dùng chat và messages, lưu 40 tin trong world, mỗi tin chứa thông tin nhân vật lúc gửi. Không gửi dữ liệu tài khoản trong bản tin. Chỉ tải lại khi hộp chat mở, mỗi 10 giây. Không bỏ trường messages khi cập nhật lưu trữ.
- Mở rộng D.goods đến 127 mục. ID hàng 63–79 linh thú, 80–99 vòng sáng, 100–114 ngoại hình skin, 115–126 khung avatar. Không sắp xếp lại mảng. petBonus theo ID linh thú 1–20. skin chỉ đổi diện mạo, không tác động chỉ số. Chat lưu skin và frame lúc gửi.
- visuals/masters.webp chứa 15 nhân vật mới. Giữ skinOrigins trong game.js đồng bộ với .look và .face trong visuals/lake.css, mỗi avatar căn riêng theo khuôn mặt. Giữ visuals/selves.webp cho Tuyết Hồ ở ô cuối. visuals/familiars.webp có 16 linh thú. Nhân vật dùng drawSkin khi thiền và độ kiếp, PK dùng replay.skins và actor với stance.webp, cast.webp (ô 16 mặc định). Đứng hoặc ngồi lưu cục bộ trong daoPose. celestial vẽ vòng 10–29. royalRim vẽ khung 17–28.
- Cửa hàng market() chỉ mua. market(3, filter) chỉ quản lý đồ đã có. restoreShelf giữ danh mục và vị trí cuộn. api/world.js xếp hàng ghi trong từng instance, giữ ifMatch giữa các instance.

## Khung và viền tên
- Giá mặc định và túi đồ giữ nguyên ID 0–126. ID 127–146 là frame 29–48, ID 147–171 là title 1–25. Viền tên độc lập với khung, không cộng chỉ số. Lưu title trong chat và dữ liệu bảng xếp hạng. Giữ titleArt để thoát ký tự tên người chơi.
- Chạy node balance.cjs để mô phỏng 54.000 trận, mỗi cặp hệ 2.000 trận ở mỗi mốc. Hàng là bên ra đòn trước, cột lần lượt Kiếm Tu, Thể Tu, Pháp Tu. Bên đi trước cùng hệ thắng 66,7–74%. Pháp Tu ở Phàm Nhân đi trước thắng 22,4% trước Kiếm Tu và 19,3% trước Thể Tu. Cần xem lại lượt đi trước và hiệu quả xuyên giáp khi phòng thủ thấp. Chưa sửa công thức PK.
- Không có thú hay tăng tốc, Phàm Nhân cấp trang bị 0 cần 40 phút để đủ tu vi. Anh Biến cấp trang bị 10 cần 58,14 giờ. Toái Niết cấp trang bị 30 cần 233,93 giờ, chưa tính thất bại. Ở Toái Niết với trang bị tối đa, tỷ lệ ban đầu 32% trước vật phẩm. Thu nhập thụ động ở ba mốc là 60, 216, 480 linh thạch/giờ. Viền tên rẻ nhất cần 30 giờ thu thụ động ban đầu. Không tính thưởng và giá quản trị.

## Thế giới và chiến đấu
- Bản mới thay thế số liệu PK cũ. Chạy node balance.cjs với 10.000 trận cho mỗi cặp hệ và ba mốc. Lượt đầu chọn ngẫu nhiên. Tỷ lệ bên khiêu chiến thắng khi cùng hệ và cùng trang bị 49,3–50,8%. Hàng là bên khiêu chiến. Cột theo Dao.paths. Không áp dụng tỷ lệ này cho các cặp khắc chế.
- Giữ nguyên 172 ID hàng và 3 hệ đầu. Thêm Ma Tu, Đan Tu, Ngự Thú. Kết quả trận lưu paths, pets, skins và turns. Không tính lại kết quả khi xem lịch sử. Nút Thế giới gọi adventure trong visuals/journey.js, nạp sau game.js và trước lake.js. visuals/lands.webp là lưới 3×3 theo Dao.lands.
- D.act là nơi duy nhất xử lý khám phá, nhiệm vụ, khảm, chế tạo, công pháp, tông môn, chiến trường và boss. ID ô trang bị từ 0 đến 5, mã ngọc là ô nhân 3 cộng loại. Ngày và tuần tính theo giờ Việt Nam. Boss tổng hợp raid của mọi nhân vật theo mốc 8 tiếng. Kho và điểm tông chiến nằm ở tông chủ. Tông môn và boss cần đăng nhập. Giữ các trường công khai trong api/world.js đồng bộ khi cập nhật.
- Client dùng UUID cho thao tác thay đổi nhân vật. Khi mất phản hồi, gửi lại cùng UUID. Máy chủ ghi 16 mã gần nhất trong u.receipts cùng phiên bản dữ liệu để tránh xử lý trùng. Không lưu mã vào hồ sơ công khai. Tệp thế giới vẫn dùng ifMatch. Chạy node test.cjs và bash build.sh trước khi triển khai.

## Săn quái và Trang bị
- Bản này thay cơ chế treo máy. D.hunt dùng chung cho xem trước và thanh toán qua explore. Không giới hạn số trận, nghỉ 8 giây giữa hai lượt. Sáu trận thắng đầu ngày Việt Nam thêm 50% tu vi và linh thạch, thêm nguyên liệu và danh vọng. Thua không trừ lượt thưởng. Treo máy và offline nhận 5% tốc độ cũ, tối đa 4 giờ. Không dùng lại mốc 24 giờ hay giới hạn 6 trận cũ.
- market, equipment và bộ lọc ở visuals/pavilion.js. Nạp sau journey.js. pavilion.css nạp sau lake.css. Giữ 172 ID và dữ liệu túi cũ. wild.webp gồm 9 quái theo chỉ số bản đồ, treasures.webp gồm 16 biểu tượng.
- relic giữ phẩm, enhance lưu cường hóa theo ô, socket giữ ngọc. D.upgrade trả chi phí và giới hạn. Kiểm tra trên máy chủ, không cho phân giải xuống dưới mức cường hóa. Khi đổi màn hình giữ selectedSlot và bộ lọc. world.js trả enhance trong hồ sơ công khai.

## Bản đồ, săn quái và viền cá nhân
- visuals/frontier.js cần nạp trước game.js để hiển thị viền khi tải nhân vật cũ. atlas.webp có 5 cột 6 hàng. Giữ wild.webp làm 9 mẫu cho 4 loại quái mỗi vùng. Explore chỉ nhận ID vùng đang đứng. Máy chủ chọn loại qua encounter sau khi kiểm tra điều kiện, trả replay.kind. D.foe cung cấp tỷ lệ gặp và tỷ lệ rơi riêng của từng vật phẩm. Săn tiếp dùng replay.land và chọn lại quái. D.keys bảo toàn thứ tự thành tích cũ.
- D.position và D.vital đọc thời gian máy chủ. trip lưu giờ đến, survival chỉ ảnh hưởng PvE. tracks dùng 4 bit cho mỗi vùng, đủ 15 tặng viền tên nhân vật. Túi 172–175 chứa thuốc, 176–205 là viền 26–55. Chỉ D.basic cho phép bán và chỉnh giá. Không xóa đồ người chơi từng mua.
- Mã smith và wearSet là bộ × 6 + ô. patterns giữ món đã tạo, sets giữ bộ đang mặc theo ô. Đồng bộ sets trong API hồ sơ. D.recipe, D.rareNeed và D.foe dùng chung cho giao diện và máy chủ. Admin thử bằng visuals/lab.js cục bộ, không ghi tài khoản. Chạy node test.cjs và bash build.sh.
- Viền cá nhân dùng honorArt trong visuals/frontier.js và frontier.css. ID 26–55 ứng với mẫu 0–29, ID 1–25 ứng với mẫu 30–54. Giữ enamel vì khung avatar vẫn sử dụng.
