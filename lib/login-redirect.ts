import { homeHref } from "@/constants/dashboard-nav";
import { canOpen, type Area } from "@/lib/permissions";
import { storage } from "@/lib/storage";

const SIGNED_OUT_KEY = "signed_out_at";

// The user chose to sign out, unlike a session that expired.
let signedOut = false;

if (typeof window !== "undefined") {
  // Signing in or out in one tab applies to the others.
  window.addEventListener("storage", (event) => {
    if (event.key === SIGNED_OUT_KEY) signedOut = true;
    else if (event.key === "access_token" && event.newValue) signedOut = false;
  });
}

/** Call before clearing the session: page guards react to the missing token at once. */
export function markSignedOut() {
  signedOut = true;
  localStorage.setItem(SIGNED_OUT_KEY, String(Date.now()));
}

/**
 * Login URL that brings the user back to the page they tried to open. After a
 * sign-out it is plain: the next person to sign in must not land on (or read
 * from the address bar) the page of the previous one.
 */
export function loginUrl(): string {
  const { pathname, search } = window.location;
  return signedOut || pathname === "/" || pathname.startsWith("/login")
    ? "/login"
    : `/login?next=${encodeURIComponent(pathname + search)}`;
}

/** Where a signed-in user goes from the login page. */
export function afterLoginUrl(): string {
  signedOut = false;
  const user = storage.getUser();
  const home = homeHref(user);

  const next = new URLSearchParams(window.location.search).get("next") ?? "";
  // Same-site paths only, otherwise a crafted link could send users elsewhere.
  if (!/^\/(?![/\\])/.test(next) || next.startsWith("/login")) return home;
  // Another role's dashboard, e.g. after signing in with a different account.
  const area = /^\/dashboard\/(student|teacher|admin)(?![\w-])/.exec(next)?.[1] as Area | undefined;
  if (area && !canOpen(user, area)) return home;
  return next;
}
