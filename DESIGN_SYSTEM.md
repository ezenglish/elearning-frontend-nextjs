# FluentPath Design System

> **Canonical Status:** Primary UI design system & token source of truth for `elearning-frontend`.  
> Central Architecture Index: [Central Architecture](../../eze-ai-workspace/architecture/README.md)  
> Related Design Benchmark: [DESIGN.md](./DESIGN.md) (Inspirational benchmark from Meta Store)

Tài liệu này là **nguồn chuẩn chính thức (single source of truth)** cho toàn bộ UI của dự án FluentPath.  
Mục tiêu là giữ mọi màn hình (marketing site + app product) cùng một bản sắc: hiện đại, premium, đáng tin cậy, dễ học và tập trung chuyển đổi.

---

## 1) Brand Identity

### Tính cách thương hiệu

- **Modern**: giao diện sạch, ít nhiễu, khoảng trắng thoáng.
- **Premium**: card bo góc lớn, bóng đổ mềm, typography rõ thứ bậc.
- **Trustworthy**: màu xanh chuyên nghiệp, social proof nổi bật, thông tin rõ ràng.
- **Educational**: nội dung hướng dẫn, có cấu trúc, dễ scan.
- **Friendly**: ngôn ngữ tích cực, icon/visual mềm mại.
- **Growth-focused**: CTA rõ, flow trang theo funnel chuyển đổi.
- **Startup quality**: đơn giản nhưng tinh tế, không “template rời rạc”.

### Cảm xúc người dùng cần nhận được

- “Mình có thể học tốt ở đây.”
- “Sản phẩm đáng tin và chuyên nghiệp.”
- “Đăng ký ngay là quyết định hợp lý.”

---

## 2) Color System

Hệ màu hiện tại được trích từ code (`bg-blue-600`, `text-slate-900`, `bg-slate-50`, `soft-card`, `CTA gradient`, `footer`).

### Core Palette (đang dùng thực tế)

| Token | Hex | Tailwind | Vai trò |
|---|---|---|---|
| Primary Blue | `#2563EB` | `blue-600` | CTA chính, highlight, badge primary |
| Primary Hover | `#1D4ED8` | `blue-700` | Hover của nút primary |
| Primary Tint 1 | `#DBEAFE` | `blue-100` | Badge nền sáng, icon chip |
| Primary Tint 2 | `#BFDBFE` | `blue-200` | Border nhấn nhẹ |
| Accent Dark Blue | `#1E3A8A` | `blue-900` | Shadow màu, CTA banner depth |
| Text Primary | `#0F172A` | `slate-900` | Heading, nội dung quan trọng |
| Text Secondary | `#475569` | `slate-600` | Body text |
| Text Muted | `#64748B` | `slate-500` | Caption, metadata |
| Surface App | `#F8FAFC` | `slate-50` | Nền trang chính |
| Surface Card | `#FFFFFF` | `white` | Nền card |
| Border Default | `#E2E8F0` | `slate-200` | Border card, chia khối |
| Border Soft | `#CBD5E1` | `slate-300` | Border nút secondary |
| Footer BG | `#020617` | `slate-950` | Nền footer |
| Footer Border | `#1E293B` | `slate-800` | Divider footer |

### Gradient sử dụng

- Hero background: `from-blue-50 via-slate-50 to-slate-50`
- Final CTA banner: `from-blue-700 to-slate-900`

### Semantic Colors (chuẩn hóa cho các trang tương lai)

> Hiện landing chưa dùng trạng thái form sâu; chuẩn này được thêm để mở rộng nhất quán.

| Semantic | Màu đề xuất |
|---|---|
| Success | `#16A34A` (`green-600`) |
| Success BG | `#DCFCE7` (`green-100`) |
| Warning | `#D97706` (`amber-600`) |
| Warning BG | `#FEF3C7` (`amber-100`) |
| Error | `#DC2626` (`red-600`) |
| Error BG | `#FEE2E2` (`red-100`) |

### Dark mode equivalents

Đã có token gốc trong `globals.css`:

- `--background: #0A0A0A`
- `--foreground: #EDEDED`

Khuyến nghị khi mở rộng dark mode:

- Surface dark: `#0B1220` ~ `#111827`
- Card dark: `#111827`
- Border dark: `#334155`
- Text primary dark: `#F8FAFC`
- Text secondary dark: `#CBD5E1`

---

## 3) Typography System

### Font family

- Primary: `var(--font-geist-sans), Arial, Helvetica, sans-serif`
- Mono (khi cần code/data): `var(--font-geist-mono)`

### Type scale (trích từ component thực tế)

| Role | Mobile | Desktop | Weight | Tracking | Line height |
|---|---|---|---|---|---|
| H1 Hero | `text-4xl` (36px) | `lg:text-6xl` (60px) | `font-bold` (700) | `tracking-tight` | `leading-tight` |
| H2 Section | `text-3xl` (30px) | `sm:text-4xl` (36px) | `font-bold` (700) | `tracking-tight` | mặc định thoáng |
| H3 Card | `text-lg` / `text-xl` | giữ nguyên | `font-semibold` (600) | normal | mặc định |
| Lead body | `text-base` (16px) | `sm:text-lg` (18px) | 400 | normal | `leading-relaxed` |
| Body | `text-sm` (14px) | `text-base` khi cần | 400 | normal | `leading-relaxed` |
| Caption/meta | `text-xs` (12px) | `text-sm` | 500-600 | `uppercase tracking-wide` cho label | normal |
| Button text | `text-sm` (14px) | `text-sm` | `font-semibold` (600) | normal | center |

### Responsive typography guidance

- Heading luôn scale theo breakpoint: `text-3xl -> sm:text-4xl`, `text-4xl -> lg:text-6xl`.
- Body ưu tiên `text-sm` đến `text-base`; chỉ dùng `text-lg` cho lead paragraph.
- Không dùng quá 3 cấp heading trong cùng 1 section.

---

## 4) Spacing System

Hệ spacing bám scale 4px:

- `4` (1): icon/text rất sát
- `8` (2): chip, badge, mini controls
- `12` (3): khoảng cách nội dung ngắn
- `16` (4): spacing cơ bản trong card/form
- `24` (6): block separation cấp nhỏ
- `32` (8): separation cấp vừa
- `48` (12): spacing section nội bộ lớn
- `64` (16): vertical rhythm desktop
- `80` (20): section breathing lớn

### Quy tắc đã áp dụng trong code

- `section-spacing`: `py-14 sm:py-16 lg:py-20` (56 / 64 / 80)
- Header content spacing phổ biến: `mt-2`, `mt-4`, `mt-5`
- Grid/card spacing: `gap-4`, `gap-5`, `gap-6`, `gap-10`

### Section padding rules

- Marketing sections: luôn dùng `.section-spacing`
- Card padding chuẩn: `p-6` (24px), card nhỏ có thể `p-4`
- CTA lớn: `px-6 py-12`, desktop `sm:px-10`

---

## 5) Border Radius System

| Thành phần | Radius |
|---|---|
| Badge/chip pill | `rounded-full` (999px) |
| Button mặc định | `rounded-xl` (12px) |
| Card tiêu chuẩn | `rounded-2xl` (16px) |
| Banner lớn (final CTA) | `rounded-3xl` (24px) |
| Input (chuẩn hóa) | `rounded-xl` |
| Container đặc biệt | `rounded-2xl` hoặc `rounded-3xl` |

Không mix radius ngẫu nhiên trong cùng 1 khu vực.

---

## 6) Shadow / Depth System

### Tokens đang dùng

- **Card mặc định (`soft-card`)**  
  `0 10px 30px -12px rgba(15,23,42,0.25)`
- **Button primary**  
  `shadow-lg shadow-blue-500/30`
- **Hero CTA button**  
  `shadow-xl shadow-blue-500/30`
- **Final CTA banner**  
  `shadow-2xl shadow-blue-900/30`

### Quy tắc depth

- Base card: luôn nhẹ, mềm, không quá gắt.
- Hover card: tăng nhẹ elevation (khuyến nghị thêm `-translate-y-0.5` + shadow tăng 1 bậc).
- Modal (tương lai): dùng shadow cao hơn card ít nhất 1-2 bậc.

---

## 7) Button Design Rules

### Primary Button

- Style: `bg-blue-600 text-white rounded-xl text-sm font-semibold`
- Padding:
  - default: `px-4 py-2`
  - CTA lớn: `px-6 py-3`
- Hover: `hover:bg-blue-700`
- Depth: `shadow-lg` hoặc `shadow-xl` với CTA quan trọng

### Secondary Button

- Style: `border border-slate-300 bg-white text-slate-700 rounded-xl text-sm font-semibold`
- Hover: `hover:border-blue-500 hover:text-blue-700`

### Ghost Button

- Style: text-only hoặc nền trong suốt
- Ví dụ hiện tại: Login (`hover:bg-slate-100`)

### Large CTA Button

- Dùng trong Hero / Final CTA
- Padding tối thiểu `px-6 py-3`
- Ưu tiên màu primary hoặc white-on-dark
- Cần contrast cao và copy hành động rõ (Start, Book, Join, Choose)

### Active/Focus (chuẩn hóa bổ sung)

- Active: giảm brightness nhẹ (`brightness-95`)
- Focus visible: `outline-none ring-2 ring-blue-300 ring-offset-2`

---

## 8) Component Rules

### Navbar

- Sticky top, blur nền: `bg-white/90 backdrop-blur-md`
- Border dưới nhẹ: `border-slate-200/80`
- Logo trái, nav center (desktop), actions phải
- Mobile: ẩn link chính, giữ CTA

### Hero

- 2 cột trên desktop (`lg:grid-cols-2`)
- Trái: badge trust + headline + lead + 2 CTA
- Phải: ảnh chính + floating stat card
- Nền gradient sáng, cảm giác premium sạch

### Cards (course/feature/testimonial/faq)

- Dùng `soft-card` thống nhất
- Card content tiêu chuẩn `p-6`
- Heading đậm, body secondary text
- Chip/badge dùng `blue-100 + blue-700`

### Pricing Cards

- 3 cột desktop
- Plan nổi bật có `border-blue-600 ring-2 ring-blue-200`
- CTA full width (`w-full`)
- Label “Most Popular” dạng pill

### Inputs (chuẩn cho trang tương lai)

- Nền trắng, border `slate-300`, `rounded-xl`
- Height 44-48px
- Focus ring màu xanh (`blue-300`)
- Placeholder `slate-400`/`slate-500`

### Sections

- Tất cả section dùng `.section-container`
- Vertical rhythm dùng `.section-spacing`
- Các section alternate nền `slate-50` / `white` để tạo nhịp thị giác

### Testimonials

- Trích dẫn ngắn, dễ quét
- Tên + vai trò rõ ràng, metadata muted
- Layout 3 cột desktop, 1 cột mobile

### Footer

- Dark theme riêng (`slate-950`)
- Typography nhỏ, rõ hierarchy
- Có divider cuối + copyright

### Tables (chuẩn hóa cho dashboard/admin)

- Header nền `slate-100`, text `slate-700`, weight 600
- Cell padding 12-16px
- Border `slate-200`, row hover `slate-50`
- Bo góc ngoài `rounded-2xl`, dùng card container

### Sidebar (chuẩn hóa cho dashboard/admin)

- Nền trắng hoặc `slate-950` tùy context
- Mục active dùng `blue-600` + text trắng (dark sidebar) hoặc `blue-50` + `blue-700` (light sidebar)
- Radius item: `rounded-xl`

---

## 9) Layout Rules

### Container

- Chuẩn toàn site: `.section-container`
- Tương đương: `max-w-7xl`, `mx-auto`, `px-4 sm:px-6 lg:px-8`

### Grid

- Cards phổ biến: `md:grid-cols-2`, `xl:grid-cols-3` hoặc `xl:grid-cols-4`
- Split section: `lg:grid-cols-2`
- Stats/logos: grid responsive từ 2 cột lên 5 cột

### Section spacing

- Chuẩn: `.section-spacing` (`56/64/80`)
- Nội bộ section: `mb-10`, `mt-7`, `gap-6` là nhịp cơ bản

### Behavior theo màn hình

- Desktop: ưu tiên multi-column, visual richness
- Tablet: giảm cột và giữ hierarchy
- Mobile: stack vertical, CTA luôn dễ bấm

---

## 10) Responsive System

Breakpoints theo Tailwind:

- **Mobile**: `< 640px` (`default`)
- **Tablet nhỏ**: `sm >= 640px`
- **Tablet/Desktop**: `md >= 768px`
- **Desktop**: `lg >= 1024px`
- **Wide**: `xl >= 1280px`

### Quy tắc collapse

- Navbar links ẩn ở `< lg`
- Hero chuyển từ 2 cột về 1 cột dưới `lg`
- Pricing/Courses/Testimonial: tự giảm số cột theo `md`, `lg`, `xl`
- Buttons trong nhóm CTA dùng `flex-wrap` để không tràn

---

## 11) Animation Rules

Hiện tại dùng transition nhẹ (`transition`, hover color change).  
Chuẩn hóa cho các trang tới:

- **Hover lift card**: `transition-all duration-200 ease-out`, hover `-translate-y-0.5`
- **Button transition**: `duration-200`, chỉ đổi color/shadow nhẹ
- **Fade in section**: `duration-300~500`, stagger nhẹ cho list/card
- **Không lạm dụng**: tránh animation dài hoặc flashy

### Duration rules

- Micro-interactions: `150-200ms`
- Section reveal: `300-500ms`
- Tuyệt đối tránh > `700ms` cho UI chính

---

## 12) Writing Style

### Giọng thương hiệu

- **Confident**: tự tin nhưng không phô trương
- **Clear**: câu ngắn, lợi ích cụ thể
- **Motivating**: tập trung kết quả học được
- **Educational**: có định hướng học tập rõ
- **Premium**: chuyên nghiệp, tinh gọn

### Mẫu heading/CTA nên dùng

- Heading: “Learn English Faster, Speak with Confidence”
- Subheading: nêu outcome + phương pháp
- CTA:
  - `Start Free Trial`
  - `Book a Free Level Assessment`
  - `Explore course`

Không dùng copy mơ hồ kiểu “Click here”, “Submit”.

---

## 13) Do / Don't

### DO

- Dùng whitespace rộng và có nhịp.
- Dùng card bo góc lớn, border sáng, shadow mềm.
- Giữ 1 palette xanh/navy/slate nhất quán.
- Dùng cùng kiểu CTA giữa các trang.
- Giữ layout theo container chuẩn `max-w-7xl`.

### DON'T

- Trộn màu ngẫu nhiên ngoài palette.
- Dùng nhiều font family.
- Dùng radius lộn xộn giữa component.
- Nhồi quá nhiều text trong 1 block.
- Dùng animation nặng làm giảm cảm giác premium.

---

## 14) Future Prompt Rules for Cursor

Sử dụng nguyên văn đoạn sau khi tạo màn hình mới:

> **"When creating any future page in this project, strictly follow DESIGN_SYSTEM.md and keep visual consistency with the landing page."**

Khuyến nghị thêm vào mọi prompt:

- “Reuse existing utility classes (`section-container`, `section-spacing`, `soft-card`).”
- “Preserve FluentPath color, typography, spacing, and CTA style.”

---

## Appendix: Existing Utility Tokens (Code Source)

- `.section-container` → `mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8`
- `.section-spacing` → `py-14 sm:py-16 lg:py-20`
- `.soft-card` → `rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_-12px_rgba(15,23,42,0.25)]`

Đây là 3 utility cốt lõi cần tiếp tục tái sử dụng trên toàn bộ sản phẩm.
