"use client";

import { useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { notificationService, type BroadcastAudience } from "@/services/notification.service";

const AUDIENCES: { value: BroadcastAudience; label: string }[] = [
  { value: "all", label: "Tất cả mọi người" },
  { value: "student", label: "Học viên" },
  { value: "teacher", label: "Giáo viên" },
];

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-blue-500";

export default function AdminNotificationsPage() {
  const confirm = useConfirm();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState<BroadcastAudience>("all");
  const [sending, setSending] = useState(false);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !message.trim()) {
      notify.error("Vui lòng nhập tiêu đề và nội dung.");
      return;
    }
    const target = AUDIENCES.find((item) => item.value === audience)!.label.toLowerCase();
    const confirmed = await confirm({
      title: "Gửi thông báo?",
      description: `Thông báo "${title.trim()}" sẽ được gửi đến ${target} và không thể thu hồi.`,
      confirmLabel: "Gửi",
      cancelLabel: "Hủy",
      variant: "primary",
    });
    if (!confirmed) return;

    setSending(true);
    try {
      const { recipients } = await notificationService.broadcast({ title, message, audience });
      notify.success(`Đã gửi thông báo đến ${recipients} người.`);
      setTitle("");
      setMessage("");
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể gửi thông báo. Vui lòng thử lại."));
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Gửi thông báo"
      subtitle="Thông báo từ trung tâm sẽ hiện ở chuông thông báo của người nhận."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
    >
      <form onSubmit={send} className="soft-card max-w-2xl space-y-5 p-6">
        <label className="block text-sm font-semibold text-slate-700">
          Người nhận
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value as BroadcastAudience)}
            className={inputClass}
          >
            {AUDIENCES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          Tiêu đề
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={255}
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          Nội dung
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={2000}
            rows={5}
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          disabled={sending}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {sending ? "Đang gửi..." : "Gửi thông báo"}
        </button>
      </form>
    </DashboardLayout>
  );
}
