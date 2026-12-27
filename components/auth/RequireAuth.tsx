"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginUrl } from "@/lib/login-redirect";
import { storage } from "@/lib/storage";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import type { AuthUser } from "@/types/auth.type";

function hasRole(user: AuthUser | null, role?: string) {
  if (!role) return true;
  return (user?.roles ?? []).some((item) => String(item).trim().toLowerCase() === role);
}

/**
 * Draws a page only for a signed-in user (with `role`, when given); everyone
 * else is sent away before anything shows. The API checks every request too.
 */
export default function RequireAuth({ role, children }: { role?: string; children: ReactNode }) {
  const router = useRouter();
  const auth = useAuthSnapshot();

  useEffect(() => {
    // The snapshot is still empty right after a page load, so ask storage.
    if (!storage.getToken()) router.replace(loginUrl());
    else if (!hasRole(storage.getUser(), role)) router.replace("/");
  }, [auth, role, router]);

  if (!auth.token || !hasRole(auth.user, role)) return <div className="min-h-dvh bg-[var(--background)]" />;
  return <>{children}</>;
}
