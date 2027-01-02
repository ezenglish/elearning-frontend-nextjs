"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import RoleFormDialog from "@/components/admin/RoleFormDialog";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { notifyApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { roleLabel } from "@/lib/permissions";
import { adminService, type AdminRole } from "@/services/admin.service";

/** Built-in roles whose rights are fixed. */
const FIXED: Record<string, string> = {
  admin: "Toàn quyền.",
  student: "Dùng các chức năng học tập.",
};

export default function AdminRolesPage() {
  const confirm = useConfirm();
  const list = useApiData(adminService.getRoles);
  const [editing, setEditing] = useState<AdminRole | "new" | null>(null);

  const reload = async () => list.setData(await adminService.getRoles());

  async function remove(role: AdminRole) {
    const ok = await confirm({
      title: `Xóa vai trò ${role.role_name}?`,
      description: "Vai trò bị xóa hẳn và không khôi phục được.",
      confirmLabel: "Xóa vai trò",
      variant: "danger",
    });
    if (!ok) return;
    try {
      await adminService.deleteRole(role.role_id);
      notify.success("Đã xóa vai trò.");
      await reload();
    } catch (error) {
      notifyApiError(error, "Chưa xóa được vai trò. Vui lòng thử lại.");
    }
  }

  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Vai trò và quyền"
      subtitle="Mỗi vai trò mở một số chức năng. Gán vai trò cho từng người ở mục Tài khoản."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
      actions={
        <Button disabled={!list.data} onClick={() => setEditing("new")}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Tạo vai trò
        </Button>
      }
    >
      <div className="soft-card">
        {list.data ? (
          <ul className="divide-y divide-border">
            {list.data.roles.map((role) => (
              <li key={role.role_id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="min-w-0">
                  <h2 className="break-words font-bold text-slate-900">
                    {roleLabel(role.role_name)}
                    <span className="font-normal text-slate-600"> ({role.user_count} tài khoản)</span>
                  </h2>
                  {FIXED[role.role_name] ? (
                    <p className="mt-1 text-sm text-slate-600">{FIXED[role.role_name]}</p>
                  ) : role.permissions.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {list.data!.permissions
                        .filter((item) => role.permissions.includes(item.key))
                        .map((item) => (
                          <span key={item.key} className="ui-badge ui-badge-default">
                            {item.label}
                          </span>
                        ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-slate-600">Chưa có quyền nào.</p>
                  )}
                </div>
                {FIXED[role.role_name] ? null : (
                  <div className="flex shrink-0 gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditing(role)}>
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Sửa quyền
                    </Button>
                    {role.built_in ? null : (
                      <Button variant="ghost" size="icon" aria-label={`Xóa vai trò ${role.role_name}`} onClick={() => remove(role)}>
                        <Trash2 className="h-4.5 w-4.5 text-red-700" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6">
            <DataState {...list} empty="" />
          </div>
        )}
      </div>

      {editing && list.data ? (
        <RoleFormDialog
          role={editing === "new" ? undefined : editing}
          permissions={list.data.permissions}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            notify.success("Đã lưu vai trò.");
            reload().catch((error) => notifyApiError(error, "Chưa tải lại được danh sách."));
          }}
        />
      ) : null}
    </DashboardLayout>
  );
}
