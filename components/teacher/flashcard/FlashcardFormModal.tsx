"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Layers } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { Flashcard } from "@/types/flashcard";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Flashcard>) => void;
  initialData?: Flashcard | null;
};

type Field =
  | "term"
  | "definition"
  | "example"
  | "example_translation"
  | "note"
  | "image_url";

const FORM_FIELDS: Field[] = [
  "term",
  "definition",
  "example",
  "example_translation",
  "note",
  "image_url",
];

function toFormState(data?: Partial<Flashcard> | null): Partial<Flashcard> {
  const next: Partial<Flashcard> = {};
  for (const field of FORM_FIELDS) {
    next[field] = data?.[field] ?? "";
  }
  return next;
}

export default function FlashcardFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
}: Props) {
  const confirm = useConfirm();
  const [formData, setFormData] = useState<Partial<Flashcard>>(() =>
    toFormState(initialData)
  );
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [isClosing, setIsClosing] = useState(false);
  const isConfirmingCloseRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    setFormData(toFormState(initialData));
    setTouched({});
    if (!isOpen) {
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [initialData, isOpen]);

  const baseline = useMemo(() => toFormState(initialData), [initialData]);
  const hasUnsavedChanges = FORM_FIELDS.some(
    (field) => (formData[field] ?? "") !== (baseline[field] ?? "")
  );

  const closeWithAnimation = useCallback(() => {
    if (closeTimerRef.current !== null) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsClosing(false);
      onClose();
    }, FULLSCREEN_MODAL_CLOSE_MS);
  }, [onClose]);

  const requestClose = useCallback(async () => {
    if (isConfirmingCloseRef.current || closeTimerRef.current !== null) return;

    if (!hasUnsavedChanges) {
      closeWithAnimation();
      return;
    }

    isConfirmingCloseRef.current = true;
    try {
      const confirmed = await confirm({
        title: "Bỏ thay đổi chưa lưu?",
        description:
          "Bạn có thay đổi chưa được lưu. Nếu đóng bây giờ, các thay đổi sẽ bị mất.",
        confirmLabel: "Đóng và bỏ thay đổi",
        cancelLabel: "Tiếp tục chỉnh sửa",
        variant: "warning",
      });
      if (confirmed) {
        closeWithAnimation();
      }
    } finally {
      isConfirmingCloseRef.current = false;
    }
  }, [closeWithAnimation, confirm, hasUnsavedChanges]);

  useFullscreenModal({ open: isOpen, onRequestClose: requestClose });

  const errors: Partial<Record<Field, string>> = {};
  if (!formData.term?.trim()) errors.term = "Vui lòng nhập thuật ngữ (term).";
  if (!formData.definition?.trim()) {
    errors.definition = "Vui lòng nhập định nghĩa (definition).";
  }

  const fieldError = (field: Field) =>
    touched[field] ? errors[field] ?? "" : "";

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (field: Field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ term: true, definition: true });
    if (Object.keys(errors).length > 0) return;
    onSave(formData);
  };

  if (!isOpen) return null;

  const invalidClass =
    "";
  const normalClass =
    "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20";
  const inputClass =
    "ui-field";
  const textareaClass = `${inputClass} resize-y`;
  const normalTextareaClass =
    "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20";

  return (
    <FullscreenModal
      width={560}
      title={initialData ? "Sửa từ" : "Thêm từ"}
      icon={<Layers className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-5 pb-5 pt-1">
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="term"
                    className="mb-2 block text-sm font-semibold text-slate-900"
                  >
                    Từ <span className="text-red-700">*</span>
                  </label>
                  <input
                    type="text"
                    id="term"
                    name="term"
                    value={formData.term || ""}
                    onChange={handleChange}
                    onBlur={() => handleBlur("term")}
                    aria-invalid={Boolean(fieldError("term")) || undefined}
                    className={`${inputClass} ${
                      fieldError("term") ? invalidClass : normalClass
                    }`}
                  />
                  {fieldError("term") ? (
                    <p className="mt-1 text-sm text-red-700">
                      {fieldError("term")}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="definition"
                    className="mb-2 block text-sm font-semibold text-slate-900"
                  >
                    Nghĩa <span className="text-red-700">*</span>
                  </label>
                  <textarea
                    id="definition"
                    name="definition"
                    rows={2}
                    value={formData.definition || ""}
                    onChange={handleChange}
                    onBlur={() => handleBlur("definition")}
                    aria-invalid={Boolean(fieldError("definition")) || undefined}
                    className={`${textareaClass} ${
                      fieldError("definition") ? invalidClass : normalClass
                    }`}
                  />
                  {fieldError("definition") ? (
                    <p className="mt-1 text-sm text-red-700">
                      {fieldError("definition")}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="example"
                    className="mb-2 block text-sm font-semibold text-slate-900"
                  >
                    Ví dụ
                  </label>
                  <textarea
                    id="example"
                    name="example"
                    rows={2}
                    value={formData.example || ""}
                    onChange={handleChange}
                    className={`${textareaClass} ${normalTextareaClass}`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="example_translation"
                    className="mb-2 block text-sm font-semibold text-slate-900"
                  >
                    Dịch ví dụ
                  </label>
                  <textarea
                    id="example_translation"
                    name="example_translation"
                    rows={2}
                    value={formData.example_translation || ""}
                    onChange={handleChange}
                    className={`${textareaClass} ${normalTextareaClass}`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="note"
                    className="mb-2 block text-sm font-semibold text-slate-900"
                  >
                    Ghi chú
                  </label>
                  <input
                    type="text"
                    id="note"
                    name="note"
                    value={formData.note || ""}
                    onChange={handleChange}
                    className={`${inputClass} ${normalClass}`}
                  />
                </div>

                <div>
                  <div>
                    <label
                      htmlFor="image_url"
                      className="mb-2 block text-sm font-semibold text-slate-900"
                    >
                      Link hình ảnh
                    </label>
                    <input
                      type="text"
                      id="image_url"
                      name="image_url"
                      placeholder="https://"
                      value={formData.image_url || ""}
                      onChange={handleChange}
                      className={`${inputClass} ${normalClass}`}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-border">
          <div className="flex flex-col-reverse gap-3 px-5 py-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={requestClose}
              className="ui-btn ui-btn-outline"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="ui-btn ui-btn-primary"
            >
              Lưu
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
