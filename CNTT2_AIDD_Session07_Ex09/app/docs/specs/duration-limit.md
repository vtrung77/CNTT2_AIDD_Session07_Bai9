# Giới hạn thời lượng một lịch theo phòng

Theo [yêu cầu của chị Linh](../change-request.md), Phòng Mai cần đủ thời gian cho một buổi đào tạo. Phòng Sen và Phòng Trúc giữ giới hạn cũ.

## Quy tắc

Áp dụng cho cả **đặt mới** và **đổi giờ**. Tính số phút từ giờ bắt đầu đến giờ kết thúc trong cùng ngày. Chấp nhận cả hai đầu mút.

| Phòng | Tối thiểu | Tối đa |
|---|---|---|
| Mai | 15 phút | 4 giờ (240 phút) |
| Sen | 15 phút | 2 giờ (120 phút) |
| Trúc | 15 phút | 2 giờ (120 phút) |

- Khi đặt mới, xét phòng đã chọn. Khi đổi giờ, xét phòng của lịch gốc. Giữ nguyên phòng, ngày, người đặt và nội dung.
- Nếu quá ngắn hoặc quá dài, báo bằng tiếng Việt, nêu rõ mức tối thiểu hoặc tối đa tương ứng. Không thêm lịch, không hủy hoặc sửa lịch gốc.
- Không tự động sửa, rút ngắn hoặc hủy các lịch đã đặt. Lịch cũ quá giới hạn vẫn hiển thị và giữ chỗ nếu chưa hủy.
- **Chốt thêm khi chủ lịch chủ động đổi giờ một lịch cũ quá dài.** Khoảng giờ đề xuất phải theo giới hạn hiện tại của phòng, kể cả khi chỉ dời giờ bắt đầu và giữ nguyên thời lượng. Nếu bị từ chối, lịch cũ vẫn có hiệu lực.
- Giữ quy tắc chống trùng phòng. Khi đổi thành công, đánh dấu hủy lịch gốc và thêm lịch mới trong cùng giao dịch. Không giới hạn tổng thời lượng theo người.

## Tiêu chí nghiệm thu

Các ca độc lập dùng khung giờ trống, trừ ca kiểm tra trùng lịch.

| Mã | Thao tác | Kết quả mong đợi |
|---|---|---|
| AC1 | Đặt mới và đổi giờ Phòng Mai từ 09:00 | Đến 13:00 thành công. Đến 13:01 bị từ chối, báo tối đa 4 giờ. |
| AC2 | Đặt mới và đổi giờ Phòng Sen, Phòng Trúc từ 09:00 | Đến 11:00 thành công. Đến 11:01 bị từ chối, báo tối đa 2 giờ. |
| AC3 | Đặt mới và đổi giờ ở từng phòng từ 09:00 | Đến 09:15 thành công. Đến 09:14 bị từ chối, báo ít nhất 15 phút. |
| AC4 | Đổi lịch Sen 09:00–10:00 sang 08:00–10:01 hoặc 08:00–12:00 | Cả hai lần đều bị từ chối. Tải lại vẫn còn đúng lịch 09:00–10:00, không có lịch thay thế. |
| AC5 | Có sẵn lịch Sen 3 giờ trước khi áp dụng quy tắc | Lịch vẫn hiện và chặn đặt trùng. Dời sang 3 giờ khác bị từ chối, lịch cũ giữ nguyên. Đổi sang 2 giờ trống thành công. |
