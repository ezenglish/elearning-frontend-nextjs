# Hệ thống thiết kế EasyEnglish

Tài liệu này mô tả đúng những gì code đang dùng. File `DESIGN_SYSTEM.md` ở thư mục gốc là bản cũ ("FluentPath") và được giữ nguyên để bạn quyết định. Nguồn chuẩn là `app/globals.css`.

## Nhận diện (không đổi)

Logo `public/1.jpg` (dùng qua `BrandLogo`), màu chính `#2B6BF3`, màu nhấn cam `#F59E0B`, chữ Inter và Be Vietnam Pro.

## Màu

| Vai trò | Giá trị | Ghi chú |
|---|---|---|
| Chính | `#2B6BF3` | Chữ trắng trên nền này: 4,67:1 |
| Chính, khi rê chuột | `#1F5AE0` | Dùng cho chữ trên nền xanh nhạt: 5,16:1 |
| Chính, nền nhạt | `#EBF1FE` | Không đặt chữ `#2B6BF3` lên nền này (4,12:1) |
| Nhấn | `#F59E0B` | Chỉ để nhấn, không dùng cho chữ nhỏ |
| Thành công / Lỗi | `#15803D` / `#DC2626` | Luôn kèm chữ, không chỉ dùng màu |
| Nền / Thẻ | `#F8F9FA` / `#FFFFFF` | |
| Tiêu đề / Nội dung / Phụ | `#0F172A` / `#475569` / `#64748B` | Chữ phụ trên nền trang: 4,51:1 |

Các lớp `blue-*` và `indigo-*` của Tailwind đã được ánh xạ về dải màu thương hiệu, nên cả ứng dụng chỉ còn một sắc xanh.

## Hình khối và chuyển động

- Bo góc: điều khiển 10px, thẻ 16px, hộp thoại 20px, nhãn tròn hẳn.
- Bóng: `--shadow-card` cho thẻ, `--shadow-card-hover` cho lớp nổi. Không gradient trang trí, không kính mờ.
- Chuyển động 150–300ms, chỉ để phản hồi thao tác; tắt khi hệ điều hành bật giảm chuyển động.

## Component dùng chung

| Cần | Dùng |
|---|---|
| Nút | `<Button variant size>` hoặc lớp `ui-btn` + `ui-btn-primary/secondary/outline/ghost/destructive/link`, cỡ `-sm/-lg/-icon` |
| Ô nhập | `Input`, `Textarea`, `Select` hoặc lớp `ui-field`; lỗi dùng `aria-invalid` |
| Thẻ | `Card` hoặc `ui-card` |
| Trạng thái buổi học, lớp, đề | `StatusBadge`, `statusLabel()` |
| Số liệu | `StatCard` |
| Đang tải / rỗng / lỗi | `Skeleton`, `DataState`, `ErrorState` (có nút thử lại) |
| Xác nhận | `useConfirm()` |
| Khung trang | `DashboardLayout` (tự tạo h1 từ `title`) |

Các lớp `ui-*` nằm trong `@layer components`, nên `className` truyền vào luôn ghi đè được.

## Quy tắc

1. Mỗi trang một h1. Trong dashboard, h1 là `title` của `DashboardLayout`; nội dung bắt đầu từ h2.
2. Mỗi vùng một nút chính.
3. Icon lấy từ lucide-react; nút chỉ có icon phải có `aria-label`. Không dùng emoji hay ký tự mũi tên làm icon.
4. Viết hoa đầu câu, không viết hoa toàn bộ. Tên nút nói đúng việc sẽ xảy ra.
5. Không có dữ liệu thì nói là chưa có và gợi ý bước tiếp theo. Không chèn số liệu mẫu.
6. Bảng rộng cuộn trong khung của nó, trang không được cuộn ngang. Kiểm tra ở 1440, 1024, 768, 390.
