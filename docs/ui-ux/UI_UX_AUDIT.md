# Kiểm tra UI/UX trước khi thiết kế lại

Đo trên commit `ac35a5c`. Nguồn đối chiếu: `DESIGN.md`, `DESIGN_SYSTEM.md`, `ROUTES.md`, `roadmap/reports/UI-REDESIGN-*`. Không tìm thấy `system_design.md`. `DESIGN_SYSTEM.md` mô tả bộ "FluentPath" (`#2563EB`, Geist) không còn khớp với code.

## Vấn đề toàn hệ thống

| Mức | Vấn đề | Bằng chứng |
|---|---|---|
| Cao | Nhiều sắc xanh cùng làm màu chính | `#2B6BF3` 115 lần, `#2B59FF` 96, `#00A8F3` 17, `#3B82F6` 13 |
| Cao | `Button` có các kiểu default, secondary, ghost, destructive không có màu | `components/ui/button.tsx` |
| Cao | Navbar không có menu trên điện thoại | `components/Navbar.tsx` |
| Cao | Header làm bài tập (thời gian, nút nộp) bị Navbar che | `/homework/[id]` |
| Cao | Phòng thi trên điện thoại vẫn chia 2 cột, header chồng chữ | `/mock/[attemptId]` ở 390px |
| Cao | Số liệu giả hiển thị như thật | flashcard, bộ thẻ của giảng viên |
| Vừa | Trang luyện đề không có điều hướng về dashboard | `practice-tests` |
| Vừa | h1 thiếu ở mock, practice, change-password; lặp ở 22 trang | quét bằng script |
| Vừa | Nút chỉ có icon không có nhãn, emoji và ký tự làm icon | nhiều trang giảng viên |
| Vừa | Trộn tiếng Anh và tiếng Việt | flashcard, quản lý đề, trang quản trị |
| Vừa | Hai khối bảng giá trùng nội dung, nhiều nút không dẫn đi đâu | trang chủ |
| Thấp | Bo góc, độ đậm chữ và gradient dùng tùy ý | `font-black` 106 lần, `rounded-3xl` 34, gradient ở 16 file |

## Theo khu vực

- **Công khai:** thông điệp chung chung, ảnh kho, hai bảng giá; form thiếu liên kết lỗi với ô nhập.
- **Học viên:** luồng thi rời khỏi hệ thống giao diện, flashcard dùng gradient và tiếng Anh, trạng thái rỗng bị thay bằng dữ liệu mẫu.
- **Giảng viên:** màn hình dày đặc, mỗi modal một kiểu nút và ô nhập, trạng thái hiện mã thô (`published`).
- **Quản trị:** vai trò bằng tiếng Anh, thẻ số liệu khác các dashboard còn lại.

## Phần giữ nguyên vì đã tốt

Cấu trúc menu theo vai trò, bố cục dashboard, luồng đăng nhập, kéo thả sắp xếp, hộp xác nhận, toast, và toàn bộ phần lấy dữ liệu.
