"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileSpreadsheet, FileText } from "lucide-react";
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
      width={640}
      title="Nhập từ vựng từ Excel"
      subtitle="Thêm nhiều từ cùng lúc vào bộ thẻ"
      icon={<FileSpreadsheet className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-6 pb-6 pt-1">
            <div className="space-y-5">
              <div
                className={`rounded-2xl border-2 border-dashed p-8 text-center ${
                  error
                    ? "border-red-300 bg-red-50/40"
                    : "border-slate-300"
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
                <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary-hover">
                  <FileText className="h-6 w-6" aria-hidden="true" />
                </span>
                {file ? (
                  <p className="break-words font-semibold text-slate-900">{file.name}</p>
                ) : (
                  <>
                    <p className="font-bold text-slate-900">
                      Chọn file Excel
                    </p>
                    <p className="text-sm text-slate-600">Hỗ trợ .xlsx, .xls</p>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="ui-btn ui-btn-outline ui-btn-sm mt-3"
                >
                  {file ? "Chọn file khác" : "Chọn file"}
                </button>
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}

              <div>
                <h4 className="mb-2 text-sm font-semibold text-slate-900">Thứ tự cột trong file</h4>
                <ul className="flex flex-wrap gap-2">
                  {["Từ", "Phiên âm", "Từ loại", "Nghĩa", "Từ đồng nghĩa", "Ví dụ", "Dịch ví dụ"].map((label, index) => (
                    <li key={label} className="ui-badge bg-primary-light text-primary-hover">
                      {"ABCDEFG"[index]}: {label}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-slate-600">
                  Cột D (nghĩa) và E (từ đồng nghĩa) sẽ được gộp vào phần nghĩa, ví dụ: &quot;tuân theo
                  (comply with, follow)&quot;.
                </p>
              </div>

              {result && (
                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="font-semibold text-emerald-700">
                    Đã nhập xong
                  </p>
                  <p className="mt-1 text-sm text-slate-900">
                    Đã thêm <strong>{result.imported}</strong> từ
                    {result.skipped > 0 && (
                      <>
                        , bỏ qua <strong>{result.skipped}</strong> từ trùng
                      </>
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-border">
          <div className="flex flex-col-reverse gap-3 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={requestClose}
              disabled={isUploading}
              className="ui-btn ui-btn-outline"
            >
              {result ? "Đóng" : "Hủy"}
            </button>
            {!result && (
              <button
                type="button"
                onClick={handleUpload}
                disabled={isUploading || !file}
                className="ui-btn ui-btn-primary"
              >
                {isUploading && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                {isUploading ? "Đang nhập..." : "Nhập từ"}
              </button>
            )}
          </div>
        </div>
      </div>
    </FullscreenModal>
  );
}
