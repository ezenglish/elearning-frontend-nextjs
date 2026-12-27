import { storage } from "@/lib/storage";

/** Login URL that brings the user back to the page they tried to open. */
export function loginUrl(): string {
  const { pathname, search } = window.location;
  return pathname === "/" || pathname.startsWith("/login")
    ? "/login"
    : `/login?next=${encodeURIComponent(pathname + search)}`;
}

/** Where a signed-in user goes from the login page. */
export function afterLoginUrl(): string {
  const user = storage.getUser() as { roles?: string[] } | null;
  const role = user?.roles?.[0]?.trim().toLowerCase() ?? "";
  const home = ["student", "teacher", "admin"].includes(role) ? `/dashboard/${role}` : "/";

  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  // Same-site paths only, otherwise a crafted link could send users elsewhere.
  if (!/^\/(?![/\\])/.test(next) || next.startsWith("/login")) return home;
  // Another role's dashboard, e.g. after signing in with a different account.
  if (next.startsWith("/dashboard/") && !`${next}/`.startsWith(`${home}/`)) return home;
  return next;
}
