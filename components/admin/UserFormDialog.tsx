"use client";

import { useState, type FormEvent } from "react";
import { UserRound } from "lucide-react";
import PasswordField, { passwordError, randomPassword } from "@/components/admin/PasswordField";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { notifyApiError } from "@/lib/api-error";
import { roleLabel } from "@/lib/permissions";
import { adminService, type AdminRole, type AdminUser } from "@/services/admin.service";

/** Creates an account, or edits `user` when given. Mount it to open it. */
export default function UserFormDialog({
  user,
  roles,
  isSelf = false,
  onClose,
  onSaved,
}: {
  user?: AdminUser;
  /** Roles the signed-in person may hand out. */
  roles: AdminRole[];
  isSelf?: boolean;
  onClose: () => void;
  onSaved: (user: AdminUser, password?: string) => void;
}) {
  const [form, setForm] = useState({
    full_name: user?.full_name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    country: user?.country ?? "",
    bio: user?.bio ?? "",
  });
  const [password, setPassword] = useState(randomPassword);
  const [roleIds, setRoleIds] = useState(() =>
    user
      ? user.user_roles.flatMap(({ roles: role }) => role?.role_id ?? [])
      : roles.filter((role) => role.role_name === "student").map((role) => role.role_id)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    "aria-invalid": Boolean(errors[key]),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm({ ...form, [key]: event.target.value });
      setErrors({ ...errors, [key]: "" });
    },
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.full_name.trim().length < 2) next.full_name = "Họ và tên cần ít nhất 2 ký tự.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Email chưa đúng định dạng.";
    if (form.phone.trim() && !/^[0-9+\s().-]{8,15}$/.test(form.phone.trim()))
      next.phone = "Số điện thoại chưa đúng định dạng.";
    if (!user && passwordError(password)) next.password = passwordError(password);
    if (!isSelf && roleIds.length === 0) next.roles = "Hãy chọn ít nhất một vai trò.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      if (user) {
        const { email, ...info } = form;
        const saved = await adminService.updateUser(user.user_id, {
          ...info,
          // Untouched, an address with capitals stays the way its owner types it.
          ...(email.trim() !== user.email && { email }),
          ...(!isSelf && { role_ids: roleIds }),
        });
        onSaved(saved);
      } else {
        const { full_name, email, phone } = form;
        onSaved(await adminService.createUser({ full_name, email, phone, password, role_ids: roleIds }), password);
      }
    } catch (error) {
      notifyApiError(error, "Chưa lưu được tài khoản. Vui lòng thử lại.");
      setSaving(false);
    }
  }

  return (
    <Modal
      title={user ? "Sửa tài khoản" : "Tạo tài khoản"}
      icon={UserRound}
      width={500}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form="user-form" disabled={saving}>
            {saving ? "Đang lưu..." : user ? "Lưu thay đổi" : "Tạo tài khoản"}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} noValidate className="space-y-4">
        <Field label="Họ và tên" required error={errors.full_name}>
          <Input {...bind("full_name")} maxLength={120} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" required error={errors.email} hint={user ? "Dùng để đăng nhập." : undefined}>
            <Input {...bind("email")} type="email" maxLength={120} autoComplete="off" />
          </Field>
          <Field label="Số điện thoại" optional error={errors.phone}>
            <Input {...bind("phone")} type="tel" maxLength={20} />
          </Field>
        </div>
        {user ? (
          <>
            <Field label="Quốc gia" optional>
              <Input {...bind("country")} maxLength={50} />
            </Field>
            <Field label="Giới thiệu" optional>
              <Textarea {...bind("bio")} rows={3} maxLength={2000} />
            </Field>
          </>
        ) : (
          <PasswordField value={password} error={errors.password} onChange={setPassword} />
        )}
        {isSelf ? (
          <p className="text-sm text-slate-600">Bạn không thể đổi vai trò của chính mình.</p>
        ) : (
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-slate-900">
              Vai trò<span className="text-red-700"> *</span>
            </legend>
            <div className="grid gap-x-5 sm:grid-cols-2">
              {roles.map((role) => (
                <label key={role.role_id} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-900">
                  <input
                    type="checkbox"
                    className="h-5 w-5 shrink-0 accent-primary"
                    checked={roleIds.includes(role.role_id)}
                    onChange={(event) =>
                      setRoleIds(
                        event.target.checked
                          ? [...roleIds, role.role_id]
                          : roleIds.filter((id) => id !== role.role_id)
                      )
                    }
                  />
                  <span className="min-w-0 break-words">{roleLabel(role.role_name)}</span>
                </label>
              ))}
            </div>
            {errors.roles ? (
              <p role="alert" className="mt-1.5 text-sm text-red-700">{errors.roles}</p>
            ) : null}
          </fieldset>
        )}
      </form>
    </Modal>
  );
}
