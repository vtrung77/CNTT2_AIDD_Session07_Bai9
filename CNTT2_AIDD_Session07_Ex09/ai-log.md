# Nhật ký giao việc

## 1. Lời giao đã dùng

Ba dòng đầu trích nguyên văn từng phần của đề. Dòng cuối là lời giao cho agent triển khai sau khi cập nhật spec và plan. Codex kiểm tra độc lập bằng Chrome, API và SQLite.

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Thử đủ ba tiêu chí của spec cũ, ghi tiêu chí không đạt. | [Biên bản trước khi sửa](evidence/before.md) ghi nhận tiêu chí 1 và 2 đạt, tiêu chí 3 không đạt. | Đặt 120, 121, 15 và 14 phút vào bốn ngày riêng. Đổi lịch Sen sang 08:00–12:00 rồi tải lại. SQLite cho thấy lịch gốc đã bị hủy. |
| 2 | Cùng agent sửa spec theo tin nhắn mới. Chốt thêm ít nhất một trường hợp tin nhắn chưa nói (ví dụ chuyện gì xảy ra với lịch dài đã có). | [Spec](app/docs/specs/duration-limit.md) quy định mức trần theo phòng và cách xử lý lịch cũ khi đổi giờ. | Đối chiếu tin chị Linh với AC1–AC5, kiểm tra cả hai thao tác và mức tối thiểu 15 phút của spec cũ. |
| 3 | Lập lại plan, có cả việc sửa chỗ không đạt ở bước 1. | [Plan](app/docs/plans/duration-limit.md) nêu vị trí cần kiểm tra trước giao dịch và cách thử lại. | Đối chiếu bước 2 của plan với tiêu chí cũ số 3, kiểm tra có ca xác nhận lịch gốc còn nguyên. |
| 4 | Sửa app/server/duration.js và app/server/index.js theo spec và plan mới trong app/docs. Dùng chung kiểm tra thời lượng khi đặt và đổi giờ, lấy phòng gốc cho đổi giờ, giữ nguyên giao dịch và dữ liệu cũ. Chỉ sửa hai tệp này, không commit, không sửa bản nộp. Kiểm nhanh hàm ở các mốc biên rồi báo kết quả. Tôi sẽ tự kiểm API và giao diện. | Agent sửa hai nhánh API và báo 36 lượt kiểm hàm đạt với mã phòng dạng số và chuỗi. | Chạy riêng 8 nhóm [kiểm thử API](app/test/duration.test.js), kiểm tra dữ liệu trước và sau mỗi lần từ chối. [Hai ca giao diện](README.md#kết-quả-trên-chrome) đều đạt. Bản dựng Vite thành công. |

## 2. Quyết định đã chốt

| Tình huống | Bạn chọn | Lý do |
|---|---|---|
| Chị Linh chỉ nói “cho đặt” | Áp dụng giới hạn theo phòng cho cả đặt mới và đổi giờ. | Spec cũ bao gồm cả hai thao tác. Nếu bỏ qua đổi giờ thì vẫn có thể giữ phòng quá lâu. |
| Lịch cũ dài hơn quy định | Giữ nguyên và tiếp tục giữ chỗ. Nếu chủ lịch đề nghị đổi giờ, kiểm tra khoảng giờ mới theo phòng gốc. | Tôn trọng lịch đã xác nhận và áp dụng quy tắc hiện hành cho thay đổi mới. |
| Thời lượng đúng bằng giới hạn | Nhận 15 phút ở cả ba phòng, 120 phút ở Sen và Trúc, 240 phút ở Mai. | Các mốc tối thiểu và tối đa đều được phép. |

## 3. Một chỗ agent làm lệch, làm thiếu hoặc tự đoán

- **Điều agent tự suy luận** là lịch Sen 3 giờ đã có vẫn được giữ, nhưng nếu chủ lịch dời sang khung 3 giờ khác thì hệ thống phải từ chối.
- **Cách phát hiện** là đọc lại [tin chị Linh](app/docs/change-request.md). Tin nhắn yêu cầu giữ lịch đã đặt nhưng chưa nói đến lúc chủ lịch yêu cầu đổi giờ.
- **Cách xử lý và kiểm lại** là ghi quyết định này vào AC5 trước khi sửa code. Tạo lịch Sen 08:00–11:00 trong SQLite thử trước khi chạy API. Lịch vẫn hiện và chặn đặt trùng. Đổi sang 13:00–16:00 trả 400, dữ liệu giữ nguyên. Đổi sang 13:00–15:00 trả 200, lịch cũ được đánh dấu hủy và có một lịch mới.

