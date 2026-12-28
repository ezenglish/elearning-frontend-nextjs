"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginUrl } from "@/lib/login-redirect";
import { canOpen, type Area } from "@/lib/permissions";
import { storage } from "@/lib/storage";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import { authService } from "@/services/auth.service";

let syncedToken: string | null = null;

/** Once per page load: roles and permissions may have changed since sign-in. */
function syncUser(token: string) {
  if (syncedToken === token) return;
  syncedToken = token;
  authService
    .profile()
    .then(({ full_name, roles, permissions }) => {
      if (storage.getToken() !== token) return;
      storage.setUser({ ...storage.getUser(), full_name, roles, permissions });
    })
    .catch(() => {});
}

/**
 * Draws a page only for a signed-in user (who may open the `role` dashboard, when given); everyone
 * else is sent away before anything shows. The API checks every request too.
 */
export default function RequireAuth({ role, children }: { role?: Area; children: ReactNode }) {
  const router = useRouter();
  const auth = useAuthSnapshot();

  useEffect(() => {
    // The snapshot is still empty right after a page load, so ask storage.
    const token = storage.getToken();
    if (!token) router.replace(loginUrl());
    else if (role && !canOpen(storage.getUser(), role)) router.replace("/");
    if (token) syncUser(token);
  }, [auth, role, router]);

  if (!auth.token || (role && !canOpen(auth.user, role))) return <div className="min-h-dvh bg-[var(--background)]" />;
  return <>{children}</>;
}
