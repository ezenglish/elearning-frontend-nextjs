"use client";

import { Megaphone, Send } from "lucide-react";
import { useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { useConfirm } from "@/components/ui/confirm-dialog";
import Field from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { notificationService, type BroadcastAudience } from "@/services/notification.service";

const AUDIENCES: { value: BroadcastAudience; label: string }[] = [
  { value: "all", label: "Tất cả mọi người" },
  { value: "student", label: "Học viên" },
  { value: "teacher", label: "Giảng viên" },
];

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
      subtitle="Thông báo hiện ở chuông của người nhận."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
    >
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_23rem]">
        <form onSubmit={send} className="soft-card space-y-5 p-6">
          <Field label="Người nhận">
            <Select
              value={audience}
              onValueChange={(value: string) => setAudience(value as BroadcastAudience)}
            >
              {AUDIENCES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Tiêu đề" required>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={255}
              placeholder="Ví dụ: Lịch nghỉ Tết Dương lịch"
              className="ui-field"
            />
          </Field>
          <Field label="Nội dung" required>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={2000}
              rows={5}
              className="ui-field"
            />
          </Field>
          <div className="flex justify-end">
            <button type="submit" disabled={sending} className="ui-btn ui-btn-primary w-full sm:w-auto">
              <Send className="h-5 w-5" aria-hidden="true" />
              {sending ? "Đang gửi..." : "Gửi thông báo"}
            </button>
          </div>
        </form>
        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Người nhận sẽ thấy</h2>
          <div className="mt-4 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary-hover">
              <Megaphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="break-words font-semibold text-slate-900">{title.trim() || "Tiêu đề thông báo"}</p>
              <p className="whitespace-pre-line break-words text-sm text-slate-600">
                {message.trim() || "Nội dung sẽ hiện ở đây khi bạn nhập."}
              </p>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
