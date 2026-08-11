"use client";

import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

    // Kiểm tra nếu đang ở trang làm bài kiểm tra (mock/practice/review) - sẽ có footer riêng
  const isOnPracticeTest = pathname?.includes("/mock/") || pathname?.includes("/practice/") || pathname?.includes("/review/");
  
  // Không render Footer nếu đang ở trang làm bài kiểm tra
  if (isOnPracticeTest) {
    return null;
  }

  return (
    <footer id="lien-he" className="scroll-mt-24 bg-slate-950 text-slate-300">
      <div className="section-container grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-[#2B6BF3] px-2 py-1 text-sm font-bold text-white">
              EZE
            </span>
            <p className="text-lg font-semibold text-white">EasyEnglish</p>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            Nền tảng học tiếng Anh cao cấp cho người học nghiêm túc, mong muốn giao
            tiếp tự tin phục vụ công việc, học tập và phát triển sự nghiệp.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Về EasyEnglish</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>Giới thiệu</li>
            <li>Tuyển dụng</li>
            <li>Blog</li>
            <li>Liên hệ</li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-white">Tài nguyên</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>Trung tâm hỗ trợ</li>
            <li>Cộng đồng học viên</li>
            <li>Chính sách bảo mật</li>
            <li>Điều khoản sử dụng</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        © 2026 EasyEnglish. Bảo lưu mọi quyền.
      </div>
    </footer>
  );
}