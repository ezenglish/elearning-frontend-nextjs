const navLinks = [
  { label: "Trang chủ", href: "#trang-chu" },
  { label: "Khóa học", href: "#khoa-hoc" },
  { label: "Đánh giá", href: "#danh-gia" },
  { label: "Liên hệ", href: "#lien-he" },
];
import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <nav className="section-container flex h-18 items-center justify-between">
        <a href="#trang-chu" className="flex items-center gap-3">
          <Image
            src="/1.jpg"
            alt="Logo Easy English"
            width={46}
            height={46}
            className="rounded-xl object-cover w-10 h-auto"
            priority
          />

          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-blue-600 sm:text-lg">
              EASY ENGLISH
            </span>

            <span className="hidden text-xs font-medium text-cyan-400 sm:block">
              Mở khóa tiềm năng của bạn
            </span>
          </div>
        </a>

        <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition hover:text-blue-600"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:block"
          >
            Đăng nhập
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
          >
            Đăng ký
          </Link>
        </div>
      </nav>
    </header>
  );
}