"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { flashcardService } from "@/services/flashcard";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  studySetId: string;
  onImported: () => void;
};

export default function ImportExcelModal({
  isOpen,
  onClose,
  studySetId,
  onImported,
}: Props) {
  const confirm = useConfirm();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(
    null
  );
  const [isClosing, setIsClosing] = useState(false);
  const isConfirmingCloseRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setFileError(null);
      setTouched(false);
      setResult(null);
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen]);

  const hasUnsavedChanges = Boolean(file) && !result;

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
    if (
      isUploading ||
      isConfirmingCloseRef.current ||
      closeTimerRef.current !== null
    ) {
      return;
    }

    if (!hasUnsavedChanges) {
      closeWithAnimation();
      return;
    }

    isConfirmingCloseRef.current = true;
    try {
      const confirmed = await confirm({
        title: "Bỏ file chưa import?",
        description:
          "Bạn đã chọn file Excel nhưng chưa import. Nếu đóng bây giờ, file đã chọn sẽ bị bỏ.",
        confirmLabel: "Đóng và bỏ file",
        cancelLabel: "Tiếp tục import",
        variant: "warning",
      });
      if (confirmed) {
        closeWithAnimation();
      }
    } finally {
      isConfirmingCloseRef.current = false;
    }
  }, [closeWithAnimation, confirm, hasUnsavedChanges, isUploading]);

  useFullscreenModal({ open: isOpen, onRequestClose: requestClose });

  const clientError = !file ? "Vui lòng chọn file Excel trước." : "";
  const error = fileError || (touched ? clientError : "");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    setTouched(true);
    if (selected) {
      const ext = selected.name.split(".").pop()?.toLowerCase();
      if (ext !== "xlsx" && ext !== "xls") {
        setFileError("Chỉ hỗ trợ file .xlsx và .xls.");
        setFile(null);
        return;
      }
      setFile(selected);
      setFileError(null);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    setTouched(true);
    if (!file || isUploading) return;

    setIsUploading(true);
    setFileError(null);
    setResult(null);

    try {
      const response = await flashcardService.importFromExcel(studySetId, file);
      const imported = response.imported ?? 0;
      const skipped = response.skipped ?? 0;
      setResult({ imported, skipped });
      notify.success(`Import thành công ${imported} thuật ngữ.`);
      onImported();
    } catch (err: unknown) {
      const mapped = getApiFieldErrors(err);
      const fieldMessage =
        mapped.file || mapped.excel || mapped.fileUpload || mapped.file_upload;
      if (fieldMessage) {
        setFileError(fieldMessage);
      } else {
        notify.error(
          getApiErrorMessage(
            err,
            "Import file thất bại. Vui lòng kiểm tra định dạng và thử lại."
          )
        );
      }
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <FullscreenModal
      title="Import from Excel"
      subtitle="Import thuật ngữ từ file Excel"
      icon={<FileSpreadsheet className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card space-y-5 rounded-2xl border border-slate-200 p-6">
              <div
                className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                  error
                    ? "border-red-300 bg-red-50/40"
                    : "border-slate-200 bg-slate-50 hover:border-blue-300"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  aria-invalid={Boolean(error) || undefined}
                  className="hidden"
                />
                <div className="mx-auto mb-3 flex justify-center text-slate-300">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="48"
                    height="48"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                    <path d="M8 13h2" />
                    <path d="M8 17h2" />
                    <path d="M14 13h2" />
                    <path d="M14 17h2" />
                  </svg>
                </div>
                {file ? (
                  <p className="text-sm font-medium text-slate-700">{file.name}</p>
                ) : (
                  <>
                    <p className="mb-1 text-sm text-slate-500">
                      Chọn file Excel để tải lên
                    </p>
                    <p className="text-xs text-slate-400">Hỗ trợ .xlsx, .xls</p>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100 disabled:opacity-50"
                >
                  {file ? "Chọn file khác" : "Chọn file"}
                </button>
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
                <h4 className="mb-2 text-sm font-semibold text-blue-800">
                  Expected column format:
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-blue-700">
                    <thead>
                      <tr className="border-b border-blue-200">
                        {["A", "B", "C", "D", "E", "F", "G"].map((col) => (
                          <th key={col} className="py-1 text-left font-medium">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="py-1">Term</td>
                        <td className="py-1">Pronunciation</td>
                        <td className="py-1">Part of speech</td>
                        <td className="py-1">Definition</td>
                        <td className="py-1">Synonyms</td>
                        <td className="py-1">Example</td>
                        <td className="py-1">Translation</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-blue-600">
                  Column D (definition) and E (synonyms) will be merged into
                  definition, e.g. &quot;tuân theo (comply with, follow)&quot;.
                </p>
              </div>

              {result && (
                <div className="rounded-lg border border-green-200 bg-green-50 p-3">
                  <p className="text-sm font-medium text-green-700">
                    Import completed!
                  </p>
                  <p className="mt-1 text-sm text-green-600">
                    Imported: <strong>{result.imported}</strong> term
                    {result.imported !== 1 ? "s" : ""}
                    {result.skipped > 0 && (
                      <>
                        , Skipped: <strong>{result.skipped}</strong> duplicate
                        {result.skipped !== 1 ? "s" : ""}
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={requestClose}
              disabled={isUploading}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 disabled:opacity-50"
            >
              {result ? "Close" : "Cancel"}
            </button>
            {!result && (
              <button
                type="button"
                onClick={handleUpload}
                disabled={isUploading || !file}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUploading && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                {isUploading ? "Importing..." : "Import"}
              </button>
            )}
          </div>
        </div>
      </div>
    </FullscreenModal>
  );
}
