"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { flashcardService } from "@/services/flashcard";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  studySetId: string;
  onImported: () => void;
};

export default function ImportExcelModal({ isOpen, onClose, studySetId, onImported }: Props) {
  const [mounted, setMounted] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setFileError(null);
      setTouched(false);
      setResult(null);
    }
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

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
    if (!file) return;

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
          getApiErrorMessage(err, "Import file thất bại. Vui lòng kiểm tra định dạng và thử lại.")
        );
      }
    } finally {
      setIsUploading(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Import from Excel</h2>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="text-slate-400 hover:text-slate-600 transition-colors p-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
            error ? "border-red-300 bg-red-50/40" : "border-slate-200 bg-slate-50 hover:border-blue-300"
          }`}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              aria-invalid={Boolean(error) || undefined}
              className="hidden"
            />
            <div className="mx-auto mb-3 flex justify-center text-slate-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h2"/><path d="M8 17h2"/><path d="M14 13h2"/><path d="M14 17h2"/></svg>
            </div>
            {file ? (
              <p className="text-sm font-medium text-slate-700">{file.name}</p>
            ) : (
              <>
                <p className="text-sm text-slate-500 mb-1">Chọn file Excel để tải lên</p>
                <p className="text-xs text-slate-400">Hỗ trợ .xlsx, .xls</p>
              </>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              {file ? "Chọn file khác" : "Chọn file"}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-600">{error}</p>
          )}

          {/* Format hint */}
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-4">
            <h4 className="text-sm font-semibold text-blue-800 mb-2">Expected column format:</h4>
            <table className="w-full text-xs text-blue-700">
              <thead>
                <tr className="border-b border-blue-200">
                  <th className="py-1 text-left font-medium">A</th>
                  <th className="py-1 text-left font-medium">B</th>
                  <th className="py-1 text-left font-medium">C</th>
                  <th className="py-1 text-left font-medium">D</th>
                  <th className="py-1 text-left font-medium">E</th>
                  <th className="py-1 text-left font-medium">F</th>
                  <th className="py-1 text-left font-medium">G</th>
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
            <p className="text-xs text-blue-600 mt-2">
              Column D (definition) and E (synonyms) will be merged into definition, e.g. &quot;tuân theo (comply with, follow)&quot;.
            </p>
          </div>

          {result && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-3">
              <p className="text-sm text-green-700 font-medium">Import completed!</p>
              <p className="text-sm text-green-600 mt-1">
                Imported: <strong>{result.imported}</strong> term{result.imported !== 1 ? "s" : ""}
                {result.skipped > 0 && (
                  <>, Skipped: <strong>{result.skipped}</strong> duplicate{result.skipped !== 1 ? "s" : ""}</>
                )}
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500"
          >
            {result ? "Close" : "Cancel"}
          </button>
          {!result && (
            <button
              onClick={handleUpload}
              disabled={isUploading || !file}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {isUploading && (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              )}
              {isUploading ? "Importing..." : "Import"}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
