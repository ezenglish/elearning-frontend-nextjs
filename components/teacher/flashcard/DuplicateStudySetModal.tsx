"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newTitle: string) => void;
  originalTitle: string;
};

export default function DuplicateStudySetModal({ isOpen, onClose, onConfirm, originalTitle }: Props) {
  const [mounted, setMounted] = useState(false);
  const [title, setTitle] = useState(`${originalTitle} Copy`);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTitle(`${originalTitle} Copy`);
      setTouched(false);
    }
  }, [isOpen, originalTitle]);

  if (!isOpen || !mounted) return null;

  const error = touched && !title.trim() ? "Vui lòng nhập tiêu đề cho study set mới." : "";

  const handleConfirm = () => {
    setTouched(true);
    if (!title.trim()) return;
    onConfirm(title.trim());
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div
        className="relative z-10 bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <h2 className="text-lg font-semibold text-slate-900">Duplicate Study Set</h2>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="text-slate-400 hover:text-slate-600 transition-colors p-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            <div>
              <label htmlFor="newTitle" className="block text-sm font-medium text-slate-700 mb-1">
                New Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="newTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTouched(true)}
                aria-invalid={Boolean(error) || undefined}
                className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 ${
                  error
                    ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20"
                    : "border-slate-300 focus:ring-blue-500 focus:border-blue-500"
                }`}
                placeholder="Enter a new title"
                autoFocus
              />
              {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Duplicate
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
