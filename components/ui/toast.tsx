"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  dismissToast,
  getToastsServerSnapshot,
  getToastsSnapshot,
  notify,
  subscribeToToasts,
  type ToastItem,
  type ToastType,
} from "@/lib/notify";

export { notify };
export type { ToastType };

type ToastVariant = {
  icon: LucideIcon;
  container: string;
  iconColor: string;
};

const VARIANTS: Record<ToastType, ToastVariant> = {
  success: {
    icon: CheckCircle2,
    container: "border-emerald-200 bg-emerald-50 text-emerald-800",
    iconColor: "text-emerald-600",
  },
  error: {
    icon: XCircle,
    container: "border-red-200 bg-red-50 text-red-800",
    iconColor: "text-red-600",
  },
  warning: {
    icon: AlertTriangle,
    container: "border-amber-200 bg-amber-50 text-amber-800",
    iconColor: "text-amber-600",
  },
  info: {
    icon: Info,
    container: "border-blue-200 bg-blue-50 text-blue-800",
    iconColor: "text-blue-600",
  },
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const variant = VARIANTS[toast.type];
  const Icon = variant.icon;
  const isUrgent = toast.type === "error" || toast.type === "warning";

  useEffect(() => {
    const timer = window.setTimeout(() => dismissToast(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.version, toast.duration]);

  return (
    <div
      role={isUrgent ? "alert" : "status"}
      aria-live={isUrgent ? "assertive" : "polite"}
      className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg shadow-slate-900/10 animate-fade-in ${variant.container}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${variant.iconColor}`} aria-hidden="true" />
      <span className="min-w-0 flex-1 break-words leading-5">{toast.message}</span>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Đóng thông báo"
        className="-mr-1 shrink-0 rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Global toast viewport. Rendered once by `ToastProvider` in the root layout,
 * portaled to `document.body` above navbars (z-50) and modals so toasts never
 * get clipped or hidden. Fixed positioning avoids layout shift.
 */
export function Toaster() {
  const [mounted, setMounted] = useState(false);
  const toasts = useSyncExternalStore(
    subscribeToToasts,
    getToastsSnapshot,
    getToastsServerSnapshot
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || toasts.length === 0) return null;

  return createPortal(
    <div
      aria-label="Thông báo hệ thống"
      className="pointer-events-none fixed right-3 top-3 z-[200] flex w-[calc(100vw-1.5rem)] max-w-sm flex-col gap-2.5 sm:right-6 sm:top-6"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>,
    document.body
  );
}

/**
 * Root provider for the global toast system. Wrap the app once in
 * `app/layout.tsx`; any client component can then call `notify.*` directly.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}

/** Hook form for components that prefer reading `notify` via context/hook. */
export function useNotify() {
  return notify;
}

export default Toaster;
