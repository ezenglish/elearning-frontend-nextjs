"use client";

import { useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export const FULLSCREEN_MODAL_CLOSE_MS = 160;

type FullscreenModalProps = {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose: () => void;
  closing?: boolean;
  tone?: "blue" | "red";
  /** Widest size in px; narrower screens use the full width. */
  width?: number;
  children: ReactNode;
};

/**
 * Dialog shell for the longer forms: header, then the caller's own scrolling
 * body and footer. Pairs with `useFullscreenModal` (Escape, browser Back).
 */
export default function FullscreenModal({
  title,
  subtitle,
  icon,
  onClose,
  closing = false,
  tone = "blue",
  width = 500,
  children,
}: FullscreenModalProps) {
  const titleId = useId();

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={`${
        closing ? "animate-modal-overlay-out pointer-events-none" : "animate-modal-overlay"
      } fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`${
          closing ? "animate-modal-panel-out" : "animate-modal-panel"
        } dialog-panel flex max-h-[calc(100dvh-1.5rem)] sm:max-h-[min(calc(100dvh-4rem),42rem)] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}
        style={{ maxWidth: width }}
      >
        <header className="relative flex shrink-0 items-start gap-3 px-5 pb-3 pr-14 pt-5">
          {icon ? (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                tone === "red" ? "bg-red-100 text-red-700" : "bg-primary-light text-primary-hover"
              }`}
            >
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-bold leading-snug text-slate-900">
              {title}
            </h2>
            {subtitle ? <p className="mt-1 break-words text-sm text-slate-600">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="focus-ring absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {children}
      </div>
    </div>,
    document.body
  );
}
