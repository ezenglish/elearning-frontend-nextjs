import { authService } from "@/services/auth.service";
import { storage } from "./storage";

/** Signs out locally at once; the server revokes the refresh cookie in the background. */
export function logout() {
  authService.logout().catch(() => {});
  storage.clearAll();
}
