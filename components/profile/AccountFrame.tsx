"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import { SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { loginUrl } from "@/lib/login-redirect";
import { mainArea, roleLabel } from "@/lib/permissions";
import { storage } from "@/lib/storage";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";

/** Account pages, shown inside the dashboard of whoever is signed in. */
export default function AccountFrame({
  title,
  subtitle,
  back,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: { label: string; href: string };
  children: ReactNode;
}) {
  const router = useRouter();
  const auth = useAuthSnapshot();

  useEffect(() => {
    // The snapshot is still empty right after a page load, so ask storage.
    if (!storage.getToken()) router.replace(loginUrl());
  }, [auth.token, router]);

  // The role is only known once the snapshot is filled.
  if (!auth.token) return <div className="min-h-dvh bg-slate-50" />;

  const role = mainArea(auth.user) ?? "student";
  return (
    <DashboardLayout
      requiredRole={role}
      roleLabel={roleLabel(role)}
      title={title}
      subtitle={subtitle}
      back={back}
      sidebarItems={SIDEBAR_ITEMS[role]}
    >
      {children}
    </DashboardLayout>
  );
}
