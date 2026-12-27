"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { examContentService } from "@/services/exam-content.service";
import type { SupplementResult } from "@/types/exam-content";

const rowErrors = (err: unknown): string[] => {
  const errors = (err as { response?: { data?: { errors?: unknown } } })?.response?.data?.errors;
  return Array.isArray(errors) ? errors.map(String) : [];
};

/** Download the test, fill in the empty columns, send it back: checked first, then saved. */
export function SupplementDialog({
  open,
  onClose,
  assignmentId,
  title,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  assignmentId: string;
  title: string;
  onSaved: () => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<SupplementResult | null>(null);
  const [error, setError] = useState<{ message: string; rows: string[] } | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    setFile(null);
    setPreview(null);
    setError(null);
    onClose();
  };

  const download = async () => {
    try {
      await examContentService.downloadExcel(assignmentId, title);
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Không tải được file. Vui lòng thử lại."));
    }
  };

  const send = async (chosen: File, onlyCheck: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const result = await examContentService.supplement(assignmentId, chosen, onlyCheck);
      if (onlyCheck) {
        setPreview(result);
        return;
      }
      await onSaved();
      notify.success("Đã lưu nội dung bổ sung.");
      close();
    } catch (err) {
      setPreview(null);
      setError({ message: getApiErrorMessage(err, "Không đọc được file này."), rows: rowErrors(err) });
    } finally {
      setBusy(false);
    }
  };

  const changes = preview
    ? [
        { count: preview.explanations, label: "lời giải" },
        { count: preview.translations, label: "câu có bản dịch" },
        { count: preview.transcripts, label: "bản dịch lời thoại" },
        { count: preview.skills, label: "câu gắn dạng" },
      ].filter((item) => item.count > 0)
    : [];

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent aria-label="Nhập bổ sung từ Excel" className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Nhập bổ sung từ Excel</DialogTitle>
          <DialogDescription>
            Thêm lời giải, bản dịch và dạng câu. Nội dung câu hỏi và đáp án đúng không bị thay đổi.
          </DialogDescription>
        </DialogHeader>

        <ol className="list-decimal space-y-4 pl-5 text-slate-900">
          <li>
            <p>
              Tải file của đề, điền các cột <code>explanation</code>, <code>explanation_vi</code>,{" "}
              <code>question_text_vi</code>, <code>option_A_vi</code> đến <code>option_D_vi</code>,{" "}
              <code>transcript_vi</code>, <code>skill</code>. Ô để trống thì giữ nội dung đang có.
            </p>
            <Button variant="outline" className="mt-2" onClick={download}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Tải file của đề
            </Button>
          </li>
          <li>
            <Label htmlFor="supplement-file">Chọn file đã điền</Label>
            <Input
              id="supplement-file"
              type="file"
              accept=".xlsx"
              className="mt-1.5"
              disabled={busy}
              onChange={(event) => {
                const chosen = event.target.files?.[0] ?? null;
                setFile(chosen);
                setPreview(null);
                setError(null);
                if (chosen) void send(chosen, true);
              }}
            />
          </li>
        </ol>

        <div aria-live="polite">
          {busy && <p className="text-sm text-slate-600">Đang đọc file...</p>}
          {error && (
            <div className="max-h-56 overflow-y-auto rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <p className="font-semibold">{error.message}</p>
              {error.rows.length > 0 && (
                <ul className="mt-1 list-disc pl-5">
                  {error.rows.map((row) => (
                    <li key={row}>{row}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {preview && (
            <div className="rounded-xl bg-primary-light p-4 text-sm text-slate-900">
              {changes.length > 0 ? (
                <p>
                  Sẽ cập nhật <strong>{changes.map((item) => `${item.count} ${item.label}`).join(", ")}</strong>.
                </p>
              ) : (
                <p>File không có gì mới so với đề.</p>
              )}
              {preview.questions_without_row > 0 && (
                <p className="mt-1">{preview.questions_without_row} câu không có trong file sẽ giữ nguyên.</p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Hủy
          </Button>
          <Button disabled={busy || !file || changes.length === 0} onClick={() => file && send(file, false)}>
            Lưu vào đề
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
