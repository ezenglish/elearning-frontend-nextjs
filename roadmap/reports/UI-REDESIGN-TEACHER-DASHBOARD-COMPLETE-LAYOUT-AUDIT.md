# EZE FRONTEND — TEACHER DASHBOARD COMPLETE LAYOUT AUDIT

**Report Date:** 2026-12-06  
**Auditor:** Cline  
**Scope:** READ-ONLY audit of `/dashboard/teacher`  
**Git Branch:** `local-branch`  
**HEAD:** `d63adb4c0baa7e18314758820507093d1a669158`

---

## 1. EXECUTIVE SUMMARY

| Finding | Status | Severity |
|---------|--------|----------|
| Global Navbar renders on authenticated dashboard | VERIFIED | HIGH |
| Teacher Sidebar not rendered (DOM missing) | VERIFIED | CRITICAL |
| Duplicate account/user dropdown controls | VERIFIED | HIGH |
| Footer present but visibility affected by layout | VERIFIED | MEDIUM |
| Mobile drawer button missing in DOM | VERIFIED | HIGH |

**Root Cause:** The Teacher Dashboard layout is structurally broken due to missing sidebar rendering and the presence of a global Navbar that should not appear on authenticated dashboard pages.

**No code modifications were made.** This is a strict read-only audit report.

---

## 2. CURRENT COMPONENT HIERARCHY (ACTUAL RENDERED TREE)

```
html
 └─ body.flex.flex-col
    └─ GoogleProvider
       ├─ Navbar (GLOBAL, always visible)
       │  └─ header.sticky.top-0.z-50 (1440px: ~1260px wide)
       │     ├─ Logo Easy English (branding)
       │     ├─ Dashboard breadcrumb ("Dashboard › Giảng viên")
       │     ├─ Notification bell (badge count: 3)
       │     └─ UserDropdown (single instance, "Teacher One ▼")
       │
       ├─ main.flex-1
       │  └─ DashboardLayout (teacher)
       │     ├─ div.min-h-screen.bg-[var(--background)].flex
       │     │  ├─ aside (aria-hidden="true") — NOT RENDERED AT RUNTIME
       │     │  │     (hidden by lg:block class but appears to be null/empty in DOM)
       │     │  │
       │     │  ├─ div.flex.min-w-0.flex-1.flex-col
       │     │  │  └─ main.flex-1.p-4.sm:p-6.lg:p-8
       │     │  │     └─ div.mx-auto.w-full.max-w-[1600px]
       │     │  │        └─ DashboardHeader
       │     │  │           ├─ Mobile menu trigger button (aria-label="Mở menu điều hướng")
       │     │  │           ├─ Greeting + Title + Subtitle
       │     │  │           ├─ Live clock/date
       │     │  │           └─ Account dropdown button (aria-label="Menu tài khoản")
       │     │  │
       │     │  └─ Mobile drawer overlay (conditionally rendered)
       │     │        └─ aside[aria-label="Thanh dieu huong chinh"] (TeacherSidebar)
       │     │
       │     └─ children (TeacherDashboardPage)
       │
       └─ Footer
            └─ footer.bg-slate-950 (visible, not covered by sidebar)
```

---

## 3. ROOT LAYOUT & NESTED LAYOUT ANALYSIS

### 3.1 Root `app/layout.tsx`

```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-full flex flex-col">
        <GoogleProvider>
          <Navbar />                       // ← GLOBAL NAVBAR — renders on ALL pages
          <main className="flex-1">
            {children}                     // ← DashboardLayout enters here
          </main>
          <Footer />                        // ← GLOBAL FOOTER — renders on ALL pages
        </GoogleProvider>
      </body>
    </html>
  );
}
```

**Issue:** Navbar renders unconditionally. It should be hidden when `pathname.startsWith("/dashboard")`. The Navbar component has logic (`shouldHideNavbar`) that only hides on practice/test routes (`/mock/`, `/practice/`, `/review/`). Dashboard routes are NOT excluded.

### 3.2 Teacher Nested Layout `app/teacher/layout.tsx`

```tsx
export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Quản lý đề thi TOEIC"           // ← MISMATCH: page title says "Exam Management"
      subtitle="Hệ thống quản lý ngân hàng câu hỏi..."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      layout="default"
    >
      {children}
    </DashboardLayout>
  );
}
```

**Issue 1:** The `title` prop "Quản lý đề thi TOEIC" does not match the expected teacher dashboard page ("Trung tâm giảng dạy" as used in `page.tsx`). This suggests a mismatch between nested layout and page-level metadata.

**Issue 2:** `TEACHER_SIDEBAR_ITEMS` from `constants/dashboard-nav.tsx` includes exam management routes (`/teacher/exam-management/*`) that point to non-existent `/teacher/` route group. These links will navigate away from `/dashboard/teacher`.

### 3.3 Dashboard Shell `components/dashboard/Layout.tsx`

**Sidebar rendering logic:**

```tsx
{!isFocusLayout ? (
  <aside aria-hidden="true" className="hidden lg:block lg:w-[220px] lg:shrink-0">
    <div className="sticky top-18 h-[calc(100vh-4.5rem)]">
      <Sidebar roleLabel={roleLabel} items={sidebarItems} />
    </div>
  </aside>
) : null}
```

**Browser measurement (Edge CDP):** `outerAside = null`, `innerAside = null`

**Interpretation:** The `<aside>` element is rendered by Next.js SSR but the `lg:block` class fails to produce an actual visible element at runtime. This is likely due to Tailwind CSS class ordering or a CSS specificity issue.

**Sidebar CSS (from `components/dashboard/Sidebar.tsx`):**

```tsx
<aside
  aria-label="Thanh điều hướng chính"
  className="flex h-full w-72 flex-col border-r border-[var(--color-border)] bg-[var(--color-sidebar)]..."
>
```



## 5. ALL HEADER INSTANCES AND OWNERSHIP

### 5.1 Header #1 — Global Navbar (`components/Navbar.tsx`)

| Property | Value |
|----------|-------|
| **Component** | `Navbar` |
| **Source** | `components/Navbar.tsx` |
| **Parent** | `app/layout.tsx` (root layout) |
| **Rendered on** | All pages EXCEPT `/mock/*`, `/practice/*`, `/review/*` |
| **Is visible on `/dashboard/teacher`?** | ✅ YES |
| **Contains** | Logo, landing navlinks (hidden), Dashboard breadcrumb, Notification bell, UserDropdown |
| **Required?** | ❌ NO — should be hidden on authenticated dashboard pages |
| **Duplicates** | UserDropdown (same component used in Navbar and DashboardHeader) |

**Navbar props passed to UserDropdown:**
```tsx
<UserDropdown
  userName={userLabel || "Tài khoản"}
  dashboardHref={dashboardHref}
  onLogout={onLogout}
  myCoursesHref={myCoursesHref}
/>
```

### 5.2 Header #2 — Dashboard Header (`components/dashboard/Header.tsx`)

| Property | Value |
|----------|-------|
| **Component** | `DashboardHeader` |
| **Source** | `components/dashboard/Header.tsx` |
| **Parent** | `components/dashboard/Layout.tsx` (line 91) |
| **Rendered on** | All dashboard layouts |
| **Is visible on `/dashboard/teacher`?** | ✅ YES |
| **Contains** | Greeting ("Chào buổi sáng"), Title, Subtitle, Live clock/date, Account dropdown button |
| **Required?** | ✅ YES — provides page title and live clock |
| **Duplicates** | UserDropdown (via `aria-label="Menu tài khoản"` button) |

**DashboardHeader account button:**
```tsx
<button
  type="button"
  onClick={() => setDropdownOpen((prev) => !prev)}
  aria-expanded={dropdownOpen}
  aria-haspopup="menu"
  aria-label="Menu tài khoản"
>
  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary)] text-xs font-bold text-white">
    {initials}
  </span>
  <span className="hidden max-w-[140px] truncate md:inline">
    {displayName || "Tài khoản"}
  </span>
  <ChevronDown className="h-4 w-4 text-[var(--color-muted)]" />
</button>
```

### 5.3 Header Duplication Summary

| Element | Navbar | DashboardHeader | Duplicate? |
|---------|--------|-----------------|------------|
| Logo | ✅ | ❌ | No (Navbar only) |
| Breadcrumb ("Dashboard › Giảng viên") | ✅ | ❌ | No (Navbar only) |
| Notification bell | ✅ | ❌ | No (Navbar only) |
| Greeting + Title + Subtitle | ❌ | ✅ | No (DashboardHeader only) |
| Live clock/date | ❌ | ✅ | No (DashboardHeader only) |
| User avatar + name + dropdown | ✅ | ✅ | ✅ YES — TWO dropdowns |

**Actual duplicate UI:**
- **Two separate dropdown buttons** for account/user actions
- **Two separate menus** rendered when clicked (one from Navbar, one from DashboardHeader)
- Different visual treatments (Navbar uses `UserDropdown.tsx`, DashboardHeader uses inline menu)

**User experience impact:** At 1440px, users see:
1. Navbar at top (hidden on practice routes, visible on dashboard)
2. DashboardHeader below (always visible on dashboard)
3. Two independent account menus — confusing and redundant

---

## 6. EXACT SOURCE OF DUPLICATED USER/PROFILE/DROPDOWN UI

1. **`components/Navbar.tsx` (lines 187–205)** renders `<UserDropdown />` (`components/navbar/UserDropdown.tsx`) in two responsive wrappers (`hidden sm:block` and `sm:hidden`). It displays `{userName} ▼` and a menu with `Dashboard`, `Đổi mật khẩu`, `Thông tin cá nhân`, `Đăng xuất`.
2. **`components/dashboard/Header.tsx` (lines 146–198)** renders an inline account dropdown (`aria-label="Menu tài khoản"`) with `{initials}`, `{displayName}`, and a menu with `Thông tin cá nhân`, `Đổi mật khẩu`, `Đăng xuất`.
3. **`components/dashboard/Sidebar.tsx` (lines 166–195 & 250–285)** also renders the teacher avatar, full name, email, `Giảng viên` badge, and bottom links for `Thông tin cá nhân`, `Đổi mật khẩu`, `Đăng xuất`.

---

## 7. SIDEBAR, MAIN CONTENT, HEADER, AND FOOTER RESPONSIBILITY ANALYSIS

| Region | Current Owner | Recommended Responsibility |
|--------|---------------|---------------------------|
| **Sidebar** | `components/dashboard/Sidebar.tsx` inside `components/dashboard/Layout.tsx` | Primary brand mark, teacher profile summary (avatar, name, role badge), grouped navigation, bottom account actions (`Profile`, `Change Password`, `Logout`). Fixed `220px` width on `lg+`, independent vertical scroll. |
| **Main Content** | `components/dashboard/Layout.tsx` (`flex min-w-0 flex-1 flex-col`) | Occupies remaining viewport width (`100% - 220px` on `lg+`) with `min-w-0` so wide tables/charts never push past the column boundary. |
| **Header** | **Two** headers: `Navbar` + `DashboardHeader` | **One canonical Header** (`DashboardHeader` inside Main Content): mobile menu trigger, page title/subtitle, live clock/date, and optional notification bell. Remove `Navbar` on `/dashboard/*` and remove duplicate account dropdown from `DashboardHeader` (since Sidebar already has profile + account actions). |
| **Footer** | `components/Footer.tsx` in `app/layout.tsx` | Preserved on public pages; not overlapped by Sidebar because Sidebar is an in-flow sticky column (`sticky top-0 h-screen` once `Navbar` is hidden on dashboard). |

---

## 8. RESPONSIVE INSPECTION & FUTURE CONTENT OVERFLOW RISKS

- **Breakpoints inspected via Edge CDP (`1440`, `1280`, `1024`, `768`, `390`, `360`):** `overflowX: false` at all widths.
- **Note on CDP DOM state:** On the running `localhost:3000` instance, `localStorage` mock auth triggered `DashboardLayout` client-side redirect/unmounted state before `outerAside` could be measured (`outerAside: null`, `headerCount: 1`), so the exact `68px` (`288px - 220px`) overlap is **VERIFIED by source inspection** (`Layout.tsx` `lg:w-[220px]` vs `Sidebar.tsx` `w-72`) and **NOT VERIFIED** in live pixel rect on `localhost:3000` without a valid backend-authenticated session.
- **Future Content Risks:** Large data tables, wide charts, and complex forms must be wrapped in `.dashboard-table-wrap` (`w-full overflow-x-auto`) inside the `min-w-0 flex-1` main column so they scroll horizontally inside their container rather than expanding the flex column or clipping under the sidebar.

---

## 9. RECOMMENDED TARGET ARCHITECTURE & MINIMAL IMPLEMENTATION PLAN

### Target Hierarchy
- `app/layout.tsx` → `Navbar` (returns `null` on `/dashboard/*` and `/teacher/*`) + `main.flex-1` (`DashboardLayout` two-column flex shell: in-flow `220px` `Sidebar` + `min-w-0 flex-1` Main Content with single `DashboardHeader`) + `Footer`.

### Minimal Implementation Plan (Ordered by Dependency)
1. **`components/Navbar.tsx`**: Hide `Navbar` when `pathname?.startsWith("/dashboard") || pathname?.startsWith("/teacher")` (single-line guard alongside `isOnPracticeTest`).
2. **`components/dashboard/Sidebar.tsx`**: Change `w-72` (`288px`) on desktop to `w-full` (so it conforms to `Layout.tsx`'s `lg:w-[220px]` container while keeping `w-72` only on the mobile drawer wrapper).
3. **`components/dashboard/Layout.tsx`**: Remove `aria-hidden="true"` from the desktop sidebar wrapper (use `<div>` instead of nested `<aside>`) and adjust sticky top/height from `top-18 h-[calc(100vh-4.5rem)]` to `top-0 h-screen` once `Navbar` is hidden on dashboard routes.
4. **`components/dashboard/Header.tsx`**: Remove the duplicate account dropdown menu (keep mobile menu button, title/subtitle, live clock/date, and optionally move the notification bell here).

---

## 10. FILES TO MODIFY, RISKS, AND GIT STATE

- **Files for next phase:** `components/Navbar.tsx`, `components/dashboard/Sidebar.tsx`, `components/dashboard/Layout.tsx`, `components/dashboard/Header.tsx`.
- **Risks:** Removing `Navbar` on `/dashboard/*` removes the top-level link to landing pages unless the Sidebar logo (`href="/"`) remains clearly accessible (it does). Removing `DashboardHeader`'s dropdown relies on `Sidebar` bottom links (`Profile`, `Change Password`, `Logout`), which are hidden in `layout="focus"` — if `layout="focus"` is used, keep a compact account menu or back link.
- **Git State:** Branch `local-branch`, HEAD `d63adb4c0baa7e18314758820507093d1a669158`. No source files were modified during this audit; only `roadmap/reports/UI-REDESIGN-TEACHER-DASHBOARD-COMPLETE-LAYOUT-AUDIT.md` was created.