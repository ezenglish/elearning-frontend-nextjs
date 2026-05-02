# 📘 E-Learning English Platform (Next.js)

## 🚀 Giới thiệu

Dự án E-Learning English là một nền tảng học tiếng Anh trực tuyến, được xây dựng bằng **Next.js (App Router)**, hướng tới kiến trúc tách biệt Frontend và Backend.

* Frontend: Next.js + TailwindCSS
* Backend (planned): ASP.NET Core API
* Database (planned): PostgreSQL

---

## 🏗️ Cấu trúc thư mục

```
src/
├── app/                    # App Router (Next.js)
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Trang chủ
│
├── components/             # UI components tái sử dụng
│   ├── Navbar.tsx
│   ├── Hero.tsx
│   ├── CourseList.tsx
│   ├── Footer.tsx
│
├── services/               # Gọi API (future)
├── types/                  # TypeScript types (future)
```

---

## ⚙️ Cài đặt & chạy project

### 1. Clone project

```bash
git clone <repo-url>
cd elearning-english
```

### 2. Cài dependencies

```bash
npm install
```

### 3. Chạy project

```bash
npm run dev
```

👉 Mở trình duyệt: http://localhost:3000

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
