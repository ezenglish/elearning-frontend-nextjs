"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import ImagePicker, { usePickedImages } from "@/components/bug-reports/ImagePicker";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { notifyApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { bugReportService } from "@/services/bug-report.service";

/** Keeps the path of a pasted address: the rest may hold private data. */
function toPath(value: string): string | undefined {
  if (!value.trim()) return undefined;
  try {
    return new URL(value.trim(), window.location.origin).pathname;
  } catch {
    return undefined;
  }
}

/** Drawn only in the browser, inside AccountFrame, so it may read the address. */
export default function BugReportForm({ onSent }: { onSent: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [page, setPage] = useState(() => new URLSearchParams(window.location.search).get("from") ?? "");
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const picked = usePickedImages();
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      title: title.trim().length < 5 ? "Tiêu đề cần ít nhất 5 ký tự." : undefined,
      description: description.trim().length < 10 ? "Hãy mô tả lỗi bằng ít nhất 10 ký tự." : undefined,
    };
    setErrors(next);
    if (next.title || next.description) return;
    setSending(true);
    try {
      await bugReportService.create({ title, description, pagePath: toPath(page) }, picked.files);
      notify.success("Đã gửi báo lỗi. Bạn sẽ nhận thông báo khi có trả lời.");
      setTitle("");
      setDescription("");
      setPage("");
      picked.clear();
      onSent();
    } catch (error) {
      notifyApiError(error, "Chưa gửi được báo lỗi. Vui lòng thử lại.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} onPaste={picked.onPaste} noValidate className="soft-card space-y-5 p-6">
      <h2 className="text-lg font-bold text-slate-900">Gửi báo lỗi</h2>
      <Field label="Tiêu đề" required error={errors.title}>
        <Input
          value={title}
          maxLength={200}
          aria-invalid={Boolean(errors.title)}
          placeholder="Ví dụ: Không nghe được audio Part 2"
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      <Field label="Mô tả" required error={errors.description} hint="Bạn đã làm gì và điều gì xảy ra?">
        <Textarea
          value={description}
          rows={5}
          maxLength={5000}
          aria-invalid={Boolean(errors.description)}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
      <Field label="Trang bị lỗi" optional>
        <Input value={page} maxLength={500} placeholder="Dán địa chỉ trang" onChange={(event) => setPage(event.target.value)} />
      </Field>
      <ImagePicker picked={picked} disabled={sending} />
      <Button type="submit" disabled={sending} className="w-full sm:w-auto">
        <Send className="h-5 w-5" aria-hidden="true" />
        {sending ? "Đang gửi..." : "Gửi báo lỗi"}
      </Button>
    </form>
  );
}
