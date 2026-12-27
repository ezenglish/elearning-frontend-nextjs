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
  children: ReactNode;
};

/**
 * Shared full-screen modal shell rendered through a portal:
 * dimmed overlay + elevated full-viewport panel + fixed header with a
 * labelled close button. Content below the header is provided by the caller
 * and is responsible for its own independent scrolling.
 */
export default function FullscreenModal({
  title,
  subtitle,
  icon,
  onClose,
  closing = false,
  children,
}: FullscreenModalProps) {
  const titleId = useId();

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={`${
        closing ? "animate-modal-overlay-out pointer-events-none" : "animate-modal-overlay"
      } fixed inset-0 z-50 flex h-screen w-screen items-stretch justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:p-3 lg:p-4`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`${
          closing ? "animate-modal-panel-out" : "animate-modal-panel"
        } flex h-full w-full max-w-[1600px] flex-col overflow-hidden bg-slate-50 shadow-2xl ring-1 ring-slate-900/10 sm:rounded-2xl`}
      >
        {/* Header — stays visible while body content scrolls */}
        <header className="shrink-0 border-b border-slate-200 bg-white">
          <div className="mx-auto flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              {icon ? (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-primary-hover">
                  {icon}
                </span>
              ) : null}
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="truncate text-base font-bold text-slate-900 sm:text-lg"
                >
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-0.5 truncate text-xs text-slate-500 sm:text-sm">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Đóng</span>
            </button>
          </div>
        </header>

        {children}
      </div>
    </div>,
    document.body
  );
}
