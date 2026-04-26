"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { storage } from "@/src/lib/storage";

type HeaderProps = {
  title: string;
  subtitle?: string;
};

export default function Header({ title, subtitle }: HeaderProps) {
  const router = useRouter();
  const user = useMemo(() => storage.getUser?.(), []);
  const name = user?.name || user?.full_name || "Học viên";

  const onLogout = () => {
    storage.clearAll?.();
    router.push("/login");
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle ?? "\u00A0"}</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="hidden rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700 sm:block"
          aria-label="Thông báo"
        >
          🔔
        </button>
        <div className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 sm:block">
          {name}
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
        >
          Đăng xuất
        </button>
      </div>
    </header>
  );
}

