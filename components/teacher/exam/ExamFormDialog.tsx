"use client";

import { useState, type FormEvent } from "react";
import { FilePlus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

export type ExamValues = { title: string; description: string; durationMinutes: number };

/** Creates an exam, or edits `exam` when given. Mount it to open it. */
export default function ExamFormDialog({
  exam,
  description: note,
  onClose,
  onSaved,
}: {
  exam?: ExamValues & { id: string };
  description?: string;
  onClose: () => void;
  /** `data` is the server's answer to a create. */
  onSaved: (values: ExamValues, data?: Record<string, unknown>) => void;
}) {
  const [title, setTitle] = useState(exam?.title ?? "");
  const [description, setDescription] = useState(exam?.description ?? "");
  const [duration, setDuration] = useState(String(exam ? exam.durationMinutes || "" : 120));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    const minutes = Number(duration);
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Vui lòng nhập tên đề thi.";
    if (!(minutes > 0)) next.duration = "Thời gian làm bài phải lớn hơn 0 phút.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    const values = { title: title.trim(), description: description.trim(), durationMinutes: minutes };
    const payload = { title: values.title, description: values.description, duration_minutes: minutes };
    try {
      if (exam) {
        await api.put(`/teacher/exam-assignments/${exam.id}`, payload);
        onSaved(values);
        notify.success("Đã lưu thay đổi.");
      } else {
        const { data } = await api.post("/teacher/exam-assignments", payload);
        onSaved(values, data);
        notify.success("Đã tạo đề thi.");
      }
      onClose();
    } catch (error) {
      const fields = getApiFieldErrors(error);
      const mapped = {
        ...(fields.title && { title: fields.title }),
        ...(fields.description && { description: fields.description }),
        ...(fields.duration_minutes && { duration: fields.duration_minutes }),
      };
      if (Object.keys(mapped).length > 0) setErrors(mapped);
      else notify.error(getApiErrorMessage(error, "Chưa lưu được đề thi. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={exam ? "Sửa đề thi" : "Tạo đề thi"}
      description={note ?? (exam ? undefined : "Bạn thêm câu hỏi sau khi tạo.")}
      icon={exam ? Pencil : FilePlus}
      width={440}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form="exam-form" disabled={saving}>
            {saving ? "Đang lưu..." : exam ? "Lưu thay đổi" : "Tạo đề thi"}
          </Button>
        </>
      }
    >
      <form id="exam-form" onSubmit={submit} noValidate className="space-y-4">
        <Field label="Tên đề thi" required error={errors.title}>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={Boolean(errors.title)}
            placeholder="Ví dụ: ETS 2024 Test 4"
          />
        </Field>
        <Field label="Mô tả" error={errors.description}>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            placeholder="Mô tả ngắn về đề thi"
          />
        </Field>
        <Field label="Thời gian (phút)" required error={errors.duration}>
          <Input
            type="number"
            min="1"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            aria-invalid={Boolean(errors.duration)}
          />
        </Field>
      </form>
    </Modal>
  );
}
