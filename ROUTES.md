# EasyEnglish Routes

Tài liệu này mô tả toàn bộ cấu trúc route cho dự án EasyEnglish để thống nhất phát triển sản phẩm, điều hướng UI và phân quyền truy cập.

## Navigation Map

- Public
  - `/`
  - `/courses`
    - `/courses/toeic`
    - `/courses/ielts`
  - `/pricing`
  - `/about`
  - `/contact`
  - `/faq`
- Auth
  - `/login`
  - `/register`
  - `/forgot-password`
  - `/reset-password`
- Student
  - `/dashboard/student`
  - `/dashboard/student/schedule`
  - `/dashboard/student/schedule/[classId]`
  - `/dashboard/my-courses`
  - `/dashboard/progress`
  - `/profile`
  - `/homework/[id]`
- Teacher
  - `/dashboard/teacher`
  - `/dashboard/teacher/schedule`
  - `/dashboard/teacher/schedule/[classId]`
  - `/teacher/homework/create`
- Admin
  - `/dashboard/admin`
- Learning
  - `/learn/[courseSlug]`
  - `/learn/[courseSlug]/[lessonSlug]`
- Admin
  - `/admin`
    - `/admin/courses`
    - `/admin/users`
    - `/admin/orders`

## Public Routes

| URL | Purpose | Status |
|---|---|---|
| `/` | Landing page chính: giới thiệu thương hiệu, lộ trình TOEIC, học phí, CTA chuyển đổi | Existing |
| `/courses` | Danh sách toàn bộ khóa học đang mở bán | Planned |
| `/courses/toeic` | Trang chuyên đề khóa TOEIC (lộ trình, quyền lợi, học phí) | Planned |
| `/courses/ielts` | Trang chuyên đề khóa IELTS (band mục tiêu, mentor, roadmap) | Planned |
| `/pricing` | Trang tổng hợp học phí và chính sách ưu đãi | Planned |
| `/about` | Giới thiệu đội ngũ, phương pháp, giá trị đào tạo | Planned |
| `/contact` | Trang liên hệ, đăng ký tư vấn và hỗ trợ | Planned |
| `/faq` | Danh sách câu hỏi thường gặp và chính sách học | Planned |

## Auth Routes

| URL | Purpose | Status |
|---|---|---|
| `/login` | Đăng nhập tài khoản học viên/nhân sự | Existing |
| `/register` | Đăng ký tài khoản mới | Existing |
| `/forgot-password` | Khôi phục mật khẩu qua email/SMS | Existing |
| `/reset-password` | Thiết lập mật khẩu mới sau khi nhận liên kết xác thực | Existing |

## Student Routes

| URL | Purpose | Status |
|---|---|---|
| `/dashboard/student` | Dashboard học viên: tổng quan học tập | Existing |
| `/dashboard/my-courses` | Danh sách khóa học đã đăng ký | Planned |
| `/dashboard/progress` | Báo cáo điểm số, tiến độ, mục tiêu | Planned |
| `/profile` | Thông tin cá nhân, đổi mật khẩu (tất cả role) | Existing |
| `/dashboard/student/schedule` | Tổng quan lịch học: lịch tháng tất cả lớp đã đăng ký | Existing |
| `/dashboard/student/schedule/[classId]` | Lịch chi tiết từng lớp: buổi học, homework, tài liệu | Existing |
| `/homework/[id]` | Làm bài tập TOEIC (quiz UI) | Existing |

## Teacher Routes

| URL | Purpose | Status |
|---|---|---|
| `/dashboard/teacher` | Dashboard giáo viên | Existing |
| `/dashboard/teacher/schedule` | Tổng quan lịch giảng dạy: lịch tháng tất cả lớp | Existing |
| `/dashboard/teacher/schedule/[classId]` | Lịch chi tiết từng lớp: buổi học, homework, điểm danh | Existing |
| `/teacher/homework/create` | Tạo và xuất bản bài tập TOEIC | Existing |
| `/dashboard/teacher/study-sets` | Dashboard quản lý Study Sets của giáo viên | Planned |
| `/dashboard/teacher/study-sets/create` | Tạo Study Set mới | Planned |
| `/dashboard/teacher/study-sets/[setId]` | Quản lý Flashcards trong Study Set | Planned |

## Role Dashboard Routes

| URL | Purpose | Status |
|---|---|---|
| `/dashboard/admin` | Dashboard quản trị | Existing |

## Learning Routes

| URL | Purpose | Status |
|---|---|---|
| `/learn/[courseSlug]` | Trang khóa học động theo slug (overview, modules, tài liệu) | Planned |
| `/learn/[courseSlug]/[lessonSlug]` | Trang bài học động theo slug (video, bài tập, note) | Planned |

## Admin Routes

| URL | Purpose | Status |
|---|---|---|
| `/admin` | Dashboard quản trị tổng quan | Planned |
| `/admin/courses` | Quản lý khóa học, module, bài học | Planned |
| `/admin/users` | Quản lý người dùng, quyền và trạng thái | Planned |
| `/admin/orders` | Quản lý đơn hàng, thanh toán, hoàn tiền | Planned |

## Suggested Route Structure

```txt
app/
  page.tsx
  courses/
    page.tsx
    toeic/page.tsx
    ielts/page.tsx
  pricing/page.tsx
  about/page.tsx
  contact/page.tsx
  faq/page.tsx
  login/page.tsx
  register/page.tsx
  forgot-password/page.tsx
  reset-password/page.tsx
  profile/page.tsx
  homework/
    [id]/page.tsx
  dashboard/
    student/
      page.tsx
      schedule/
        page.tsx
        [classId]/page.tsx
    teacher/
      page.tsx
      schedule/
        page.tsx
        [classId]/page.tsx
      study-sets/
        page.tsx
        create/page.tsx
        [setId]/page.tsx
    admin/page.tsx
    my-courses/page.tsx
    progress/page.tsx
  teacher/
    homework/
      create/page.tsx
  learn/
    [courseSlug]/
      page.tsx
      [lessonSlug]/page.tsx
  admin/
    page.tsx
    courses/page.tsx
    users/page.tsx
    orders/page.tsx
```

## Dynamic Routes Examples

| Route Template | Example URL | Mô tả |
|---|---|---|
| `/learn/[courseSlug]` | `/learn/toeic-0-550` | Trang tổng quan một khóa học cụ thể |
| `/learn/[courseSlug]/[lessonSlug]` | `/learn/toeic-0-550/part-5-grammar-nen-tang` | Trang bài học chi tiết trong khóa |
| `/homework/[id]` | `/homework/hw-12-1` | Trang làm bài tập theo ID |
| `/dashboard/teacher/schedule/[classId]` | `/dashboard/teacher/schedule/class-toeic-foundation-a` | Lịch chi tiết một lớp giảng dạy |
| `/dashboard/student/schedule/[classId]` | `/dashboard/student/schedule/class-toeic-foundation-a` | Lịch chi tiết một lớp học viên đã đăng ký |

## Notes

- Trạng thái route được dùng để ưu tiên roadmap phát triển.
- Khi triển khai route mới, cần bám `DESIGN_SYSTEM.md` để đảm bảo đồng nhất UI/UX.
- Các route auth, student, admin nên bổ sung guard middleware khi đi vào triển khai thật.
