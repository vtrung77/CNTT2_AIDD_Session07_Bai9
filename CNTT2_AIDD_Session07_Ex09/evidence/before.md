# Kiểm tra trước khi đổi quy tắc

Chạy ứng dụng gốc trong Chrome với cơ sở dữ liệu thử riêng. Dùng Phòng Sen, tài khoản Nam và ngày khác nhau cho từng lần đặt để loại trừ trùng lịch.

| Tiêu chí cũ | Phải thấy | Kết quả thực tế | Đánh giá |
|---|---|---|---|
| 1. Đặt mới từ 09:00 | Nhận 120 phút, từ chối 121 phút | [16/12 đến 11:00](01-old-120.png) trả 201. [17/12 đến 11:01](02-old-121.png) trả 400, báo tối đa 2 giờ và không thêm dòng. | Đạt |
| 2. Đặt mới từ 09:00 | Nhận 15 phút, từ chối 14 phút | [18/12 đến 09:15](03-old-15.png) trả 201. [19/12 đến 09:14](04-old-14.png) trả 400, báo ít nhất 15 phút và không thêm dòng. | Đạt |
| 3. Đổi lịch “Họp nhóm tuần” ngày 14/12/2026 | Từ chối 08:00–12:00, giữ 09:00–10:00 | PATCH trả 200. Sau khi tải lại, [lịch hiển thị 08:00–12:00](05-old-reschedule.png). | **Không đạt** |

SQLite xác nhận lịch số 1 có `cancelled_at` khác NULL và lịch số 6 đang giữ chỗ từ 08:00 đến 12:00. Nhánh đổi giờ chỉ kiểm tra thứ tự giờ và trùng phòng, bỏ qua `checkDuration`. Cần kiểm tra thời lượng trước khi hủy lịch cũ.

