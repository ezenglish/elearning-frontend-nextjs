"use client";

import { useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import PasswordField, { passwordError, randomPassword } from "@/components/admin/PasswordField";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { notifyApiError } from "@/lib/api-error";
import { adminService, type AdminUser } from "@/services/admin.service";

export default function ResetPasswordDialog({
  user,
  onClose,
  onDone,
}: {
  user: AdminUser;
  onClose: () => void;
  onDone: (password: string) => void;
}) {
  const [password, setPassword] = useState(randomPassword);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problem = passwordError(password);
    setError(problem);
    if (problem) return;
    setSaving(true);
    try {
      await adminService.resetPassword(user.user_id, password);
      onDone(password);
    } catch (err) {
      notifyApiError(err, "Chưa đặt lại được mật khẩu. Vui lòng thử lại.");
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Đặt lại mật khẩu"
      description={`${user.full_name || user.email} sẽ bị đăng xuất khỏi mọi thiết bị.`}
      icon={KeyRound}
      tone="amber"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form="reset-password-form" disabled={saving}>
            {saving ? "Đang lưu..." : "Đặt lại mật khẩu"}
          </Button>
        </>
      }
    >
      <form id="reset-password-form" onSubmit={submit} noValidate>
        <PasswordField value={password} error={error} onChange={setPassword} />
      </form>
    </Modal>
  );
}
