export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="section-container grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-blue-600 px-2 py-1 text-sm font-bold text-white">
              EZE
            </span>
            <p className="text-lg font-semibold text-white">EasyEnglish</p>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            Premium English learning platform for ambitious learners who want real
            speaking confidence for work, study, and life.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Company</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>About Us</li>
            <li>Careers</li>
            <li>Blog</li>
            <li>Contact</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Resources</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>Help Center</li>
            <li>Community</li>
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © 2026 EasyEnglish. All rights reserved.
      </div>
    </footer>
  );
}