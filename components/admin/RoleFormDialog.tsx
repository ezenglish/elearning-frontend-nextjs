"use client";

import { useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { notifyApiError } from "@/lib/api-error";
import { roleLabel } from "@/lib/permissions";
import { adminService, type AdminRole, type PermissionInfo } from "@/services/admin.service";

const GROUPS = [
  { key: "teaching", label: "Giảng dạy" },
  { key: "admin", label: "Quản trị" },
] as const;

/** Creates a role, or edits `role` when given. Mount it to open it. */
export default function RoleFormDialog({
  role,
  permissions,
  onClose,
  onSaved,
}: {
  role?: AdminRole;
  permissions: PermissionInfo[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(role?.role_name ?? "");
  const [granted, setGranted] = useState(role?.permissions ?? []);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Tên vai trò cần ít nhất 2 ký tự.");
      return;
    }
    setSaving(true);
    try {
      const payload = { role_name: name, permissions: granted };
      if (role) await adminService.updateRole(role.role_id, payload);
      else await adminService.createRole(payload);
      onSaved();
    } catch (err) {
      notifyApiError(err, "Chưa lưu được vai trò. Vui lòng thử lại.");
      setSaving(false);
    }
  }

  return (
    <Modal
      title={role ? `Sửa vai trò ${roleLabel(role.role_name)}` : "Tạo vai trò"}
      description={role?.user_count ? `Thay đổi áp dụng ngay cho ${role.user_count} tài khoản.` : undefined}
      icon={ShieldCheck}
      width={600}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form="role-form" disabled={saving}>
            {saving ? "Đang lưu..." : role ? "Lưu thay đổi" : "Tạo vai trò"}
          </Button>
        </>
      }
    >
      <form id="role-form" onSubmit={submit} noValidate className="space-y-5">
        {role?.built_in ? null : (
          <Field label="Tên vai trò" required error={error}>
            <Input
              value={name}
              maxLength={50}
              aria-invalid={Boolean(error)}
              placeholder="Ví dụ: Trợ giảng"
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
            />
          </Field>
        )}
        {GROUPS.map((group) => (
          <fieldset key={group.key}>
            <legend className="text-sm font-semibold text-slate-900">{group.label}</legend>
            {permissions
              .filter((item) => item.group === group.key)
              .map((item) => (
                <label key={item.key} className="flex cursor-pointer items-start gap-3 py-2.5 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
                    checked={granted.includes(item.key)}
                    onChange={(event) =>
                      setGranted(event.target.checked ? [...granted, item.key] : granted.filter((key) => key !== item.key))
                    }
                  />
                  <span>
                    <span className="block font-medium text-slate-900">{item.label}</span>
                    <span className="block text-slate-600">{item.description}</span>
                  </span>
                </label>
              ))}
          </fieldset>
        ))}
      </form>
    </Modal>
  );
}
