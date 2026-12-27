"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT_URL } from "@/constants/contact";

// Only pages that exist. Policy, careers and blog links return once those pages do.
const columns = [
  {
    title: "Khám phá",
    links: [
      { label: "Khóa học và học phí", href: "/#khoa-hoc" },
      { label: "Đánh giá", href: "/#danh-gia" },
      { label: "Câu hỏi thường gặp", href: "/#faq" },
    ],
  },
  {
    title: "Hỗ trợ",
    links: [
      { label: "Nhắn tư vấn qua Facebook", href: CONTACT_URL },
      { label: "Đăng nhập", href: "/login" },
      { label: "Tạo tài khoản", href: "/register" },
    ],
  },
];

export default function Footer() {
  const pathname = usePathname();

    // Kiểm tra nếu đang ở trang làm bài kiểm tra (mock/practice/review) - sẽ có footer riêng
  const isOnPracticeTest = pathname?.includes("/mock/") || pathname?.includes("/practice/") || pathname?.includes("/review/");
  // Khu vực học tập có điều hướng riêng, footer giới thiệu chỉ gây nhiễu
  const isAppRoute = pathname?.startsWith("/dashboard") || pathname?.startsWith("/homework");
  
  // Không render Footer nếu đang ở trang làm bài kiểm tra
  if (isOnPracticeTest || isAppRoute) {
    return null;
  }

  return (
    <footer id="lien-he" className="scroll-mt-24 bg-slate-950 text-slate-300">
      <div className="section-container grid gap-10 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="text-lg font-semibold text-white">EasyEnglish</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed">
            Nền tảng học tiếng Anh cho người học nghiêm túc, mong muốn giao tiếp tự
            tin phục vụ công việc, học tập và phát triển sự nghiệp.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-sm font-semibold text-white">{column.title}</p>
            <ul className="mt-2 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center hover:text-white hover:underline"
                    {...(link.href.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-400">
        © 2026 EasyEnglish. Bảo lưu mọi quyền.
      </div>
    </footer>
  );
}