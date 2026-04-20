const navLinks = [
  { label: "Courses", href: "#courses" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <nav className="section-container flex h-18 items-center justify-between">
        <a href="#" className="flex items-center gap-2">
          <span className="rounded-xl bg-blue-600 px-2 py-1 text-sm font-bold text-white">
            EZE
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            EasyEnglish
          </span>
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
          <button className="hidden rounded-xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:block">
            Login
          </button>
          <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700">
            Start Free Trial
          </button>
        </div>
      </nav>
    </header>
  );
}