"use client";

import { useState } from "react";
import { NotebookText } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { getApiErrorMessage } from "@/lib/api-error";
import { NOTEBOOK_NAME_MAX } from "@/services/vocabulary.service";

/** Asks the name of a word notebook, for a new one or to rename one. */
export default function NotebookNameDialog({
  title,
  submitLabel,
  initialName = "",
  onSubmit,
  onClose,
}: {
  title: string;
  submitLabel: string;
  initialName?: string;
  /** A rejection is shown under the field and keeps the dialog open. */
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    setError("");
    try {
      await onSubmit(name.trim());
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Chưa lưu được tên sổ. Vui lòng thử lại."));
      setSaving(false);
    }
  };

  return (
    <Modal title={title} icon={NotebookText} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim() && !saving) submit();
        }}
      >
        <Field label="Tên sổ" error={error} hint={`Ví dụ: TOEIC 2027 Test 7. Tối đa ${NOTEBOOK_NAME_MAX} ký tự.`}>
          <Input
            autoFocus
            autoComplete="off"
            value={name}
            maxLength={NOTEBOOK_NAME_MAX}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
          />
        </Field>
        <div className="mt-5 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" disabled={!name.trim() || saving}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
