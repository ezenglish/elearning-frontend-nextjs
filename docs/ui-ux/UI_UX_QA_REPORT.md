# Báo cáo kiểm tra UI/UX

Ngày 27/12/2026. **Chạy với API giả lập trên máy, chưa chạy với backend thật.** Trình duyệt là Chrome headless; chưa thử trên điện thoại thật, Safari hay Firefox.

## Kết quả

| Kiểm tra | Trước | Sau |
|---|---|---|
| TypeScript `tsc --noEmit` | Đạt | Đạt |
| ESLint | 121 (65 lỗi, 56 cảnh báo) | 114 (62 lỗi, 52 cảnh báo) |
| `tests/axios-auth.test.mjs` | Đạt | Đạt |
| `tests/result-contract.test.mjs` | Đạt | Đạt 4/4 |
| `next build` | Chưa chạy | Đạt, trên bản sao của dự án |
| 35 kiểm tra tương tác | Chưa có | Đạt 35/35 trên bản production |

`next build` ngay trong thư mục dự án báo `EPERM` vì `.next/build` thuộc quyền Administrators (tạo ngày 26/12). Đây là vấn đề quyền trên máy. Cách xử lý: xóa `.next` từ terminal chạy quyền Administrator rồi build lại.

Sau lượt kiểm tra tương tác, còn một lần đổi màu chữ trên nền xanh nhạt ở 9 file. Lần này đã chạy lại TypeScript, ESLint, test và build; chưa chụp lại màn hình.

## Route và màn hình

50 màn hình được mở ở 1440, 1024, 768 và 390px: không tràn ngang, mỗi trang đúng một h1, không còn nút thiếu nhãn, không có lỗi console. Ba route chuyển hướng (`student/schedule/[classId]`, `teacher/schedule/[classId]`, `teacher/exam-management`) được kiểm tra ở 1440 và 390px.

- **Công khai:** trang chủ, đăng nhập, đăng ký, quên và đặt lại mật khẩu.
- **Học viên:** tổng quan, lớp học, chi tiết lớp, lịch, buổi học, bộ đề, chi tiết bộ đề, thi thử, luyện tập, kết quả, xem lại, bài tập, hồ sơ, đổi mật khẩu, trang dự phòng, 8 màn hình flashcard.
- **Giảng viên:** tổng quan, lớp, chi tiết lớp, lịch, học viên, khóa học, tạo khóa, chi tiết khóa, bài tập buổi học, bộ thẻ, tạo và chi tiết bộ thẻ, ngân hàng đề, chi tiết đề, bộ đề, chi tiết bộ đề, thống kê, tạo bài tập.
- **Quản trị:** tổng quan, thông báo.

## Tương tác đã kiểm tra

- **Công khai và phân quyền (13):** menu điện thoại mở và đóng bằng Esc, câu hỏi mẫu, FAQ, sai mật khẩu, form đăng ký trống, đăng nhập chuyển đúng trang cho 3 vai trò, học viên không vào được khu giảng viên và quản trị, khách bị đưa về đăng nhập, đăng xuất.
- **Học viên (12):** ngăn menu và Esc, chọn part và Esc, trả lời và xác nhận nộp trong phòng thi, hủy nộp, nộp bài tập ra kết quả, lật thẻ, học theo câu hỏi, viết, ghép cặp, chuyển tháng.
- **Giảng viên (10):** tab lớp, tạo lớp, menu buổi học, thêm buổi, thu gọn và xác nhận xóa bài tập, menu bộ thẻ, thêm từ, tạo bộ đề, công tắc xuất bản, mở buổi từ lịch.

## Chưa kiểm tra

- Lưu, tải file, import Excel/ZIP, nghe audio và Google login với backend thật.
- Kéo thả sắp xếp sau khi sửa giao diện.
- Trình đọc màn hình và đo tự động toàn bộ độ tương phản. Chỉ tính các cặp màu chính; chữ `#2B6BF3` trên nền trang `#F8F9FA` đạt 4,43:1, thấp hơn ngưỡng 4,5:1 một chút ở vài liên kết nhỏ.

## Vấn đề có sẵn, chưa sửa

1. `exam-management/assignments/[id]`: bảng câu hỏi là dữ liệu viết cứng (đã ghi chú trên giao diện); nhập đề và Xem/Sửa/Xóa từng câu không làm gì; hộp xuất đề chỉ đóng lại.
2. Danh sách đề: "Nhập từ Excel" chỉ đóng hộp thoại.
3. 62 lỗi ESLint còn lại, chủ yếu là `any` và `setState` trong effect.
4. Trang chủ có nội dung cần bạn xác nhận: 50.000+ học viên, 4.9/5, 92%, 120+ quốc gia, tên Microsoft/Shopify/Stripe/Notion/HubSpot, nhận xét của "Emma Watson", dùng thử 7 ngày, hủy trong trang tài khoản.
5. Hai gói 1 kèm 1 có cùng giá 4.500.000đ.
6. Tài liệu dùng lẫn ba tên FluentPath, EZE và EasyEnglish.

## Ảnh chụp

Hàng trên ghi tên màn hình; `truoc` là trước, `sau` là sau.

![Công khai và học viên](screenshots/before-after-public-student.jpg)
![Phòng thi và giảng viên](screenshots/before-after-exam-teacher.jpg)
![Điện thoại](screenshots/before-after-mobile.jpg)
![Tablet, công khai và học viên](screenshots/tablet-768-public-student.jpg)
![Tablet, giảng viên và quản trị](screenshots/tablet-768-teacher-admin.jpg)
![1024px](screenshots/laptop-1024.jpg)
![390px](screenshots/mobile-390.jpg)
