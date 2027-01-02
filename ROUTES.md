# EZE English / FluentPath Frontend Routes

> **Canonical Status:** Primary Next.js App Router route inventory for `elearning-frontend`.  
> Central Architecture Index: [Central Architecture](../../eze-ai-workspace/architecture/README.md)  
> Design System: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)

Tài liệu này mô tả toàn bộ cấu trúc route thực tế được triển khai trong dự án Next.js (App Router), điều hướng UI và phân quyền truy cập.

---

## 1. Route Inventory Overview

Total Implemented Routes: **48 routes** (verified via `app/**/page.tsx` scan).

### Categorized Summary:
- **Public & Marketing (1):** Landing page (`/`).
- **Authentication & User Profile (6):** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile`, `/change-password`.
- **Student Dashboard & Learning (21):**
  - General: `/dashboard/student`, `/dashboard/[...slug]` (fallback)
  - Flashcards: `/dashboard/student/flashcards`, `/dashboard/student/flashcards/[setId]`, `/learn`, `/match`, `/progress`, `/study`, `/test`, `/write`
  - My Courses: `/dashboard/student/my-courses`, `/dashboard/student/my-courses/[classId]`
  - Practice Tests: `/dashboard/student/practice-tests`, `[bookId]`, `[testId]/mock`, `[testId]/mock/[attemptId]`, `[testId]/practice`, `[testId]/practice/[attemptId]`, `[testId]/result/[attemptId]`, `[testId]/review/[attemptId]`
  - Schedule: `/dashboard/student/schedule`, `/dashboard/student/schedule/[classId]`, `/dashboard/student/schedule/session/[sessionId]`
  - Homework: `/homework/[id]`
- **Teacher Dashboard & Management (19):**
  - General: `/dashboard/teacher`
  - Classes: `/dashboard/teacher/classes`, `/dashboard/teacher/classes/[classId]`
  - Courses: `/dashboard/teacher/courses`, `/dashboard/teacher/courses/create`, `/dashboard/teacher/courses/[courseId]`, `/sessions/[sessionId]/assignments`
  - Schedule: `/dashboard/teacher/schedule`, `/dashboard/teacher/schedule/[classId]`
  - Study Sets: `/dashboard/teacher/study-sets`, `/dashboard/teacher/study-sets/create`, `/dashboard/teacher/study-sets/[setId]`
  - Exam Management: `/dashboard/teacher/exam-management`, `/assignments`, `/assignments/[id]`, `/books`, `/books/[id]`, `/statistics`
  - Homework: `/dashboard/teacher/homework/create`
- **Admin (6):** `/dashboard/admin`, `/users`, `/roles`, `/bug-reports`, `/bug-reports/[reportId]`, `/notifications`
- **Every signed-in user (2):** `/dashboard/bug-reports`, `/dashboard/bug-reports/[reportId]`

---

## 2. Detailed Route Inventory & Implementation Status

| Route Path | Category | Role Access | Implementation Status | Description |
|---|---|---|---|---|
| `/` | Public | All | `IMPLEMENTED` | Landing page, Hero, Courses, Features, Testimonials, FAQ |
| `/login` | Auth | Public / Guest | `IMPLEMENTED` | User authentication via email/password or Google OAuth |
| `/register` | Auth | Public / Guest | `IMPLEMENTED` | New student account registration |
| `/forgot-password` | Auth | Public / Guest | `IMPLEMENTED` | Password reset request |
| `/reset-password` | Auth | Public / Guest | `IMPLEMENTED` | Reset password confirmation |
| `/change-password` | Auth | Authenticated | `IMPLEMENTED` | Account password update |
| `/profile` | User | Authenticated | `IMPLEMENTED` | User profile management |
| `/dashboard/student` | Student | Student | `IMPLEMENTED` | Student learning overview |
| `/dashboard/student/flashcards` | Student | Student | `IMPLEMENTED` | Flashcard sets listing |
| `/dashboard/student/flashcards/[setId]` | Student | Student | `IMPLEMENTED` | Flashcard set detail |
| `/dashboard/student/flashcards/[setId]/study` | Student | Student | `IMPLEMENTED` | Flashcard card study mode |
| `/dashboard/student/flashcards/[setId]/learn` | Student | Student | `IMPLEMENTED` | Flashcard learn mode |
| `/dashboard/student/flashcards/[setId]/write` | Student | Student | `IMPLEMENTED` | Flashcard write practice mode |
| `/dashboard/student/flashcards/[setId]/match` | Student | Student | `IMPLEMENTED` | Flashcard matching game |
| `/dashboard/student/flashcards/[setId]/test` | Student | Student | `IMPLEMENTED` | Flashcard testing mode |
| `/dashboard/student/flashcards/[setId]/progress` | Student | Student | `IMPLEMENTED` | Flashcard retention progress |
| `/dashboard/student/my-courses` | Student | Student | `IMPLEMENTED` | Enrolled classes and courses |
| `/dashboard/student/my-courses/[classId]` | Student | Student | `IMPLEMENTED` | Enrolled class details & resources |
| `/dashboard/student/practice-tests` | Student | Student | `IMPLEMENTED` | Exam books and test list |
| `/dashboard/student/practice-tests/[bookId]` | Student | Student | `IMPLEMENTED` | Test book overview |
| `/dashboard/student/practice-tests/[bookId]/[testId]/mock` | Student | Student | `IMPLEMENTED` | Timed full mock exam session |
| `/dashboard/student/practice-tests/[bookId]/[testId]/mock/[attemptId]` | Student | Student | `IMPLEMENTED` | In-progress mock exam attempt |
| `/dashboard/student/practice-tests/[bookId]/[testId]/practice` | Student | Student | `IMPLEMENTED` | Untimed practice exam session |
| `/dashboard/student/practice-tests/[bookId]/[testId]/practice/[attemptId]` | Student | Student | `IMPLEMENTED` | In-progress practice attempt |
| `/dashboard/student/practice-tests/[bookId]/[testId]/result/[attemptId]` | Student | Student | `IMPLEMENTED` | Exam attempt score and analytics |
| `/dashboard/student/practice-tests/[bookId]/[testId]/review/[attemptId]` | Student | Student | `IMPLEMENTED` | Exam question-by-question review |
| `/dashboard/student/schedule` | Student | Student | `IMPLEMENTED` | Monthly class schedule calendar |
| `/dashboard/student/schedule/[classId]` | Student | Student | `IMPLEMENTED` | Specific class schedule breakdown |
| `/dashboard/student/schedule/session/[sessionId]` | Student | Student | `IMPLEMENTED` | Detailed session attendance & materials |
| `/homework/[id]` | Student | Student | `IMPLEMENTED` | Session assignment / homework quiz |

| `/dashboard/teacher` | Teacher | Teacher / Admin | `IMPLEMENTED` | Teacher management portal |
| `/dashboard/teacher/classes` | Teacher | Teacher / Admin | `IMPLEMENTED` | Teacher active classes list |
| `/dashboard/teacher/classes/[classId]` | Teacher | Teacher / Admin | `IMPLEMENTED` | Class management & roster |
| `/dashboard/teacher/courses` | Teacher | Teacher / Admin | `IMPLEMENTED` | Teaching course library |
| `/dashboard/teacher/courses/create` | Teacher | Teacher / Admin | `IMPLEMENTED` | Course authoring wizard |
| `/dashboard/teacher/courses/[courseId]` | Teacher | Teacher / Admin | `IMPLEMENTED` | Course curriculum editor |
| `/dashboard/teacher/courses/[courseId]/sessions/[sessionId]/assignments` | Teacher | Teacher / Admin | `IMPLEMENTED` | Session assignment manager |
| `/dashboard/teacher/schedule` | Teacher | Teacher / Admin | `IMPLEMENTED` | Teaching timetable calendar |
| `/dashboard/teacher/schedule/[classId]` | Teacher | Teacher / Admin | `IMPLEMENTED` | Class-specific teaching schedule |
| `/dashboard/teacher/study-sets` | Teacher | Teacher / Admin | `IMPLEMENTED` | Flashcard authoring dashboard |
| `/dashboard/teacher/study-sets/create` | Teacher | Teacher / Admin | `IMPLEMENTED` | Flashcard set creator |
| `/dashboard/teacher/study-sets/[setId]` | Teacher | Teacher / Admin | `IMPLEMENTED` | Flashcard term manager |
| `/dashboard/teacher/exam-management` | Teacher | Teacher / Admin | `IMPLEMENTED` | TOEIC / Exam management hub |
| `/dashboard/teacher/exam-management/assignments` | Teacher | Teacher / Admin | `IMPLEMENTED` | Exam assignment listings |
| `/dashboard/teacher/exam-management/assignments/[id]` | Teacher | Teacher / Admin | `IMPLEMENTED` | Exam assignment configuration |
| `/dashboard/teacher/exam-management/books` | Teacher | Teacher / Admin | `IMPLEMENTED` | Exam books repository |
| `/dashboard/teacher/exam-management/books/[id]` | Teacher | Teacher / Admin | `IMPLEMENTED` | Exam book test manager |
| `/dashboard/teacher/exam-management/statistics` | Teacher | Teacher / Admin | `IMPLEMENTED` | Exam score distributions |
| `/dashboard/teacher/homework/create` | Teacher | Teacher / Admin | `IMPLEMENTED` | Assignment creator |
| `/dashboard/admin` | Admin | Admin | `IMPLEMENTED` | System administration portal |
| `/dashboard/admin/users` | Admin | `users.manage` | `IMPLEMENTED` | Accounts: create, edit, reset password, lock, soft delete |
| `/dashboard/admin/roles` | Admin | Admin | `IMPLEMENTED` | Roles and their permissions |
| `/dashboard/admin/bug-reports` | Admin | `reports.manage` | `IMPLEMENTED` | Bug reports: answer and change status |
| `/dashboard/bug-reports` | Account | Signed in | `IMPLEMENTED` | Send a bug report and read the answers |
| `/dashboard/[...slug]` | Fallback | Authenticated | `IMPLEMENTED` | Catch-all dynamic routing handler |

---

## 3. Planned Future Routes (Product Roadmap)

| Route Path | Category | Status | Notes |
|---|---|---|---|
| `/courses` | Public | `PLANNED` | Public course catalog page (currently served by landing page) |
| `/courses/toeic` | Public | `PLANNED` | Dedicated TOEIC course landing page |
| `/courses/ielts` | Public | `PLANNED` | Dedicated IELTS course landing page |
| `/pricing` | Public | `PLANNED` | Standalone pricing overview (currently embedded in landing page) |
| `/about` | Public | `PLANNED` | Standalone about page |
| `/contact` | Public | `PLANNED` | Standalone contact page |
| `/admin/orders` | Admin | `PLANNED` | Order, payment, and transaction administration UI |

---

## 4. Development & Navigation Conventions

- **Design System Compliance:** When building or modifying pages, adhere strictly to [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) (`.section-container`, `.section-spacing`, `.soft-card`).
- **Authentication & Routing Guards:** Frontend uses client-side hooks (`useAuth`, `useRequireAuth`) and Axios auth interceptors to protect sensitive dashboard routes.
- **Dynamic Routing Standards:** Dynamic segment parameters must match canonical backend identifier names (`classId`, `courseId`, `sessionId`, `setId`, `bookId`, `testId`, `attemptId`).
- **URL Convention:** All role portals live under `/dashboard/<role>/...`. Legacy teacher URLs (`/teacher/*`, e.g. `/teacher/exam-management/books`) are permanently redirected to `/dashboard/teacher/*` via `next.config.ts`.
- **API Independence:** Frontend route paths are unrelated to backend API paths. All Axios calls resolve against `NEXT_PUBLIC_API_URL` (`http://localhost:5000`), so renaming frontend routes does not change API requests or CORS behavior.
