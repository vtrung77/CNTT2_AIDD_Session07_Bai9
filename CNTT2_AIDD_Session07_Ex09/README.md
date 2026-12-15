# CNTT2 · Session 07 · Bài 09

Phòng Mai cho phép đặt và đổi lịch từ 15 phút đến 4 giờ. Phòng Sen và Phòng Trúc giữ mức từ 15 phút đến 2 giờ. Lịch đã đặt vẫn giữ nguyên. Khi chủ lịch yêu cầu đổi giờ, hệ thống kiểm tra khoảng giờ mới theo phòng của lịch gốc.

## Kết quả trên Chrome

| Phòng | Thao tác | Thời lượng | Phải thấy | Thấy |
|---|---|---|---|---|
| Mai | Đặt mới ngày 16/12/2026, 09:00–13:00 | 4 giờ | Thành công | [Đã đặt phòng](evidence/06-mai-240.png), HTTP 201. Lịch mới xuất hiện trong “Lịch của tôi”. |
| Sen | Đổi lịch ngày 14/12/2026 từ 09:00–10:00 sang 08:00–10:01 | 2 giờ 1 phút | Từ chối, lịch cũ còn | [Mỗi lịch dài tối đa 2 giờ](evidence/07-sen-121.png), HTTP 400. Trong SQLite, lịch số 1 vẫn có `cancelled_at` bằng NULL và không có dòng thay thế. |

Sau khi tải lại, cả lịch gốc của Sen và buổi đào tạo 4 giờ của Mai đều hiển thị đúng giờ.

![Danh sách lịch sau khi tải lại](evidence/08-after-reload.png)

## Trình tự thực hiện

1. [Kiểm tra bản cũ](evidence/before.md) đạt 2/3 tiêu chí. Đổi giờ ở Sen thành 4 giờ đã hủy lịch cũ và tạo lịch mới sai quy định.
2. [Sửa spec](app/docs/specs/duration-limit.md) theo [tin nhắn của chị Linh](app/docs/change-request.md) và chốt trường hợp chủ động đổi giờ lịch cũ.
3. [Lập lại plan](app/docs/plans/duration-limit.md) để sửa cả lỗi đổi giờ.
4. Dùng [hàm kiểm tra chung](app/server/duration.js) trong [hai nhánh API](app/server/index.js) trước khi ghi dữ liệu.
5. [Kiểm thử API](app/test/duration.test.js) đạt 8/8 nhóm, bao gồm hai biên, chênh lệch một phút, lịch cũ quá dài và trường hợp đổi giờ sai phòng. Kiểm tra trên Chrome bằng Playwright và chạy bản dựng Vite thành công.

Xem [nhật ký giao việc](ai-log.md) và [ảnh minh chứng](evidence/).

## Chạy và kiểm tra

Dùng Node.js 22.13 trở lên. Từ thư mục chứa tệp này, chạy lần lượt khi cổng 5191 đang trống.

```sh
cd app
npm ci
node --test
npm run build
```

Bộ kiểm thử tự tạo và dọn cơ sở dữ liệu tạm. Để thử giao diện, mở hai cửa sổ terminal trong `app`, chạy `npm run server` ở cửa sổ thứ nhất và `npm run dev` ở cửa sổ thứ hai. Mở [ứng dụng](http://localhost:5190) rồi thử hai ca trên với dữ liệu ban đầu. Dùng `npm run show:bookings` để kiểm tra các dòng lịch.

