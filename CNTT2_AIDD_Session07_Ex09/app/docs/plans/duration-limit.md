# Kế hoạch cập nhật giới hạn thời lượng

Căn cứ vào [spec theo phòng](../specs/duration-limit.md) và [kết quả kiểm bản cũ](../../../evidence/before.md). Tiêu chí cũ số 3 không đạt vì nhánh đổi giờ bỏ qua kiểm tra thời lượng. Hai tiêu chí đặt mới đã đạt cần được kiểm lại.

| Bước | Tệp hoặc phạm vi | Việc cần làm | Cách kiểm |
|---|---|---|---|
| 1 | `server/duration.js` | Dùng chung một hàm nhận mã phòng và hai mốc giờ. Mã 3 là Mai. Xử lý cả mã dạng chuỗi từ biểu mẫu và số từ SQLite. Giữ tối thiểu 15 phút, chọn trần 240 hoặc 120 phút và báo đúng số giờ. | Thử 14, 15, 120, 121, 240 và 241 phút theo phòng. |
| 2 | `server/index.js` | Khi đặt mới, truyền mã phòng đã chọn. **Sửa lỗi tiêu chí cũ số 3** bằng cách kiểm tra giờ đề xuất với mã phòng đọc từ lịch đang hoạt động, trước kiểm tra trùng và trước giao dịch hủy/thêm. Không cập nhật hàng loạt dữ liệu cũ. | AC1–AC4. Lỗi thời lượng trả 400, không thay đổi bất kỳ dòng lịch nào. Đổi hợp lệ vẫn hủy mềm và thêm đúng một lịch. |
| 3 | `test/duration.test.js` | Thử API với SQLite riêng cho cả ba phòng, cả hai thao tác. Tạo sẵn một lịch Sen 3 giờ để thử quy tắc lịch cũ. | Chạy `node --test` trong `app`. Đối chiếu cả mã HTTP, thông báo và dữ liệu sau thao tác theo AC1–AC5. |
| 4 | Giao diện và bản dựng | Kiểm tra từ trình duyệt, chụp ảnh, tải lại danh sách rồi đối chiếu SQLite. | Mai đặt 09:00–13:00 thành công. Sen đổi 09:00–10:00 sang 08:00–10:01 bị từ chối và lịch cũ còn nguyên. Chạy `npm run build`. |
