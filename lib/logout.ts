import { authService } from "@/services/auth.service";
import { markSignedOut } from "./login-redirect";
import { storage } from "./storage";

/** Signs out locally at once; the server revokes the refresh cookie in the background. */
export function logout() {
  markSignedOut();
  authService.logout().catch(() => {});
  storage.clearAll();
}
