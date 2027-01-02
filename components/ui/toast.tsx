"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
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
    container: "border-l-[#15803D]",
    iconColor: "text-[#15803D]",
  },
  error: {
    icon: XCircle,
    container: "border-l-red-700",
    iconColor: "text-red-700",
  },
  warning: {
    icon: AlertTriangle,
    container: "border-l-amber-500",
    iconColor: "text-amber-800",
  },
  info: {
    icon: Info,
    container: "border-l-primary",
    iconColor: "text-primary-hover",
  },
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const variant = VARIANTS[toast.type];
  const Icon = variant.icon;
  const isUrgent = toast.type === "error" || toast.type === "warning";

  // The countdown stops while the pointer or the keyboard is on the toast.
  const [paused, setPaused] = useState(false);
  const remaining = useRef(toast.duration);

  useEffect(() => {
    remaining.current = toast.duration;
  }, [toast.version, toast.duration]);

  useEffect(() => {
    if (paused) return;
    const startedAt = Date.now();
    const timer = window.setTimeout(() => dismissToast(toast.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current -= Date.now() - startedAt;
    };
  }, [paused, toast.id, toast.version, toast.duration]);

  return (
    <div
      role={isUrgent ? "alert" : "status"}
      aria-live={isUrgent ? "assertive" : "polite"}
      onPointerEnter={(event) => event.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`pointer-events-auto relative flex w-full items-start gap-3 rounded-xl border border-l-4 bg-white overflow-hidden px-4 py-3.5 text-sm font-semibold text-slate-900 shadow-lg animate-fade-in ${variant.container}`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${variant.iconColor} ${toast.type === "success" ? "toast-check" : ""}`} aria-hidden="true" />
      <span className="min-w-0 flex-1 break-words leading-5">{toast.message}</span>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Đóng thông báo"
        className="-mr-1 shrink-0 rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        key={toast.version}
        aria-hidden="true"
        className={`toast-timer ${variant.iconColor}`}
        style={{ animationDuration: `${toast.duration}ms`, animationPlayState: paused ? "paused" : "running" }}
      />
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
      className="pointer-events-none fixed right-3 top-3 z-[200] flex w-[calc(100vw-1.5rem)] max-w-[420px] flex-col gap-2.5 sm:right-6 sm:top-6"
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
