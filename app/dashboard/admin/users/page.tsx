"use client";

import { useState } from "react";
import { KeyRound, Lock, LockOpen, Pencil, RotateCcw, Trash2, UserPlus } from "lucide-react";
import CredentialsDialog, { type Credentials } from "@/components/admin/CredentialsDialog";
import ResetPasswordDialog from "@/components/admin/ResetPasswordDialog";
import UserFormDialog from "@/components/admin/UserFormDialog";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import Pager, { usePages } from "@/components/dashboard/Pager";
import SearchField from "@/components/dashboard/SearchField";
import MoreMenu from "@/components/teacher/exam/MoreMenu";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { notifyApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { roleLabel, roleNames } from "@/lib/permissions";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import { adminService, type AdminUser, type RoleList } from "@/services/admin.service";

type State = "active" | "locked" | "deleted";

const TABS: { value: State; label: string; empty: string }[] = [
  { value: "active", label: "Hoạt động", empty: "Không có tài khoản nào." },
  { value: "locked", label: "Đã khóa", empty: "Không có tài khoản nào bị khóa." },
  { value: "deleted", label: "Đã xóa", empty: "Không có tài khoản nào đã xóa." },
];

const stateOf = (user: AdminUser): State =>
  user.deleted_at ? "deleted" : user.is_active === false ? "locked" : "active";

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleDateString("vi-VN") : "–");

/** Roles that reach the admin area. Only an admin may hand them out or touch their holders. */
const privilegedRoles = ({ roles, permissions }: RoleList) => {
  const adminKeys = permissions.filter((item) => item.group === "admin").map((item) => item.key);
  return new Set(
    roles.filter((role) => role.permissions.some((key) => adminKeys.includes(key))).map((role) => role.role_id)
  );
};

export default function AdminUsersPage() {
  const confirm = useConfirm();
  const me = useAuthSnapshot().user;
  const users = useApiData(adminService.getUsers);
  const roles = useApiData(adminService.getRoles);
  const [tab, setTab] = useState<State>("active");
  const [search, setSearch] = useState("");
  const [roleId, setRoleId] = useState("");
  const [editing, setEditing] = useState<AdminUser | "new" | null>(null);
  const [resetting, setResetting] = useState<AdminUser | null>(null);
  const [credentials, setCredentials] = useState<Credentials | null>(null);

  const isAdmin = roleNames(me).includes("admin");
  const privileged = roles.data ? privilegedRoles(roles.data) : new Set<string>();
  const assignable = (roles.data?.roles ?? []).filter((role) => isAdmin || !privileged.has(role.role_id));
  const canManage = (user: AdminUser) =>
    isAdmin || !user.user_roles.some((item) => item.roles && privileged.has(item.roles.role_id));

  const keyword = search.trim().toLowerCase();
  const matching = (users.data ?? []).filter(
    (user) =>
      `${user.full_name ?? ""} ${user.email} ${user.phone ?? ""}`.toLowerCase().includes(keyword) &&
      (!roleId || user.user_roles.some((item) => item.roles?.role_id === roleId))
  );
  const inTab = matching.filter((user) => stateOf(user) === tab);
  const { shown, ...pages } = usePages(inTab);

  const put = (saved: AdminUser) =>
    users.setData((list) =>
      list?.some((user) => user.user_id === saved.user_id)
        ? list.map((user) => (user.user_id === saved.user_id ? saved : user))
        : [saved, ...(list ?? [])]
    );

  async function run(action: Promise<AdminUser>, done: string) {
    try {
      put(await action);
      notify.success(done);
    } catch (error) {
      notifyApiError(error, "Chưa thực hiện được. Vui lòng thử lại.");
    }
  }

  /** Locking and deleting both sign the person out. */
  async function stop(user: AdminUser, kind: "lock" | "delete") {
    const name = user.full_name || user.email;
    const classes = user._count.classes
      ? ` Người này đang dạy ${user._count.classes} lớp, hãy bàn giao trước.`
      : "";
    const ok = await confirm(
      kind === "lock"
        ? {
            title: `Khóa tài khoản ${name}?`,
            description: `Người này bị đăng xuất và không đăng nhập được cho đến khi bạn mở khóa.${classes}`,
            confirmLabel: "Khóa tài khoản",
            variant: "warning",
          }
        : {
            title: `Xóa tài khoản ${name}?`,
            description: `Người này không đăng nhập được nữa. Kết quả học tập vẫn được giữ và bạn có thể khôi phục trong mục Đã xóa.${classes}`,
            confirmLabel: "Xóa tài khoản",
            variant: "danger",
          }
    );
    if (!ok) return;
    if (kind === "lock") await run(adminService.updateUser(user.user_id, { is_active: false }), "Đã khóa tài khoản.");
    else await run(adminService.deleteUser(user.user_id), "Đã xóa tài khoản.");
  }

  const actions = (user: AdminUser) => {
    if (!canManage(user)) return null;
    if (user.deleted_at) {
      return (
        <Button
          variant="outline"
          size="sm"
          onClick={() => run(adminService.restoreUser(user.user_id), "Đã khôi phục tài khoản.")}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Khôi phục
        </Button>
      );
    }
    return (
      <MoreMenu label={user.full_name || user.email}>
        <DropdownMenuItem onClick={() => setEditing(user)}>
          <Pencil className="h-4.5 w-4.5" aria-hidden="true" />
          Sửa thông tin và vai trò
        </DropdownMenuItem>
        {user.user_id === me?.user_id ? null : (
          <>
            <DropdownMenuItem onClick={() => setResetting(user)}>
              <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
              Đặt lại mật khẩu
            </DropdownMenuItem>
            {user.is_active === false ? (
              <DropdownMenuItem
                onClick={() => run(adminService.updateUser(user.user_id, { is_active: true }), "Đã mở khóa tài khoản.")}
              >
                <LockOpen className="h-4.5 w-4.5" aria-hidden="true" />
                Mở khóa
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={() => stop(user, "lock")}>
                <Lock className="h-4.5 w-4.5" aria-hidden="true" />
                Khóa tài khoản
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => stop(user, "delete")} className="text-red-700 hover:bg-red-50 focus:bg-red-50">
              <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
              Xóa tài khoản
            </DropdownMenuItem>
          </>
        )}
      </MoreMenu>
    );
  };

  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Tài khoản"
      subtitle="Tạo, sửa, khóa và xóa tài khoản của trung tâm."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
      actions={
        <Button disabled={!roles.data} onClick={() => setEditing("new")}>
          <UserPlus className="h-5 w-5" aria-hidden="true" />
          Tạo tài khoản
        </Button>
      }
    >
      {roles.error ? <DataState {...roles} empty="" /> : null}
      <Tabs value={tab} onValueChange={(value) => setTab(value as State)}>
        <TabsList>
          {TABS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
              {users.data ? ` (${matching.filter((user) => stateOf(user) === value).length})` : ""}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="my-4 grid gap-3 sm:grid-cols-[minmax(0,28rem)_14rem]">
        <SearchField label="Tìm theo tên, email, số điện thoại" value={search} onChange={setSearch} />
        <Select aria-label="Lọc theo vai trò" value={roleId} onValueChange={setRoleId}>
          <option value="">Mọi vai trò</option>
          {roles.data?.roles.map((role) => (
            <option key={role.role_id} value={role.role_id}>
              {roleLabel(role.role_name)}
            </option>
          ))}
        </Select>
      </div>

      {shown.length ? (
        <>
          <div className="soft-card overflow-hidden">
            <Table className="min-w-[720px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Người dùng</TableHead>
                  <TableHead>Số điện thoại</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead>{tab === "deleted" ? "Ngày xóa" : "Ngày tạo"}</TableHead>
                  <TableHead>
                    <span className="sr-only">Thao tác</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((user) => (
                  <TableRow key={user.user_id}>
                    <TableCell>
                      <p className="font-semibold text-slate-900">
                        {user.full_name || "Chưa có tên"}
                        {user.user_id === me?.user_id ? " (bạn)" : ""}
                      </p>
                      <p className="text-slate-600">{user.email}</p>
                    </TableCell>
                    <TableCell>{user.phone || "–"}</TableCell>
                    <TableCell>
                      {user.user_roles.map(({ roles: role }) => role && roleLabel(role.role_name)).filter(Boolean).join(", ") ||
                        "Chưa có"}
                    </TableCell>
                    <TableCell>{formatDate(tab === "deleted" ? user.deleted_at : user.created_at)}</TableCell>
                    <TableCell className="text-right">{actions(user)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pager {...pages} total={inTab.length} noun="tài khoản" />
        </>
      ) : (
        <div className="soft-card p-6">
          <DataState {...users} empty={TABS.find((item) => item.value === tab)!.empty} />
        </div>
      )}

      {editing ? (
        <UserFormDialog
          user={editing === "new" ? undefined : editing}
          roles={assignable}
          isSelf={editing !== "new" && editing.user_id === me?.user_id}
          onClose={() => setEditing(null)}
          onSaved={(saved, password) => {
            put(saved);
            setEditing(null);
            if (password) setCredentials({ title: "Đã tạo tài khoản", email: saved.email, password });
            else notify.success("Đã lưu thay đổi.");
          }}
        />
      ) : null}
      {resetting ? (
        <ResetPasswordDialog
          user={resetting}
          onClose={() => setResetting(null)}
          onDone={(password) => {
            setCredentials({ title: "Đã đặt lại mật khẩu", email: resetting.email, password });
            setResetting(null);
          }}
        />
      ) : null}
      {credentials ? <CredentialsDialog {...credentials} onClose={() => setCredentials(null)} /> : null}
    </DashboardLayout>
  );
}
