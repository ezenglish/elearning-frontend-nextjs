"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Menu } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import AccountMenu from "@/components/dashboard/AccountMenu";
import NotificationBell from "@/components/notifications/NotificationBell";

type DashboardHeaderProps = {
  title: string;
  subtitle?: string;
  roleLabel?: string;
  /** Link above the title that leads to the parent page. */
  back?: { label: string; href: string } | { label: string; onClick: () => void };
  /** Main buttons of the page, to the right of the title. */
  actions?: ReactNode;
  onOpenMobileMenu?: () => void;
  dashboardHref: string;
};

/**
 * Phones: a white bar (logo, bell, menu) above the title.
 * From `lg`: title, page actions, bell and account on one row.
 */
export default function DashboardHeader({
  title,
  subtitle,
  roleLabel,
  back,
  actions,
  onOpenMobileMenu,
  dashboardHref,
}: DashboardHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-start gap-x-4 gap-y-4">
      <div className="order-1 -mx-4 -mt-4 flex h-16 w-[calc(100%+2rem)] items-center justify-between bg-white px-4 sm:-mx-6 sm:-mt-6 sm:w-[calc(100%+3rem)] sm:px-6 lg:order-3 lg:m-0 lg:h-auto lg:w-auto lg:gap-4 lg:bg-transparent lg:p-0">
        <Link href="/" className="focus-ring rounded-lg lg:hidden">
          <BrandLogo className="h-12" />
        </Link>
        <div className="flex items-center gap-1 lg:gap-4">
          <NotificationBell />
          <div className="hidden lg:block">
            <AccountMenu
              roleLabel={roleLabel}
              homeHref={dashboardHref}
              coursesHref={
                dashboardHref === "/dashboard/student" ? "/dashboard/student/my-courses" : undefined
              }
            />
          </div>
          {onOpenMobileMenu ? (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Mở menu điều hướng"
              className="focus-ring inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="order-2 w-full min-w-0 lg:order-1 lg:w-auto lg:flex-1">
        {back && "onClick" in back ? (
          <button
            type="button"
            onClick={back.onClick}
            className="focus-ring mb-2 inline-flex items-center gap-2 rounded text-sm font-semibold text-slate-600 hover:text-primary-hover"
          >
            <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
            {back.label}
          </button>
        ) : back ? (
          <Link
            href={back.href}
            className="focus-ring mb-2 inline-flex items-center gap-2 rounded text-sm font-semibold text-slate-600 hover:text-primary-hover"
          >
            <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
            {back.label}
          </Link>
        ) : null}
        <h1 className="text-[1.75rem] font-bold leading-9 text-slate-900">{title}</h1>
        {subtitle ? <p className="text-sm text-slate-600 lg:text-base">{subtitle}</p> : null}
      </div>

      {actions ? (
        <div className="order-3 flex w-full flex-wrap gap-3 lg:order-2 lg:w-auto">{actions}</div>
      ) : null}
    </header>
  );
}
