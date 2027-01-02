"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { notifyApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import InfoFields, { infoErrors, type InfoForm } from "./InfoFields";

export default function InfoDialog({
  assignmentId,
  initial,
  onSaved,
  onClose,
}: {
  assignmentId: string;
  initial: InfoForm;
  onSaved: (form: InfoForm) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState(initial);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setTried(true);
    if (Object.values(infoErrors(form)).some(Boolean)) return;
    const next = { ...form, title: form.title.trim(), description: form.description.trim() };
    setBusy(true);
    try {
      await assignmentService.update(assignmentId, next);
      notify.success("Đã lưu thông tin bài tập.");
      onSaved(next);
      onClose();
    } catch (error) {
      notifyApiError(error, "Chưa lưu được thông tin bài tập. Vui lòng thử lại.");
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Sửa thông tin bài tập"
      icon={Pencil}
      width={500}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button disabled={busy} onClick={() => void save()}>{busy ? "Đang lưu..." : "Lưu"}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <InfoFields form={form} onChange={setForm} showErrors={tried} />
      </div>
    </Modal>
  );
}
