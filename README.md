# 📘 E-Learning Frontend (Next.js App Router)

> **Canonical Status:** Primary setup & development guide for `elearning-frontend`.  
> Central Architecture Index: [Central Architecture](../../eze-ai-workspace/architecture/README.md)  
> Design System: [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)  
> Route Inventory: [ROUTES.md](./ROUTES.md)

## 🚀 Giới thiệu

Dự án E-Learning Frontend (FluentPath / EZE English) là ứng dụng học trực tuyến được xây dựng bằng **Next.js 16 (App Router)** và **React 19**, giao tiếp với NestJS Backend qua REST API (Axios).

- **Frontend:** Next.js 16, React 19, Tailwind CSS v4, Lucide React, Axios
- **Backend:** NestJS 11 + Prisma ORM + PostgreSQL (`elearning-backend`)
- **Deployment Platform:** Vercel Native Next.js

---

## 🏗️ Cấu trúc thư mục

```text
elearning-frontend/
├── app/                    # Next.js App Router (48 routes)
│   ├── (auth routes)/      # login, register, forgot-password, reset-password
│   ├── dashboard/          # student, teacher, admin portals
│   │   └── teacher/        # classes, courses, study-sets, exam-management, homework
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Landing page
├── components/             # Reusable UI & Domain Components
│   ├── ui/                 # Primitives (button, dialog, card, tabs, input)
│   ├── landing/            # Landing page sections
│   ├── navbar/             # Navigation headers
│   ├── schedule/           # Timetable & session components
│   └── exam-test/          # TOEIC & exam testing interface
├── services/               # Centralized Axios API clients
├── types/                  # TypeScript interface definitions
├── hooks/                  # Custom React hooks (useAuth, etc.)
└── tests/                  # Contract and integration test suites
```

---

## ⚙️ Cài đặt & chạy project

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Cấu hình biến môi trường (`.env`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Chạy môi trường phát triển

```bash
npm run dev
```

Mở trình duyệt: `http://localhost:3000`

### 4. Build kiểm tra sản phẩm

```bash
npm run build
```

---

## 🔌 Kết nối Backend (NestJS API)

Frontend giao tiếp với NestJS Backend thông qua Axios client tại `services/`:

```text
Next.js (Frontend)
   │  Axios HTTP / Bearer JWT
   ▼
NestJS Backend (PORT=5000)
   │  Prisma ORM
   ▼
PostgreSQL Database
```

Tất cả các API call có xác thực đều tự động đính kèm `Authorization: Bearer <token>` qua Axios interceptor.

---

## 🎨 Design System & UI

Toàn bộ UI tuân thủ hệ thống thiết kế [FluentPath Design System](./DESIGN_SYSTEM.md):
- Container: `.section-container`
- Spacing nhịp điệu: `.section-spacing`
- Card chuẩn: `.soft-card`

---

## 🧩 Các thành phần chính

### 1. Navbar

* Hiển thị logo (EZE English)
* Menu điều hướng
* Nút Login

---

### 2. Hero Section

* Banner chính của trang
* Call-to-action (Get Started)

---

### 3. CourseList

* Hiển thị danh sách khóa học
* Dữ liệu mock (sẽ thay bằng API)

---

### 4. Footer

* Thông tin bản quyền

---

## 🖼️ Luồng UI trang chủ

```
Navbar
  ↓
Hero (Banner)
  ↓
Course List
  ↓
Footer
```

---

## 🔌 Kết nối Backend (Planned)

Frontend sẽ gọi API từ ASP.NET:

```
Next.js (Frontend)
   ↓ fetch()
ASP.NET Core API
   ↓
PostgreSQL
```

Ví dụ:

```ts
const res = await fetch("http://localhost:5000/api/courses");
const data = await res.json();
```

---

## 📱 Responsive Design

Sử dụng TailwindCSS:

```tsx
grid grid-cols-1 md:grid-cols-3
```

---

## 🔐 Authentication (Planned)

* Đăng ký / đăng nhập
* JWT Authentication
* Role-based (Student / Teacher / Admin)

---

## ⚠️ Các lỗi thường gặp

### 1. Component không render

* Sai `export default`
* Sai import `{}` vs default

---

### 2. Hydration Error

* Dùng `Math.random()` / `Date.now()`
* SSR khác Client
* Fix nhanh:

```tsx
<html suppressHydrationWarning>
```

---

## 📌 TODO (Roadmap)

* [ ] Kết nối API thật
* [ ] Trang danh sách khóa học
* [ ] Trang chi tiết khóa học
* [ ] Login / Register
* [ ] Dashboard học tập
* [ ] Video learning + progress tracking

---

## 💡 Định hướng mở rộng

* Microservices backend
* Mobile app (React Native)
* AI recommendation course
* Real-time chat (WebSocket)

---

## 👨‍💻 Tác giả

* Project by: David Nguyxn

---

## ⭐ Ghi chú

Đây là phiên bản MVP (Minimum Viable Product), tập trung vào:

* UI cơ bản
* Kiến trúc rõ ràng
* Dễ mở rộng backend

---
