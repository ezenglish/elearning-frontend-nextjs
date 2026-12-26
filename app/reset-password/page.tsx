import { redirect } from "next/navigation";

// No reset links are issued yet, so there is nothing to reset here.
export default function ResetPasswordPage() {
  redirect("/forgot-password");
}
