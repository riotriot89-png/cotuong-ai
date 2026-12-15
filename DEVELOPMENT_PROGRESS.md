# Tiến độ tích hợp

Đã thay nguồn cũ, dựng làng đầu tiên, điều khiển, tài khoản, kho, ruộng, đánh cá, giao hàng, chợ, xưởng, thuê thợ NPC và giao dịch ký gửi. Ba ca kiểm thử quy tắc kiểm tra đồng hồ, giao dịch, chi phí, quyền sở hữu và chống lặp.

Giai đoạn 1–3 mới triển khai một phần. Còn thiếu tùy biến nhân vật chi tiết, các vùng ngoài làng, động tác riêng, đồ họa cây trồng từng giai đoạn, vật nuôi, âm thanh, công ty nhiều ngành và hợp đồng lao động. Giai đoạn 4 mới có giao dịch bất đồng bộ. Chưa có đồng bộ vị trí, chat, bất động sản, ngân hàng. Giai đoạn 5–6 còn thiếu quản trị, sự kiện, sao lưu tự động, kiểm thử tải và thiết bị thật.

Ưu tiên tiếp theo là kiểm tra ghi đồng thời và khôi phục bản sao, chuyển lưu trữ sang PostgreSQL với migration kiểm đếm tiền và kho. Sau đó đưa vị trí sang máy chủ và bổ sung WebSocket theo vùng, dựa trên cùng ID người chơi. Hiện máy chủ chỉ kiểm tra thời gian tối thiểu giữa các điểm, chưa chứng thực quỹ đạo. Đừng coi các NPC là người thật.

Đã áp dụng mẫu C từ nhánh design/ui-review cho bản chính. Đã thử Chromium với cảm ứng mô phỏng ở 390 × 844, 844 × 390, 568 × 320 và với chuột ở 1280 × 800. Xoay giữa lúc nhập tên giữ nguyên nội dung. Cần kiểm tra thêm bàn phím ảo và thanh trình duyệt trên Safari iOS và Chrome Android thật.
