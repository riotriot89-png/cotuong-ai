# Kinh tế thử nghiệm

Xu chỉ dùng trong game, không quy đổi ra tiền thật.

Lúa giống 9.000 Xu. Mỗi vụ cần 29 thể lực và chờ 90 giây sau tưới. Thu 6 kg, thêm 1 kg mỗi 5 vụ đến tối đa 9 kg. Thể lực phục hồi 1 điểm mỗi 5 giây hoặc về nhà nghỉ. Chuyến giao hàng trả 12.500 Xu sau ít nhất 9 giây. Thả lưới 18 giây thu 2 cá.

Xưởng tốn 165.000 Xu. Mỗi mẻ đổi 6 kg lúa thành 4 kg gạo sau 42 giây, tốn 5.000 Xu và 14 thể lực. Thuê thợ mất 25.000 Xu, thêm 4.000 Xu mỗi mẻ, giảm thời gian còn 12 giây và miễn thể lực.

Mỗi kg lúa hoặc gạo bán cho chợ tăng cung một đơn vị. Cung giảm một đơn vị mỗi phút không bán. Giá chuẩn của lúa từ 2.200 đến 4.800 Xu, gạo từ 11.500 đến 17.300 Xu. Chỉ thương lái mua nông sản, tại chợ hoặc qua đơn điện thoại. Chưa có kiểm thử lạm phát dài hạn. Đặc biệt cần cân bằng thu nhập giao hàng và chi phí nghỉ ngơi trước khi mở rộng.

## Quy định sử dụng

Bỏ Phố Về Quê là trò chơi miễn phí, phi lợi nhuận. Xu chỉ dùng để chơi. Trò chơi không hỗ trợ nạp, rút, đổi Xu hoặc vật phẩm thành tiền thật. Không mua bán bằng tiền thật giữa người chơi. Giữ phần thưởng và trang phục trong hệ thống tiến trình miễn phí.

## Trồng trọt và chăn nuôi

Mỗi ô có một lượt riêng. Lúa dùng giống trong kho. Bắp tốn 7.000 Xu, chờ 70 giây, thu 5 kg với giá chuẩn 4.000 Xu/kg. Cà chua tốn 11.000 Xu, chờ 110 giây, thu 8 kg với giá chuẩn 4.200 Xu/kg. Thời gian tính từ khi tưới. Đổi 2 kg bắp và 6 thể lực lấy 2 lít sữa và 4 quả trứng sau 60 giây. Giá chuẩn của sữa 5.300 Xu/lít, trứng 2.400 Xu/quả.

## Đất và sản xuất riêng

Mở rộng từ 24 đến 96, mỗi lượt thêm 4 ô mỗi chiều. Lượt thứ n tốn 15.000 × n² Xu. Giá đặt mới và kích thước nằm trong shared/land.js. Tối đa 96 luống, 1.200 vật thể tính cả đồ đã cất. Nếu đạt giới hạn vật thể, người chơi vẫn có thể xây kho lần đầu. Dời, đổi hướng và cất không mất phí. Không bán lại công trình.

| Nguồn | Bắp mỗi lượt | Giây | Sản phẩm |
|---|---:|---:|---|
| Xoài | 0 | 240 | 3 xoài |
| Dừa | 0 | 300 | 2 dừa |
| Ao cũ đang nuôi | 1 | 100 | 3 cá |
| Gà | 1 | 60 | 5 trứng |
| Bò | 2 | 100 | 4 sữa |
| Heo | 1 | 80 | 3 phân hữu cơ |
| Vịt | 1 | 75 | 5 trứng vịt |
| Ong | 0 | 150 | 2 hũ mật |

Mỗi lượt dùng 5 thể lực. Nâng cấp một lần với giá bằng giá xây ban đầu, tăng 50% sản lượng và làm tròn lên. Giá chuẩn của xoài 3.800 Xu, dừa 3.600 Xu và phân hữu cơ 1.800 Xu. Chuồng tập thể tại làng vẫn có quy tắc riêng.

## Thu mua theo phiên

Mỗi 90 giây, ba thương lái báo giá cho 51 loại hàng. Dì Sáu chuộng ngũ cốc, Chú Bảy chuộng cá và hàng chăn nuôi, Chị Đào chuộng rau quả. Giá từng mặt hàng lên xuống theo chu kỳ, lệch pha với nhau. Người chuyên mua thường trả cao hơn và mua 12–21 đơn vị, người khác mua 5–14. Đơn giá được làm tròn tới 50 Xu. Giá chuẩn lúa, gạo và cá có thể thay đổi trong phiên. Máy chủ kiểm tra lại giá, phiên, phiên bản dữ liệu, lượng tồn và hạn mức riêng của từng nông trại trước khi chốt.

Vốn lưu bằng số Xu nguyên cho tổng lượng tồn từng mặt hàng. Mỗi lần xuất kho lấy phần chi phí tương ứng theo giá vốn bình quân, giữ phần chênh lệch làm tròn trong kho. Lãi hoặc lỗ bằng tiền bán trừ vốn của lượng đã bán. Không tính công lao động, mua đất và xây dựng. Giống tặng và bốn luống tặng có vốn bằng 0.

- Vốn cây trồng gồm giống và phân đã bón. Thức ăn chuyển sang vốn sản phẩm chăn nuôi. Đàn vật nuôi chung chia đều chi phí cho hai nhóm sữa và trứng.
- Gạo nhận cả vốn lúa và phí xay. Lô cũ trả lại 6 kg lúa và vốn gốc khi chủ trại nhận trong Túi đồ.
- Khi hàng cũ thiếu dữ liệu chi phí, giá vốn của cả mặt hàng giữ trạng thái chưa rõ tới khi xuất hết. Đợt nhập mới sau đó được tính lại bình thường.


## Vườn rau và bếp làng

Có 27 loại cây trồng theo luống. Xem shared/rice.js để tra giá gieo, thời gian và sản lượng. Thỏ dùng 2 kg cà rốt để cho 3 cuộn len sau 95 giây. Dê dùng 2 kg bắp cải để cho 4 lít sữa dê sau 115 giây. Chăn nuôi chuyển vốn thức ăn vào sản phẩm.

| Món | Nguyên liệu mỗi mẻ | Sản lượng | Giây | Thể lực mỗi phần |
|---|---|---|---:|---:|
| Bánh mì | 3 kg lúa mì | 3 ổ | 30 | 16 |
| Mứt dâu | 2 kg dâu tây và 1 hũ mật | 2 hũ | 50 | 30 |
| Súp rau củ | 1 kg mỗi loại cà rốt, khoai tây và bắp cải | 2 bát | 35 | 22 |

Mỗi mẻ dùng 4 thể lực. Vốn món ăn bằng tổng vốn nguyên liệu, giữ trạng thái chưa rõ nếu có nguyên liệu chưa rõ vốn. Món có thể bán theo giá thương lái hoặc dùng để hồi thể lực đến tối đa 100.

## Ao, kho và nhà

Ao giá 14.000 Xu. Mỗi mẻ chọn một trong tám loại cá, tôm càng hoặc cua đồng. Xem shared/orchard.js để tra thức ăn, sản lượng, thời gian và giá chuẩn từng giống. Hàng mang vốn thức ăn như chăn nuôi.

Kho tại nhà có 48 chỗ. Xây và nâng kho lần lượt lên 96, 160, 256, 384, 576 chỗ với phí 22.000, 48.000, 100.000, 190.000, 320.000 Xu. Mỗi đơn vị hàng hoặc giống chiếm một chỗ. Lô ký gửi cũ chưa nhận giữ chỗ cho 6 kg. Tài khoản cũ vượt hạn mức vẫn giữ hàng và có thể bán. Vật trang trí cất riêng.

Nhà vườn giá 38.000 Xu, nâng lên nhà lầu thêm 85.000 Xu. Số người có thể thuê cùng lúc tăng từ 1 lên 2 rồi 3. Một ca dài 15 phút thực và tốn 6.800–11.000 Xu. Chuyên môn rút ngắn 22–40% thời gian, điểm yếu kéo dài 10%. Cộng các tỷ lệ rồi giới hạn mức giảm ở 50%, làm tròn theo giây. Hạnh còn giảm thể lực gặt lúa và lúa mì từ 10 xuống 5.

Điện thoại có 6 đơn mỗi phiên 90 giây. Khoảng 80% số đơn cộng 6–15% so với giá cao nhất của ba thương lái, còn lại ngang giá. Mỗi đơn giao một lần tại trại, độc lập với hạn mức thương lái. Giá đơn lúa và gạo chịu ảnh hưởng của cung như giá chợ.

## Thời tiết

Trong mỗi chu kỳ 10 phút, cảnh báo trước 60 giây rồi sự kiện kéo dài 90 giây. Bốn lượt thu hoạch đầu từ khi áp dụng tính năng được miễn. Người chơi có thể đợi hoặc dùng 6 thể lực phòng tránh cả đợt. Không mất hàng trong kho hoặc mất cây do vắng mặt.

| Đợt | Tác động khi thao tác | Phòng tránh lâu dài |
|---|---|---|
| Bão | Tưới làm chậm chín 20 giây | Nhà vườn hoặc nhà lầu |
| Ngập | Cuốc tốn thêm 4 thể lực | Nhà lầu |
| Hạn | Tưới tốn thêm 5 thể lực | Giếng |
| Sâu | Thu ít hơn 1 kg mỗi luống | Thả bọ rùa từng đợt |

## Cấp nông trại và EXP

- Trại chưa có trường xp bắt đầu với 0 EXP. Cấp L yêu cầu 300 × (L − 1)² EXP tích lũy, tối đa cấp 17. Mỗi lượt thu thành công nhận EXP của cây, không phụ thuộc số kg. Thu nhiều luống cộng từng cây. Không cộng khi gieo, bán, thu thất bại hoặc gửi lại thao tác.
- Cấp 2 mở ổi ở 300 EXP. Cấp 17 mở sầu riêng ở 76.800 EXP. Mỗi giống trái cây mới cho 6 kg trước thiên tai. Thời gian gốc từ 4 đến 35 phút. Các giống này chung nhịp giá, giảm biên độ để giữ thứ tự giá theo cấp trong cùng báo giá. Ở giá chuẩn, lãi sau tiền giống tăng từ 7.550 đến khoảng 9.171 Xu mỗi phút mỗi luống, chưa tính công, giảm thời gian hoặc thiên tai. Xem shared/rice.js để tra từng giống.
