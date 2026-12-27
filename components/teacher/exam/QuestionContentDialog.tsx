"use client";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { examContentService } from "@/services/exam-content.service";
import type { ExamQuestion } from "@/types/exam-content";

/** Explanation and Vietnamese translation of one question. The English text is not edited here. */
export function QuestionContentDialog({
  question,
  groupSize,
  onClose,
  onSaved,
}: {
  question: ExamQuestion;
  /** Questions that share the transcript. */
  groupSize: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState({
    explanation: question.explanation ?? "",
    explanation_vi: question.explanation_vi ?? "",
    question_text_vi: question.question_text_vi ?? "",
    transcript_vi: question.transcript_vi ?? "",
  });
  const [options, setOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(question.options.map((option) => [option.option_id, option.option_text_vi ?? ""]))
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { transcript_vi, ...content } = form;
      await examContentService.saveContent(question.question_id, {
        ...content,
        ...(question.transcript ? { transcript_vi } : {}),
        options: Object.entries(options).map(([option_id, option_text_vi]) => ({ option_id, option_text_vi })),
      });
      await onSaved();
      notify.success(`Đã lưu câu ${question.question_no}.`);
      onClose();
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Chưa lưu được. Vui lòng thử lại."));
      setSaving(false);
    }
  };

  const field = (name: keyof typeof form, label: string, rows: number, hint?: string) => (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      {hint && <p className="text-sm text-slate-600">{hint}</p>}
      <Textarea
        id={name}
        rows={rows}
        value={form[name]}
        onChange={(event) => setForm({ ...form, [name]: event.target.value })}
      />
    </div>
  );

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent aria-label={`Lời giải và bản dịch câu ${question.question_no}`} className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            Câu {question.question_no}, Part {question.part_no}
          </DialogTitle>
          <DialogDescription>Học viên chỉ thấy lời giải và bản dịch sau khi trả lời.</DialogDescription>
        </DialogHeader>

        <div className="rounded-xl bg-slate-50 p-4 text-slate-900">
          {question.question_text && <p className="font-medium">{question.question_text}</p>}
          <ul className="mt-1 space-y-0.5 text-sm">
            {question.options.map((option) => (
              <li key={option.option_id} className={option.is_correct ? "font-semibold text-green-800" : ""}>
                ({option.option_label}) {option.option_text}
                {option.is_correct ? " (đáp án đúng)" : ""}
              </li>
            ))}
          </ul>
        </div>

        {field("explanation", "Lời giải", 3)}
        {field("explanation_vi", "Lời giải tiếng Việt", 3, "Điền khi lời giải ở trên viết bằng tiếng Anh.")}
        {field("question_text_vi", "Bản dịch câu hỏi", 2)}
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-slate-900">Bản dịch đáp án</legend>
          {question.options.map((option) => (
            <div key={option.option_id} className="flex items-center gap-2">
              <Label htmlFor={option.option_id} className="w-8 shrink-0">
                ({option.option_label})
              </Label>
              <Input
                id={option.option_id}
                aria-label={`Bản dịch đáp án ${option.option_label}`}
                value={options[option.option_id]}
                onChange={(event) => setOptions({ ...options, [option.option_id]: event.target.value })}
              />
            </div>
          ))}
        </fieldset>
        {question.transcript &&
          field(
            "transcript_vi",
            "Bản dịch lời thoại",
            4,
            groupSize > 1 ? `Dùng chung cho ${groupSize} câu trong nhóm này.` : undefined
          )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
