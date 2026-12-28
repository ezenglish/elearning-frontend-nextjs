"use client";

import Link from "next/link";
import { useCallback, useState, type FormEvent, type ReactNode } from "react";
import { Send } from "lucide-react";
import ImagePicker, { usePickedImages } from "@/components/bug-reports/ImagePicker";
import ReportImages from "@/components/bug-reports/ReportImages";
import StatusBadge, { BUG_STATUS } from "@/components/bug-reports/StatusBadge";
import DataState from "@/components/dashboard/DataState";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useApiData } from "@/hooks/useApiData";
import { notifyApiError } from "@/lib/api-error";
import { formatDateTime } from "@/lib/attempt-label";
import { notify } from "@/lib/notify";
import { bugReportService, type BugReport, type BugStatus } from "@/services/bug-report.service";

function Message({
  author,
  date,
  content,
  staff,
  children,
}: {
  author: string;
  date: string;
  content: string;
  staff: boolean;
  children: ReactNode;
}) {
  return (
    <li className={`rounded-2xl p-4 ${staff ? "bg-primary-light" : "bg-slate-50"}`}>
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <span className="font-semibold text-slate-900">{author}</span>
        <span className="text-slate-600">{formatDateTime(date)}</span>
      </p>
      <p className="mt-1 whitespace-pre-line break-words text-slate-900">{content}</p>
      {children}
    </li>
  );
}

/** One report with its answers. `manage` adds the reporter's details and the status. */
export default function BugReportThread({ reportId, manage = false }: { reportId: string; manage?: boolean }) {
  const report = useApiData(useCallback(() => bugReportService.get(reportId), [reportId]));
  const [content, setContent] = useState("");
  const picked = usePickedImages();
  const [busy, setBusy] = useState(false);
  const data = report.data;

  async function run(action: Promise<BugReport>, done: string) {
    setBusy(true);
    try {
      report.setData(await action);
      notify.success(done);
      return true;
    } catch (error) {
      notifyApiError(error, "Chưa thực hiện được. Vui lòng thử lại.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!content.trim()) return;
    if (await run(bugReportService.reply(reportId, content, picked.files), "Đã gửi trả lời.")) {
      setContent("");
      picked.clear();
    }
  }

  if (!data) {
    return (
      <div className="soft-card p-6">
        <DataState {...report} empty="" />
      </div>
    );
  }

  const reporter = data.reporter.name || data.reporter.email;
  return (
    <div className={manage ? "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" : ""}>
      <section className="soft-card min-w-0 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="min-w-0 break-words text-lg font-bold text-slate-900">{data.title}</h2>
          <StatusBadge status={data.status} />
        </div>
        {!manage && data.pagePath ? (
          <p className="mt-1 break-all text-sm text-slate-600">Trang bị lỗi: {data.pagePath}</p>
        ) : null}
        <ul className="mt-5 space-y-3">
          <Message
            author={data.isOwner ? "Bạn" : reporter}
            date={data.createdAt}
            content={data.description}
            staff={false}
          >
            <ReportImages reportId={reportId} ids={data.images} />
          </Message>
          {data.messages.map((message) => (
            <Message
              key={message.id}
              author={
                message.fromStaff
                  ? manage && message.author
                    ? `${message.author} (trung tâm)`
                    : "Trung tâm"
                  : data.isOwner
                    ? "Bạn"
                    : reporter
              }
              date={message.createdAt}
              content={message.content}
              staff={message.fromStaff}
            >
              <ReportImages reportId={reportId} ids={message.images} />
            </Message>
          ))}
        </ul>
        <form onSubmit={send} onPaste={picked.onPaste} className="mt-5 space-y-4 border-t border-border pt-5">
          <Field
            label="Trả lời"
            hint={data.isOwner && data.status === "RESOLVED" ? "Nếu vẫn còn lỗi, trả lời để mở lại báo lỗi này." : undefined}
          >
            <Textarea value={content} rows={4} maxLength={5000} onChange={(event) => setContent(event.target.value)} />
          </Field>
          <ImagePicker picked={picked} disabled={busy} />
          <Button type="submit" disabled={busy || !content.trim()}>
            <Send className="h-5 w-5" aria-hidden="true" />
            Gửi trả lời
          </Button>
        </form>
      </section>

      {manage ? (
        <aside className="soft-card space-y-5 p-5 sm:p-6">
          <Field label="Trạng thái" hint="Người báo lỗi nhận thông báo khi trạng thái đổi.">
            <Select
              value={data.status}
              disabled={busy}
              onValueChange={(status: string) =>
                run(bugReportService.setStatus(reportId, status as BugStatus), "Đã đổi trạng thái.")
              }
            >
              {Object.entries(BUG_STATUS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-slate-600">Người báo</dt>
              <dd className="break-words font-semibold text-slate-900">{reporter}</dd>
              {data.reporter.name ? <dd className="break-all text-slate-900">{data.reporter.email}</dd> : null}
            </div>
            {data.pagePath ? (
              <div>
                <dt className="text-slate-600">Trang bị lỗi</dt>
                <dd className="break-all">
                  <Link href={data.pagePath} target="_blank" className="font-semibold text-primary-hover hover:underline">
                    {data.pagePath}
                  </Link>
                </dd>
              </div>
            ) : null}
            {data.userAgent ? (
              <div>
                <dt className="text-slate-600">Trình duyệt</dt>
                <dd className="break-words text-slate-900">{data.userAgent}</dd>
              </div>
            ) : null}
          </dl>
        </aside>
      ) : null}
    </div>
  );
}
